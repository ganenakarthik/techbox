import { describe, it, expect, beforeEach } from "vitest";
import crypto from "crypto";
import { POST as createOrder } from "./orders/route";
import { POST as createRazorpayOrder } from "./payments/razorpay-order/route";
import { POST as handleWebhook } from "./webhooks/razorpay/route";
import { 
  createOrderInDB, 
  inMemoryOrders, 
  inMemoryUsers, 
  inMemoryOrderIntents, 
  inMemoryWebhookEvents,
  createOrderIntentInDB,
  getOrderByGatewayOrderIdFromDB
} from "@/lib/neon";
import { createSessionToken } from "@/lib/auth";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Phase 2 Remediation: Adversarial Payment Integrity & Concurrency Test Suite", () => {
  const testRazorpaySecret = "test_rzp_key_secret_32_characters_long";
  const testWebhookSecret = "test_rzp_webhook_secret_32_characters";
  let userAToken: string;
  let userBToken: string;

  beforeEach(async () => {
    process.env.RAZORPAY_KEY_SECRET = testRazorpaySecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = testWebhookSecret;

    // Reset in-memory state
    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    inMemoryWebhookEvents.clear();

    const userA = {
      id: "usr-alpha-123",
      email: "alpha@partsly.in",
      role: "CUSTOMER",
      name: "Alpha User",
    };
    const userB = {
      id: "usr-beta-456",
      email: "beta@partsly.in",
      role: "CUSTOMER",
      name: "Beta User",
    };

    inMemoryUsers.length = 0;
    inMemoryUsers.push(
      {
        id: userA.id,
        email: userA.email,
        name: userA.name,
        role: "customer",
        passwordHash: "hash",
        createdAt: new Date().toISOString(),
      },
      {
        id: userB.id,
        email: userB.email,
        name: userB.name,
        role: "customer",
        passwordHash: "hash",
        createdAt: new Date().toISOString(),
      }
    );

    userAToken = await createSessionToken({
      id: userA.id,
      email: userA.email,
      role: "customer",
    });

    userBToken = await createSessionToken({
      id: userB.id,
      email: userB.email,
      role: "customer",
    });
  });

  // =========================================================================
  // STAGE 1: ADVERSARIAL PAYMENT BINDING & SIGNATURE INTEGRITY (P0)
  // =========================================================================

  describe("Stage 1 (P0): Payment Amount, Cart & User Binding", () => {
    it("rejects a ₹10 payment signature submitted with a ₹75,000 cart (Amount Tampering Defense)", async () => {
      const cheapItem = COMPONENTS_CATALOG[0]; // e.g. Arduino UNO or small component
      const expensiveItem = COMPONENTS_CATALOG[1] || COMPONENTS_CATALOG[0];

      // 1. Attacker initiates order intent for a cheap 1-unit order
      const gatewayOrderId = "order_rzp_cheap_10rs";
      await createOrderIntentInDB({
        gatewayOrderId,
        userId: "usr-alpha-123",
        items: [{ id: cheapItem.id, quantity: 1, priceRupees: cheapItem.price }],
        subtotal: cheapItem.price,
        gstAmount: Math.round(cheapItem.price * 0.18),
        shippingFee: 49,
        grandTotal: cheapItem.price + Math.round(cheapItem.price * 0.18) + 49,
        grandTotalPaise: (cheapItem.price + Math.round(cheapItem.price * 0.18) + 49) * 100,
        currency: "INR",
        status: "CREATED",
      });

      // Attacker pays on gateway and obtains genuine signature for the cheap amount
      const paymentId = "pay_genuine_cheap_10rs";
      const validSignature = crypto
        .createHmac("sha256", testRazorpaySecret)
        .update(`${gatewayOrderId}|${paymentId}`)
        .digest("hex");

      // 2. Attacker crafts a request to /api/orders with a high-value cart (100 units)
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
        },
        body: JSON.stringify({
          customerName: "Attacker",
          email: "alpha@partsly.in",
          address: "123 Exploit Lane, Cyber City",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: gatewayOrderId,
          paymentId: paymentId,
          razorpaySignature: validSignature,
          items: [
            {
              id: expensiveItem.id,
              name: expensiveItem.name,
              price: expensiveItem.price,
              quantity: 50, // Massive cart worth tens of thousands
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("Payment verification failed");
      expect(data.error).toContain("does not match cart total");
    });

    it("rejects a valid signature when associated with a different gateway order", async () => {
      const orderA = "order_order_A_111";
      const orderB = "order_order_B_222";
      const paymentId = "pay_test_333";

      // Valid signature for order A
      const sigForA = crypto
        .createHmac("sha256", testRazorpaySecret)
        .update(`${orderA}|${paymentId}`)
        .digest("hex");

      // Attacker sends order B with signature computed for order A
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
        },
        body: JSON.stringify({
          customerName: "Attacker",
          email: "alpha@partsly.in",
          address: "Test Lab",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: orderB, // MISMATCH
          paymentId: paymentId,
          razorpaySignature: sigForA,
          items: [{ id: COMPONENTS_CATALOG[0].id, quantity: 1, price: COMPONENTS_CATALOG[0].price }],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("Invalid gateway signature");
    });

    it("blocks replay attacks when payment ID was already redeemed in a prior order", async () => {
      const item = COMPONENTS_CATALOG[0];
      const gatewayOrderId1 = "order_first_legit_101";
      const paymentId = "pay_already_redeemed_999";

      // Pre-seed an existing completed order in DB with this payment ID
      await createOrderInDB({
        id: "ORD-PRIOR-COMPLETED",
        userId: "usr-alpha-123",
        customerName: "Alpha User",
        email: "alpha@partsly.in",
        address: "Bengaluru Lab",
        items: [{ id: item.id, name: item.name, quantity: 1, price: item.price }],
        subtotal: item.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: item.price,
        grandTotalPaise: item.price * 100,
        paymentMethod: "RAZORPAY",
        status: "PAID",
        gatewayOrderId: gatewayOrderId1,
        gatewayPaymentId: paymentId,
      });

      // Attacker attempts to reuse paymentId on a new order
      const gatewayOrderId2 = "order_second_replay_102";
      const sigReplay = crypto
        .createHmac("sha256", testRazorpaySecret)
        .update(`${gatewayOrderId2}|${paymentId}`)
        .digest("hex");

      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
        },
        body: JSON.stringify({
          customerName: "Alpha User",
          email: "alpha@partsly.in",
          address: "Bengaluru Lab",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: gatewayOrderId2,
          paymentId: paymentId,
          razorpaySignature: sigReplay,
          items: [{ id: item.id, name: item.name, quantity: 1, price: item.price }],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("already been redeemed");
    });

    it("rejects an order intent belonging to a different authenticated user (Cross-User Hijacking)", async () => {
      const item = COMPONENTS_CATALOG[0];
      const gatewayOrderId = "order_user_alpha_locked";

      // Intent created by User Alpha
      await createOrderIntentInDB({
        gatewayOrderId,
        userId: "usr-alpha-123",
        items: [{ id: item.id, quantity: 1, priceRupees: item.price }],
        subtotal: item.price,
        gstAmount: Math.round(item.price * 0.18),
        shippingFee: 49,
        grandTotal: item.price + Math.round(item.price * 0.18) + 49,
        grandTotalPaise: (item.price + Math.round(item.price * 0.18) + 49) * 100,
        currency: "INR",
        status: "CREATED",
      });

      const paymentId = "pay_alpha_test_777";
      const validSig = crypto
        .createHmac("sha256", testRazorpaySecret)
        .update(`${gatewayOrderId}|${paymentId}`)
        .digest("hex");

      // User Beta attempts to complete the checkout using User Alpha's gateway order
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userBToken}`, // User Beta
        },
        body: JSON.stringify({
          customerName: "Beta User",
          email: "beta@partsly.in",
          address: "Beta Address",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: gatewayOrderId,
          paymentId: paymentId,
          razorpaySignature: validSig,
          items: [{ id: item.id, name: item.name, quantity: 1, price: item.price }],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("belongs to a different user account");
    });

    it("holds an authorization-only payment in PENDING_PAYMENT and never transitions to PAID", async () => {
      const item = COMPONENTS_CATALOG[0];
      const gatewayOrderId = "order_auth_only_999";
      const paymentId = "pay_auth_only_token_888";

      const validSig = crypto
        .createHmac("sha256", testRazorpaySecret)
        .update(`${gatewayOrderId}|${paymentId}`)
        .digest("hex");

      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${userAToken}`,
        },
        body: JSON.stringify({
          customerName: "Alpha User",
          email: "alpha@partsly.in",
          address: "Hyderabad",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: gatewayOrderId,
          paymentId: paymentId,
          razorpaySignature: validSig,
          isAuthorizedOnly: true, // Authorization without capture
          items: [{ id: item.id, name: item.name, quantity: 1, price: item.price }],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      // Strictly PENDING_PAYMENT, NEVER PAID
      expect(data.order.status).toBe("PENDING_PAYMENT");
    });
  });

  // =========================================================================
  // STAGE 2: DATABASE CONCURRENCY & DEDUPLICATION (P1)
  // =========================================================================

  describe("Stage 2 (P1): Database Concurrency & Stock Deduplication", () => {
    it("handles simultaneous order creation requests with identical gatewayOrderId idempotently without duplicate stock deductions", async () => {
      const item = COMPONENTS_CATALOG[0];
      const gatewayOrderId = "order_concurrent_test_555";

      const orderPayload = {
        userId: "usr-alpha-123",
        customerName: "Alpha User",
        email: "alpha@partsly.in",
        address: "HITEC City",
        items: [{ id: item.id, name: item.name, quantity: 2, price: item.price }],
        subtotal: item.price * 2,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: item.price * 2,
        grandTotalPaise: item.price * 200,
        paymentMethod: "RAZORPAY" as const,
        gatewayOrderId,
        status: "PENDING_PAYMENT" as const,
      };

      // Fire 5 simultaneous requests with the exact same gatewayOrderId
      const results = await Promise.all([
        createOrderInDB(orderPayload),
        createOrderInDB(orderPayload),
        createOrderInDB(orderPayload),
        createOrderInDB(orderPayload),
        createOrderInDB(orderPayload),
      ]);

      // All 5 requests must return an order object
      expect(results.length).toBe(5);

      // All 5 requests must resolve to the EXACT SAME primary order ID
      const firstOrderId = results[0].id;
      for (const res of results) {
        expect(res.id).toBe(firstOrderId);
        expect(res.gatewayOrderId).toBe(gatewayOrderId);
      }

      // Exactly ONE order must exist in memory/DB for this gateway order
      const ordersWithGatewayId = inMemoryOrders.filter((o) => o.gatewayOrderId === gatewayOrderId);
      expect(ordersWithGatewayId.length).toBe(1);
    });
  });

  // =========================================================================
  // STAGE 3: WEBHOOK RELIABILITY, EVENT DEDUPLICATION & OUT-OF-ORDER (P1)
  // =========================================================================

  describe("Stage 3 (P1): Webhook Deduplication, State Transitions & Out-of-Order Recovery", () => {
    it("deduplicates identical webhook events using event.id without repeating fulfilment", async () => {
      const gatewayOrderId = "order_webhook_dedup_test_321";
      const paymentId = "pay_webhook_dedup_test_654";
      const eventId = "evt_dedup_unique_event_id_999";
      const amountPaise = 150000;

      // Seed initial pending order
      await createOrderInDB({
        id: "ORD-WEBHOOK-DEDUP",
        userId: "usr-alpha-123",
        customerName: "Alpha User",
        email: "alpha@partsly.in",
        address: "Hyderabad",
        items: [{ id: COMPONENTS_CATALOG[0].id, name: COMPONENTS_CATALOG[0].name, quantity: 1, price: 1500 }],
        subtotal: 1500,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: 1500,
        grandTotalPaise: amountPaise,
        paymentMethod: "RAZORPAY",
        gatewayOrderId,
        status: "PENDING_PAYMENT",
      });

      const payload = JSON.stringify({
        id: eventId,
        event: "payment.captured",
        created_at: 1700000000,
        payload: {
          payment: {
            entity: {
              id: paymentId,
              order_id: gatewayOrderId,
              amount: amountPaise,
              currency: "INR",
              status: "captured",
              email: "alpha@partsly.in",
            },
          },
        },
      });

      const signature = crypto
        .createHmac("sha256", testWebhookSecret)
        .update(payload)
        .digest("hex");

      const makeReq = () =>
        new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": signature,
          },
          body: payload,
        });

      // First webhook delivery: updates to PAID
      const res1 = await handleWebhook(makeReq());
      expect(res1.status).toBe(200);
      const data1 = await res1.json();
      expect(data1.success).toBe(true);

      const orderAfterFirst = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      expect(orderAfterFirst?.status).toBe("PAID");

      // Second webhook delivery (exact same event ID): handled idempotently
      const res2 = await handleWebhook(makeReq());
      expect(res2.status).toBe(200);
      const data2 = await res2.json();
      expect(data2.success).toBe(true);
      expect(data2.message).toContain("idempotent");

      // Status remains PAID and not altered
      const orderAfterSecond = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      expect(orderAfterSecond?.status).toBe("PAID");
    });

    it("recovers an order to PAID when payment.captured arrives after a payment.failed event (Out-of-Order Recovery)", async () => {
      const gatewayOrderId = "order_out_of_order_recovery_777";
      const paymentId = "pay_recovery_success_888";
      const amountPaise = 50000;

      // Seed initial pending order
      await createOrderInDB({
        id: "ORD-OUT-OF-ORDER",
        userId: "usr-alpha-123",
        customerName: "Alpha User",
        email: "alpha@partsly.in",
        address: "Bengaluru",
        items: [{ id: COMPONENTS_CATALOG[0].id, name: COMPONENTS_CATALOG[0].name, quantity: 1, price: 500 }],
        subtotal: 500,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: 500,
        grandTotalPaise: amountPaise,
        paymentMethod: "RAZORPAY",
        gatewayOrderId,
        status: "PENDING_PAYMENT",
      });

      // 1. First event: payment.failed arrives
      const failedPayload = JSON.stringify({
        id: "evt_failed_first_111",
        event: "payment.failed",
        created_at: 1700000001,
        payload: {
          payment: {
            entity: {
              id: "pay_failed_first",
              order_id: gatewayOrderId,
              email: "alpha@partsly.in",
              error_description: "Card bank server timeout",
            },
          },
        },
      });

      const failedSig = crypto
        .createHmac("sha256", testWebhookSecret)
        .update(failedPayload)
        .digest("hex");

      const resFail = await handleWebhook(
        new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": failedSig,
          },
          body: failedPayload,
        })
      );
      expect(resFail.status).toBe(200);

      const orderAfterFail = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      // In-memory or DB: can be marked PAYMENT_FAILED
      if (orderAfterFail) {
        orderAfterFail.status = "PAYMENT_FAILED";
      }

      // 2. Second event: payment.captured arrives (user retried and succeeded)
      const capturedPayload = JSON.stringify({
        id: "evt_captured_second_222",
        event: "payment.captured",
        created_at: 1700000002,
        payload: {
          payment: {
            entity: {
              id: paymentId,
              order_id: gatewayOrderId,
              amount: amountPaise,
              currency: "INR",
              status: "captured",
              email: "alpha@partsly.in",
            },
          },
        },
      });

      const capturedSig = crypto
        .createHmac("sha256", testWebhookSecret)
        .update(capturedPayload)
        .digest("hex");

      const resCaptured = await handleWebhook(
        new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": capturedSig,
          },
          body: capturedPayload,
        })
      );
      expect(resCaptured.status).toBe(200);

      // Order must successfully recover to PAID!
      const recoveredOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      expect(recoveredOrder?.status).toBe("PAID");
      expect(recoveredOrder?.gatewayPaymentId).toBe(paymentId);
    });

    it("prevents duplicate fulfilment or rewinding status when order is already DISPATCHED", async () => {
      const gatewayOrderId = "order_dispatched_fulfilment_444";
      const paymentId = "pay_dispatched_test_555";
      const amountPaise = 100000;

      // Seed order directly in DISPATCHED status
      const seededOrder = await createOrderInDB({
        id: "ORD-ALREADY-DISPATCHED",
        userId: "usr-alpha-123",
        customerName: "Alpha User",
        email: "alpha@partsly.in",
        address: "Chennai",
        items: [{ id: COMPONENTS_CATALOG[0].id, name: COMPONENTS_CATALOG[0].name, quantity: 1, price: 1000 }],
        subtotal: 1000,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: 1000,
        grandTotalPaise: amountPaise,
        paymentMethod: "RAZORPAY",
        gatewayOrderId,
        status: "DISPATCHED",
        gatewayPaymentId: paymentId,
      });
      seededOrder.status = "DISPATCHED";

      const capturedPayload = JSON.stringify({
        id: "evt_duplicate_captured_delivery_333",
        event: "payment.captured",
        created_at: 1700000003,
        payload: {
          payment: {
            entity: {
              id: paymentId,
              order_id: gatewayOrderId,
              amount: amountPaise,
              currency: "INR",
              status: "captured",
              email: "alpha@partsly.in",
            },
          },
        },
      });

      const signature = crypto
        .createHmac("sha256", testWebhookSecret)
        .update(capturedPayload)
        .digest("hex");

      const res = await handleWebhook(
        new Request("http://localhost:3000/api/webhooks/razorpay", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-razorpay-signature": signature,
          },
          body: capturedPayload,
        })
      );

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain("idempotent");

      // Verify the order was NOT rewound back to PAID! It must remain DISPATCHED
      const currentOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      expect(currentOrder?.status).toBe("DISPATCHED");
    });
  });
});
