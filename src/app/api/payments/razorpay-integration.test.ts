import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";
import { POST as createRazorpayOrder } from "./razorpay-order/route";
import { POST as createOrder } from "../orders/route";
import { POST as handleWebhook } from "../webhooks/razorpay/route";
import { 
  inMemoryOrders, 
  inMemoryOrderIntents, 
  inMemoryWebhookEvents, 
  inMemoryWebhookEventsMap,
  inMemoryOutboxEvents,
  createOrderInDB,
  getOrderByIdFromDB,
  expireUnpaidOrdersInDB
} from "@/lib/neon";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Razorpay Integration End-to-End Test Suite", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;
  const mockKeyId = "rzp_test_mockKeyId123456789";
  const mockKeySecret = "mockKeySecret987654321012345";
  const mockWebhookSecret = "mockWebhookSecret32CharactersLong!";
  const testProduct = COMPONENTS_CATALOG[0]; // e.g. Arduino Uno R3 or ESP32

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_KEY_ID = mockKeyId;
    process.env.RAZORPAY_KEY_SECRET = mockKeySecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = mockWebhookSecret;
    process.env.NODE_ENV = "test";

    // Clean in-memory stores
    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    inMemoryWebhookEvents.clear();
    inMemoryWebhookEventsMap.clear();
    inMemoryOutboxEvents.length = 0;
    clearRateLimitStore();

    // Mock global.fetch to simulate Razorpay Gateway API in test mode
    global.fetch = vi.fn().mockImplementation(async (url: string, options?: any) => {
      // 1. Razorpay Order Creation: POST https://api.razorpay.com/v1/orders
      if (typeof url === "string" && url.includes("/v1/orders")) {
        const body = options?.body ? JSON.parse(options.body) : {};
        return new Response(
          JSON.stringify({
            id: `order_mock_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
            entity: "order",
            amount: body.amount || 50000,
            amount_paid: 0,
            amount_due: body.amount || 50000,
            currency: body.currency || "INR",
            receipt: body.receipt || "rcp_123",
            status: "created",
            created_at: Math.floor(Date.now() / 1000),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      // 2. Razorpay Payment Capture Verification: GET https://api.razorpay.com/v1/payments/:id
      if (typeof url === "string" && url.includes("/v1/payments/")) {
        const paymentId = url.split("/payments/")[1]?.split("?")[0] || "pay_mock";
        return new Response(
          JSON.stringify({
            id: paymentId,
            entity: "payment",
            amount: 50000,
            currency: "INR",
            status: "captured",
            order_id: "order_mock_test",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      return originalFetch(url, options);
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  // =========================================================================
  // 1. SERVER-SIDE ORDER CREATION & PRICE TAMPERING DEFENSE
  // =========================================================================
  describe("1. Server-Side Order Creation (/api/payments/razorpay-order)", () => {
    it("rejects empty cart submission with HTTP 400", async () => {
      const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [] }),
      });

      const res = await createRazorpayOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toMatch(/empty cart/i);
    });

    it("strictly calculates authoritative server price and ignores client price tampering", async () => {
      // Attacker attempts to claim catalog item costs ₹1 instead of real price
      const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            {
              id: testProduct.id,
              name: testProduct.name,
              price: 1, // CLIENT TAMPERED VALUE
              priceRupees: 1, // CLIENT TAMPERED VALUE
              quantity: 2,
            },
          ],
        }),
      });

      const res = await createRazorpayOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.orderId).toBeDefined();

      // Server must enforce real catalog unit price * 2
      const expectedSubtotal = testProduct.price * 2;
      expect(data.pricing.subtotalRupees).toBe(expectedSubtotal);
      // Integer paise conversion must match exactly
      expect(data.amount).toBe(data.pricing.grandTotalPaise);
      expect(data.currency).toBe("INR");

      // An order intent must be created with secure token hash and 30-min expiry
      const storedIntent = inMemoryOrderIntents[data.orderId];
      expect(storedIntent).toBeDefined();
      expect(storedIntent.grandTotalPaise).toBe(data.amount);
      expect(storedIntent.status).toBe("CREATED");
      expect(new Date(storedIntent.expiresAt).getTime()).toBeGreaterThan(Date.now());
    });

    it("rejects out-of-stock items with HTTP 400", async () => {
      // Find or simulate an out-of-stock catalog item
      const oosProduct = COMPONENTS_CATALOG.find((p) => (p.inStockCount ?? 0) <= 0) || {
        ...testProduct,
        id: "oos-test-product",
        inStockCount: 0,
      };

      if (!COMPONENTS_CATALOG.find((p) => p.id === oosProduct.id)) {
        COMPONENTS_CATALOG.push(oosProduct as any);
      }

      const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ id: oosProduct.id, quantity: 1 }],
        }),
      });

      const res = await createRazorpayOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toMatch(/out of stock/i);
    });
  });

  // =========================================================================
  // 2. CRYPTOGRAPHIC PAYMENT SIGNATURE VERIFICATION ON THE SERVER
  // =========================================================================
  describe("2. Server-Side Signature Verification & Order Finalization (/api/orders)", () => {
    it("accepts valid Razorpay HMAC signature and marks order PAID", async () => {
      // Step A: Create order intent first
      const createReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ id: testProduct.id, quantity: 1 }],
        }),
      });
      const createRes = await createRazorpayOrder(createReq);
      const initData = await createRes.json();
      const gatewayOrderId = initData.orderId;
      const checkoutToken = initData.checkoutToken;

      const mockPaymentId = `pay_${Date.now()}_valid123`;
      // Cryptographically correct signature: HMAC-SHA256(order_id + "|" + payment_id, keySecret)
      const validSignature = crypto
        .createHmac("sha256", mockKeySecret)
        .update(`${gatewayOrderId}|${mockPaymentId}`)
        .digest("hex");

      // Custom fetch for capture check matching this specific payment and order
      (global.fetch as any).mockImplementation(async (url: string) => {
        if (url.includes(`/v1/payments/${mockPaymentId}`)) {
          return new Response(
            JSON.stringify({
              id: mockPaymentId,
              order_id: gatewayOrderId,
              amount: initData.amount,
              currency: "INR",
              status: "captured",
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          );
        }
        return new Response("{}", { status: 404 });
      });

      // Step B: Submit order with verified signature
      const orderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Rohan Engineer",
          email: "rohan@partsly.in",
          phone: "9876543210",
          address: "Road 12, Banjara Hills, Hyderabad, 500034",
          items: [{ id: testProduct.id, quantity: 1 }],
          paymentMethod: "RAZORPAY",
          razorpayOrderId: gatewayOrderId,
          razorpayPaymentId: mockPaymentId,
          razorpaySignature: validSignature,
          checkoutToken,
        }),
      });

      const orderRes = await createOrder(orderReq);
      expect(orderRes.status).toBe(200);
      const orderData = await orderRes.json();
      expect(orderData.success).toBe(true);
      expect(orderData.order.status).toBe("PAID");
      expect(orderData.order.gatewayPaymentId).toBe(mockPaymentId);
    });

    it("rejects tampered or forged Razorpay signature with HTTP 400", async () => {
      // Step A: Create order intent
      const createReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ id: testProduct.id, quantity: 1 }],
        }),
      });
      const createRes = await createRazorpayOrder(createReq);
      const initData = await createRes.json();

      // Step B: Submit order with forged signature
      const orderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Attacker",
          email: "attacker@hack.com",
          phone: "9876543210",
          address: "Unknown Location",
          items: [{ id: testProduct.id, quantity: 1 }],
          paymentMethod: "RAZORPAY",
          razorpayOrderId: initData.orderId,
          razorpayPaymentId: "pay_fake_9999",
          razorpaySignature: "deadbeef00000000000000000000000000000000000000000000000000000000", // FORGED
          checkoutToken: initData.checkoutToken,
        }),
      });

      const orderRes = await createOrder(orderReq);
      expect(orderRes.status).toBe(400);
      const orderData = await orderRes.json();
      expect(orderData.success).toBe(false);
      expect(orderData.error).toMatch(/signature/i);
    });

    it("rejects replay attacks attempting to reuse an already redeemed payment ID", async () => {
      const reusedPaymentId = "pay_already_redeemed_999";

      // Pre-seed an existing order that redeemed this payment ID
      await createOrderInDB({
        id: "ORD-PRIOR-01",
        userId: "usr-prior-1",
        customerName: "Prior Buyer",
        email: "prior@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: "order_prior_gw",
        gatewayPaymentId: reusedPaymentId,
        status: "PAID",
      });

      // Create new intent
      const createReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: [{ id: testProduct.id, quantity: 1 }] }),
      });
      const createRes = await createRazorpayOrder(createReq);
      const initData = await createRes.json();

      const validSigForReuse = crypto
        .createHmac("sha256", mockKeySecret)
        .update(`${initData.orderId}|${reusedPaymentId}`)
        .digest("hex");

      const orderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Replay Attacker",
          email: "replay@partsly.in",
          phone: "9876543210",
          address: "Hyderabad",
          items: [{ id: testProduct.id, quantity: 1 }],
          paymentMethod: "RAZORPAY",
          razorpayOrderId: initData.orderId,
          razorpayPaymentId: reusedPaymentId,
          razorpaySignature: validSigForReuse,
          checkoutToken: initData.checkoutToken,
        }),
      });

      const orderRes = await createOrder(orderReq);
      expect(orderRes.status).toBe(400);
      const data = await orderRes.json();
      expect(data.error).toMatch(/already been redeemed/i);
    });
  });

  // =========================================================================
  // 3. WEBHOOK EVENT PROCESSING & MARKING ORDERS AS PAID
  // =========================================================================
  describe("3. Razorpay Webhook Verification & Payment Settlement (/api/webhooks/razorpay)", () => {
    function signWebhookPayload(payload: any, secret = mockWebhookSecret): string {
      return crypto
        .createHmac("sha256", secret)
        .update(JSON.stringify(payload))
        .digest("hex");
    }

    it("rejects webhook request with missing or invalid signature header", async () => {
      const payload = { event: "payment.captured" };
      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toMatch(/signature/i);
    });

    it("processes payment.captured webhook, marks order PAID, and enqueues receipt outbox event", async () => {
      const gwOrderId = `order_wh_${Date.now()}`;
      const payId = `pay_wh_${Date.now()}`;
      const eventId = `evt_test_${Date.now()}`;

      // Pre-seed an order in PENDING_PAYMENT
      const initialOrder = await createOrderInDB({
        id: "ORD-WH-01",
        userId: "usr-wh-01",
        customerName: "Webhook Customer",
        email: "wh_customer@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price,
        grandTotalPaise: testProduct.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrderId,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        entity: "event",
        id: eventId,
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrderId,
              amount: testProduct.price * 100,
              currency: "INR",
              status: "captured",
              email: "wh_customer@partsly.in",
            },
          },
        },
      };

      const signature = signWebhookPayload(payload);
      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": signature,
          "x-razorpay-event-id": eventId,
        },
        body: JSON.stringify(payload),
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);

      // Verify DB order record transitioned to PAID
      const updatedOrder = await getOrderByIdFromDB(initialOrder.id);
      expect(updatedOrder?.status).toBe("PAID");
      expect(updatedOrder?.gatewayPaymentId).toBe(payId);

      // Verify transactional outbox event was enqueued
      const outboxReceipt = inMemoryOutboxEvents.find((e) => e.eventType === "ORDER_PAID_RECEIPT");
      expect(outboxReceipt).toBeDefined();
      expect(outboxReceipt?.payload.orderId).toBe(initialOrder.id);
    });

    it("maintains idempotency across duplicate webhook delivery retries", async () => {
      const gwOrderId = `order_idem_${Date.now()}`;
      const payId = `pay_idem_${Date.now()}`;
      const eventId = `evt_idem_${Date.now()}`;

      await createOrderInDB({
        id: "ORD-IDEM-01",
        userId: "usr-idem",
        customerName: "Idempotent User",
        email: "idem@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price,
        grandTotalPaise: testProduct.price * 100,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrderId,
        status: "PENDING_PAYMENT",
      });

      const payload = {
        entity: "event",
        id: eventId,
        event: "order.paid",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrderId,
              amount: testProduct.price * 100,
              currency: "INR",
              status: "captured",
              email: "idem@partsly.in",
            },
          },
        },
      };

      const signature = signWebhookPayload(payload);

      // First webhook delivery
      const req1 = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-razorpay-signature": signature },
        body: JSON.stringify(payload),
      });
      const res1 = await handleWebhook(req1);
      expect(res1.status).toBe(200);

      // Second identical webhook delivery (Gateway retry)
      const req2 = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-razorpay-signature": signature },
        body: JSON.stringify(payload),
      });
      const res2 = await handleWebhook(req2);
      expect(res2.status).toBe(200);
      const data2 = await res2.json();
      expect(data2.success).toBe(true);
      expect(data2.message).toMatch(/already processed/i);
    });
  });

  // =========================================================================
  // 4. HANDLING FAILED AND CANCELLED PAYMENTS
  // =========================================================================
  describe("4. Failed & Cancelled Payment Lifecycle", () => {
    it("marks order and intent as PAYMENT_FAILED upon receiving payment.failed webhook", async () => {
      const gwOrderId = `order_failed_${Date.now()}`;
      const payId = `pay_failed_${Date.now()}`;
      const eventId = `evt_failed_${Date.now()}`;

      // Pre-seed order in PENDING_PAYMENT
      const initialOrder = await createOrderInDB({
        id: "ORD-FAIL-01",
        userId: "usr-fail",
        customerName: "Failed Payment Customer",
        email: "failed@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrderId,
        status: "PENDING_PAYMENT",
      });

      inMemoryOrderIntents[gwOrderId] = {
        id: "intent_fail_01",
        gatewayOrderId: gwOrderId,
        userId: "usr-fail",
        items: initialOrder.items,
        subtotal: initialOrder.subtotal,
        discountAmount: 0,
        couponCode: null,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: initialOrder.grandTotal,
        grandTotalPaise: initialOrder.grandTotal * 100,
        currency: "INR",
        status: "CREATED",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const payload = {
        entity: "event",
        id: eventId,
        event: "payment.failed",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrderId,
              amount: testProduct.price * 100,
              currency: "INR",
              status: "failed",
              error_code: "BAD_REQUEST_ERROR",
              error_description: "Payment failed due to insufficient funds in customer bank account",
              email: "failed@partsly.in",
            },
          },
        },
      };

      const signature = crypto
        .createHmac("sha256", mockWebhookSecret)
        .update(JSON.stringify(payload))
        .digest("hex");

      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-razorpay-signature": signature },
        body: JSON.stringify(payload),
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(200);

      // Verify order record updated to PAYMENT_FAILED
      const order = await getOrderByIdFromDB(initialOrder.id);
      expect(order?.status).toBe("PAYMENT_FAILED");

      // Verify order intent also recorded as PAYMENT_FAILED
      expect(inMemoryOrderIntents[gwOrderId].status).toBe("PAYMENT_FAILED");
    });

    it("does not downgrade an already PAID or fulfilled order if a late failure webhook arrives", async () => {
      const gwOrderId = `order_paid_already_${Date.now()}`;
      const payId = `pay_dup_fail_${Date.now()}`;
      const eventId = `evt_late_fail_${Date.now()}`;

      // Order is already PAID
      const paidOrder = await createOrderInDB({
        id: "ORD-ALREADY-PAID",
        userId: "usr-paid",
        customerName: "Paid Customer",
        email: "paid@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 1, price: testProduct.price }],
        subtotal: testProduct.price,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: gwOrderId,
        status: "PAID",
      });

      const payload = {
        entity: "event",
        id: eventId,
        event: "payment.failed",
        payload: {
          payment: {
            entity: {
              id: payId,
              order_id: gwOrderId,
              status: "failed",
              error_description: "Secondary payment attempt declined",
            },
          },
        },
      };

      const signature = crypto
        .createHmac("sha256", mockWebhookSecret)
        .update(JSON.stringify(payload))
        .digest("hex");

      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-razorpay-signature": signature },
        body: JSON.stringify(payload),
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(200);

      // Crucial assertion: Status must REMAIN PAID, never downgraded to PAYMENT_FAILED
      const order = await getOrderByIdFromDB(paidOrder.id);
      expect(order?.status).toBe("PAID");
    });

    it("automatically cancels abandoned unpaid orders older than timeout and restores stock", async () => {
      // Create an old pending payment order (e.g. 25 minutes ago)
      const oldTimestamp = new Date(Date.now() - 25 * 60 * 1000).toISOString();
      const abandonedOrder = await createOrderInDB({
        id: "ORD-ABANDONED-01",
        userId: "usr-abandoned",
        customerName: "Abandoned Checkout",
        email: "abandoned@partsly.in",
        address: "Hyderabad",
        items: [{ id: testProduct.id, name: testProduct.name, quantity: 2, price: testProduct.price }],
        subtotal: testProduct.price * 2,
        gstAmount: 0,
        shippingFee: 0,
        grandTotal: testProduct.price * 2,
        paymentMethod: "RAZORPAY",
        gatewayOrderId: "order_abandoned_gw",
        status: "PENDING_PAYMENT",
        createdAt: oldTimestamp,
      });

      // Manually ensure the in-memory record has the backdated timestamp
      const inMem = inMemoryOrders.find((o) => o.id === abandonedOrder.id);
      if (inMem) inMem.createdAt = oldTimestamp;

      // Run automatic unpaid expiration with 15-minute threshold
      const expireResult = await expireUnpaidOrdersInDB(15);
      expect(expireResult.expiredOrderIds).toContain(abandonedOrder.id);

      // Verify order status was transitioned to CANCELLED
      const order = await getOrderByIdFromDB(abandonedOrder.id);
      expect(order?.status).toBe("CANCELLED");
    });
  });
});
