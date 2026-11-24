import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";
import {
  createOutboxEventInDB,
  claimOutboxEventsInDB,
  completeOutboxEventInDB,
  failOutboxEventInDB,
  createRefundInDB,
  updateRefundStatusInDB,
  expireUnpaidOrdersInDB,
  inMemoryOutboxEvents,
  inMemoryRefunds,
  inMemoryOrders,
  cancelOrderInDB,
  createOrderInDB,
  executeWebhookOrderTransactionInDB,
  inMemoryWebhookEventsMap,
} from "@/lib/neon";
import {
  setMockEmailFailure,
  clearMockSentEmails,
  getMockSentEmails,
  renderOrderPaidHtml,
} from "@/lib/email";
import { processOutboxBatch } from "@/lib/outboxWorker";
import * as rateLimit from "@/lib/rateLimit";
import { POST as createRazorpayOrder } from "@/app/api/payments/razorpay-order/route";
import { POST as expireUnpaidPOST } from "@/app/api/orders/expire-unpaid/route";
import { POST as handleRazorpayWebhook } from "@/app/api/webhooks/razorpay/route";

describe("Partsly — Production Hardening Implementation Directive Suite", () => {
  beforeEach(() => {
    inMemoryOutboxEvents.length = 0;
    inMemoryRefunds.length = 0;
    inMemoryWebhookEventsMap.clear();
    clearMockSentEmails();
  });

  afterEach(() => {
    setMockEmailFailure(false);
    clearMockSentEmails();
  });

  // =========================================================================
  // 1. PAYMENT & INVENTORY SAFETY: SIMULATION BLOCK & ABANDONED RESERVATIONS
  // =========================================================================
  describe("1. Payment & Inventory Safety", () => {
    it("strictly blocks simulation mode in production when gateway keys are missing", async () => {
      const originalEnv = process.env.NODE_ENV;
      const originalKey = process.env.RAZORPAY_KEY_ID;
      const originalSecret = process.env.RAZORPAY_KEY_SECRET;

      try {
        (process.env as any).NODE_ENV = "production";
        delete process.env.RAZORPAY_KEY_ID;
        delete process.env.RAZORPAY_KEY_SECRET;
        vi.spyOn(rateLimit, "checkRateLimit").mockResolvedValue({
          success: true,
          allowed: true,
          limit: 100,
          remaining: 99,
          resetMs: 60000,
          source: "memory",
        });

        const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: [{ id: "prt-007-esp32-devkit-v1-wroom-32", quantity: 1 }],
          }),
        });

        const res = await createRazorpayOrder(req);
        expect(res.status).toBe(503);
        const data = await res.json();
        expect(data.success).toBe(false);
        expect(data.message).toContain("Simulation mode is strictly disabled in production");
      } finally {
        (process.env as any).NODE_ENV = originalEnv;
        if (originalKey) process.env.RAZORPAY_KEY_ID = originalKey;
        if (originalSecret) process.env.RAZORPAY_KEY_SECRET = originalSecret;
      }
    });

    it("expires abandoned PENDING_PAYMENT orders older than threshold and releases stock", async () => {
      const oldTimestamp = new Date(Date.now() - 25 * 60 * 1000).toISOString(); // 25 mins ago
      const expiredOrderId = `ORD-EXPIRE-TEST-${Date.now()}`;

      inMemoryOrders.unshift({
        id: expiredOrderId,
        customerName: "Abandoned Buyer",
        email: "abandoned@test.com",
        address: "Gachibowli, Hyderabad",
        items: [{ id: "prt-007-esp32-devkit-v1-wroom-32", name: "ESP32", price: 349, quantity: 2 }],
        subtotal: 698,
        gstAmount: 49,
        shippingFee: 0,
        grandTotal: 747,
        status: "PENDING_PAYMENT",
        fulfillmentStatus: "UNFULFILLED",
        inventoryStatus: "RESERVED",
        paymentMethod: "RAZORPAY",
        createdAt: oldTimestamp,
        utrNumber: "UNPAID",
      });

      const result = await expireUnpaidOrdersInDB(15);
      expect(result.expiredOrderIds).toContain(expiredOrderId);

      const targetOrder = inMemoryOrders.find((o) => o.id === expiredOrderId);
      expect(targetOrder?.status).toBe("CANCELLED");
      expect(targetOrder?.inventoryStatus).toBe("RELEASED");
      expect(targetOrder?.cancellationReason).toContain("15 minutes");
    });
  });

  // =========================================================================
  // 2. TRANSACTIONAL OUTBOX: PERSISTENCE, LEASE RECOVERY & IDEMPOTENCY
  // =========================================================================
  describe("2. Transactional Outbox Engine", () => {
    it("enqueues outbox event with deterministic idempotency key and prevents duplicate enqueuing", async () => {
      const idempotencyKey = `idemp_test_event_${Date.now()}`;
      const event1 = await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: "ORD-TEST-123" },
        idempotencyKey,
      });

      expect(event1.id).toBeDefined();
      expect(event1.status).toBe("PENDING");
      expect(event1.attemptCount).toBe(0);

      // Attempt second write with identical idempotency key
      const event2 = await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: "ORD-TEST-123" },
        idempotencyKey,
      });

      // Must return existing record without creating duplicate
      expect(event2.id).toBe(event1.id);
      expect(inMemoryOutboxEvents.filter((e) => e.idempotencyKey === idempotencyKey).length).toBe(1);
    });

    it("claims events with exclusive lease duration and recovers stale processing events after worker crash", async () => {
      const staleKey = `idemp_stale_crash_${Date.now()}`;
      const event = await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: "ORD-CRASH-456" },
        idempotencyKey: staleKey,
      });

      // Worker 1 claims the event
      const claimed1 = await claimOutboxEventsInDB(5, 60);
      expect(claimed1.some((e) => e.id === event.id)).toBe(true);

      const inMemoryEvt = inMemoryOutboxEvents.find((e) => e.id === event.id)!;
      expect(inMemoryEvt.status).toBe("PROCESSING");
      expect(inMemoryEvt.attemptCount).toBe(1);

      // Immediately trying to claim again while lease is fresh returns 0 events
      const claimedAgainImmediate = await claimOutboxEventsInDB(5, 60);
      expect(claimedAgainImmediate.some((e) => e.id === event.id)).toBe(false);

      // Simulate worker crash: lease expires in the past
      inMemoryEvt.leasedUntil = new Date(Date.now() - 1000).toISOString();

      // Worker 2 runs: stale event lease is recovered safely
      const claimedAfterCrash = await claimOutboxEventsInDB(5, 60);
      expect(claimedAfterCrash.some((e) => e.id === event.id)).toBe(true);
      expect(inMemoryEvt.attemptCount).toBe(2);
    });

    it("handles failure with exponential backoff and transitions to DEAD_LETTER after max attempts", async () => {
      const event = await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: "ORD-FAIL-789" },
        idempotencyKey: `fail_retry_${Date.now()}`,
        maxAttempts: 2,
      });

      // Claim attempt 1
      await claimOutboxEventsInDB(1, 60);
      await failOutboxEventInDB(event.id, "Simulated transient API error", 30);

      const memEvt = inMemoryOutboxEvents.find((e) => e.id === event.id)!;
      expect(memEvt.status).toBe("PENDING");
      expect(memEvt.lastError).toBe("Simulated transient API error");

      // Advance time and claim attempt 2
      memEvt.nextRetryAt = new Date(Date.now() - 1000).toISOString();
      await claimOutboxEventsInDB(1, 60);
      expect(memEvt.attemptCount).toBe(2);

      // Fail attempt 2 (maxAttempts = 2 reached)
      await failOutboxEventInDB(event.id, "Final fatal failure");
      expect(memEvt.status).toBe("DEAD_LETTER");
      expect(memEvt.lastError).toBe("Final fatal failure");
    });
  });

  // =========================================================================
  // 3. TRANSACTIONAL EMAIL TEMPLATES & OUTBOX WORKER EXECUTION
  // =========================================================================
  describe("3. Transactional Email & Outbox Worker", () => {
    it("refuses to render or send payment confirmation receipt for an unpaid order", () => {
      const unpaidOrder: any = {
        id: "ORD-UNPAID-CHECK",
        status: "PENDING_PAYMENT",
        paymentStatus: "PENDING",
      };

      expect(() => renderOrderPaidHtml(unpaidOrder)).toThrow(
        "Illegal attempt to render payment confirmation receipt for unpaid order"
      );
    });

    it("processes order confirmation email end-to-end via outbox worker", async () => {
      const testOrderId = `ORD-OUTBOX-MAIL-${Date.now()}`;
      inMemoryOrders.unshift({
        id: testOrderId,
        customerName: "Ada Lovelace",
        email: "ada@computing.org",
        address: "Hyderabad IT Corridor",
        items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino Uno", price: 549, quantity: 1 }],
        subtotal: 549,
        discountAmount: 0,
        gstAmount: 0,
        shippingFee: 49,
        grandTotal: 598,
        status: "PAID",
        paymentStatus: "CAPTURED",
        createdAt: new Date().toISOString(),
        utrNumber: "PAY_CAPTURED_123",
      });

      await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: testOrderId },
        idempotencyKey: `email_confirmed_${testOrderId}`,
      });

      const workerRes = await processOutboxBatch(10);
      expect(workerRes.processedCount).toBe(1);
      expect(workerRes.succeededCount).toBe(1);

      const sent = getMockSentEmails();
      expect(sent.length).toBe(1);
      expect(sent[0].to).toBe("ada@computing.org");
      expect(sent[0].subject).toContain(testOrderId);
      expect(sent[0].html).toContain("Ada Lovelace");
      expect(sent[0].html).toContain("₹598");

      const memEvt = inMemoryOutboxEvents.find((e) => e.payload.orderId === testOrderId);
      expect(memEvt?.status).toBe("COMPLETED");
      expect(memEvt?.completedAt).toBeDefined();
    });

    it("retries failed email dispatch and preserves outbox state for next attempt", async () => {
      const testOrderId = `ORD-FAIL-MAIL-${Date.now()}`;
      inMemoryOrders.unshift({
        id: testOrderId,
        customerName: "Charles Babbage",
        email: "charles@engines.org",
        address: "Secunderabad",
        items: [{ id: "prt-007-esp32-devkit-v1-wroom-32", name: "ESP32", price: 349, quantity: 1 }],
        subtotal: 349,
        discountAmount: 0,
        gstAmount: 0,
        shippingFee: 49,
        grandTotal: 398,
        status: "PAID",
        paymentStatus: "CAPTURED",
        createdAt: new Date().toISOString(),
        utrNumber: "PAY_777",
      });

      await createOutboxEventInDB({
        eventType: "ORDER_CONFIRMED_EMAIL",
        payload: { orderId: testOrderId },
        idempotencyKey: `email_fail_test_${testOrderId}`,
      });

      // Simulate provider failure
      setMockEmailFailure(true);
      const workerRes1 = await processOutboxBatch(10);
      expect(workerRes1.failedCount).toBe(1);

      const memEvt = inMemoryOutboxEvents.find((e) => e.payload.orderId === testOrderId)!;
      expect(memEvt.status).toBe("PENDING");
      expect(memEvt.lastError).toContain("Simulated email provider network failure");

      // Recover provider and reset retry time
      setMockEmailFailure(false);
      memEvt.nextRetryAt = new Date(Date.now() - 1000).toISOString();

      const workerRes2 = await processOutboxBatch(10);
      expect(workerRes2.succeededCount).toBe(1);
      expect(memEvt.status).toBe("COMPLETED");
      expect(getMockSentEmails().length).toBe(1);
    });
  });

  // =========================================================================
  // 4. DEDICATED REFUND LIFECYCLE & ASYNCHRONOUS RECONCILIATION
  // =========================================================================
  describe("4. Refund Safety & Asynchronous Reconciliation", () => {
    it("creates dedicated refund record and prevents duplicate refund creation for the same payment", async () => {
      const orderId = `ORD-REF-TEST-${Date.now()}`;
      const paymentId = "pay_razorpay_998877";
      const idempotencyKey = `refund_${orderId}_${paymentId}`;

      const ref1 = await createRefundInDB({
        orderId,
        gatewayPaymentId: paymentId,
        amountPaise: 54900,
        reason: "Customer requested cancellation before dispatch",
        idempotencyKey,
      });

      expect(ref1.id).toBeDefined();
      expect(ref1.status).toBe("PENDING");
      expect(ref1.amountPaise).toBe(54900);

      // Attempt duplicate refund intent
      const ref2 = await createRefundInDB({
        orderId,
        gatewayPaymentId: paymentId,
        amountPaise: 54900,
        idempotencyKey,
      });

      expect(ref2.id).toBe(ref1.id);
      expect(inMemoryRefunds.filter((r) => r.idempotencyKey === idempotencyKey).length).toBe(1);
    });

    it("processes outbox gateway refund worker execution cleanly", async () => {
      const orderId = `ORD-OUTBOX-REF-${Date.now()}`;
      const paymentId = "pay_live_settled_5544";

      const refundRecord = await createRefundInDB({
        orderId,
        gatewayPaymentId: paymentId,
        amountPaise: 34900,
        idempotencyKey: `ref_outbox_${orderId}`,
      });

      await createOutboxEventInDB({
        eventType: "GATEWAY_REFUND",
        idempotencyKey: `outbox_ref_ev_${orderId}`,
        payload: {
          refundId: refundRecord.id,
          orderId,
          gatewayPaymentId: paymentId,
          amountPaise: 34900,
        },
      });

      const workerRes = await processOutboxBatch(10);
      expect(workerRes.succeededCount).toBe(1);

      const updatedRef = inMemoryRefunds.find((r) => r.id === refundRecord.id);
      expect(updatedRef?.status).toBe("PROCESSED");
      expect(updatedRef?.gatewayRefundId).toBeDefined();
    });

    it("reconciles asynchronous refund.processed and refund.failed webhooks", async () => {
      const orderId = `ORD-WEBHOOK-REF-${Date.now()}`;
      const paymentId = "pay_async_ref_1122";

      const refRecord = await createRefundInDB({
        orderId,
        gatewayPaymentId: paymentId,
        amountPaise: 120000,
        idempotencyKey: `ref_async_${orderId}`,
      });

      // 1. Processed Webhook
      await updateRefundStatusInDB(refRecord.id, "PROCESSED", "rfnd_rzp_live_8833");
      expect(refRecord.status).toBe("PROCESSED");
      expect(refRecord.gatewayRefundId).toBe("rfnd_rzp_live_8833");

      // 2. Failed Webhook reconciliation
      await updateRefundStatusInDB(refRecord.id, "FAILED", undefined, "Bank account frozen");
      expect(refRecord.status).toBe("FAILED");
      expect(refRecord.errorDescription).toBe("Bank account frozen");
    });

    it("guarantees stock restoration happens exactly once on duplicate cancellation attempts", async () => {
      const cancelOrderId = `ORD-RESTOCK-ONCE-${Date.now()}`;
      inMemoryOrders.unshift({
        id: cancelOrderId,
        customerName: "Duplicate Cancel Tester",
        email: "cancel@test.com",
        address: "Banjara Hills, Hyderabad",
        items: [{ id: "prt-007-esp32-devkit-v1-wroom-32", name: "ESP32", price: 349, quantity: 3 }],
        subtotal: 1047,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: 1047,
        status: "PROCESSING",
        fulfillmentStatus: "UNFULFILLED",
        inventoryStatus: "COMMITTED",
        createdAt: new Date().toISOString(),
        utrNumber: "PAY_PAID_1",
      });

      // First cancellation: succeeds and marks RESTOCKED
      const firstCancel = await cancelOrderInDB(cancelOrderId, "Customer mind change");
      expect(firstCancel).toBe(true);

      const cancelledOrder = inMemoryOrders.find((o) => o.id === cancelOrderId);
      expect(cancelledOrder?.status).toBe("CANCELLED");
      expect(cancelledOrder?.inventoryStatus).toBe("RESTOCKED");

      // Second duplicate cancellation: must fail-close and return false
      const secondCancel = await cancelOrderInDB(cancelOrderId, "Duplicate attempt");
      expect(secondCancel).toBe(false);
    });
  });

  // =========================================================================
  // 5. WEBHOOK IDEMPOTENCY & OUT-OF-ORDER DELIVERIES
  // =========================================================================
  describe("5. Webhook Idempotency & Concurrency Safety", () => {
    it("handles repeated delivery of payment.captured webhooks idempotently", async () => {
      const eventId = `evt_dup_test_${Date.now()}`;
      const gatewayOrderId = `order_dup_gw_${Date.now()}`;
      const paymentId = `pay_dup_pay_${Date.now()}`;

      // First webhook delivery
      const res1 = await executeWebhookOrderTransactionInDB({
        eventId,
        eventType: "payment.captured",
        gatewayOrderId,
        paymentId,
        currency: "INR",
        grandTotalPaise: 54900,
      });

      expect(res1.alreadyProcessed).toBeFalsy();

      // Second identical webhook delivery (same eventId)
      const res2 = await executeWebhookOrderTransactionInDB({
        eventId,
        eventType: "payment.captured",
        gatewayOrderId,
        paymentId,
        currency: "INR",
        grandTotalPaise: 54900,
      });

      expect(res2.alreadyProcessed).toBe(true);
      expect(res2.message).toContain("idempotent");
    });
  });
});
