import { describe, it, expect, beforeEach, afterEach } from "vitest";
import crypto from "crypto";
import { POST as createOrder } from "./orders/route";
import { createSessionToken } from "@/lib/auth";
import { 
  inMemoryOrders, 
  inMemoryOrderIntents, 
  inMemoryUsers,
  createOrderIntentInDB 
} from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Phase 3 (P0): Razorpay Gateway Fail-Closed Capture Verification", () => {
  const originalEnv = { ...process.env };
  const origFetch = global.fetch;

  const testSecret = "TEST_RAZORPAY_SECRET_KEY_32_CHARS_LONG_OK";
  let authToken: string;
  const testItem = COMPONENTS_CATALOG[0]; // Arduino Uno, price 477
  const pricing = computeOrderPricing([{ priceRupees: testItem.price, quantity: 1 }]);

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_KEY_SECRET = testSecret;
    process.env.RAZORPAY_KEY_ID = "rzp_live_test_valid_key_123";
    process.env.SESSION_SECRET = "TEST_SESSION_SECRET_32_CHARS_LONG_VALID";

    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);

    inMemoryUsers.length = 0;
    inMemoryUsers.push({
      id: "usr-p3-test-1",
      email: "p3test@partsly.in",
      name: "P3 Test User",
      role: "customer",
      passwordHash: "dummy",
      createdAt: new Date().toISOString(),
    });

    authToken = await createSessionToken({
      id: "usr-p3-test-1",
      email: "p3test@partsly.in",
      role: "customer",
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = origFetch;
  });

  function setupSignedOrder(gatewayOrderId: string, paymentId: string) {
    const bodyToSign = `${gatewayOrderId}|${paymentId}`;
    const signature = crypto.createHmac("sha256", testSecret).update(bodyToSign).digest("hex");

    return {
      customerName: "P3 Test User",
      email: "p3test@partsly.in",
      address: "HITEC City, Hyderabad",
      paymentMethod: "RAZORPAY",
      razorpayOrderId: gatewayOrderId,
      paymentId: paymentId,
      razorpaySignature: signature,
      items: [{ id: testItem.id, quantity: 1, price: testItem.price }],
    };
  }

  // 1. Gateway Network Timeout
  it("fails closed on gateway network timeout (status must be PENDING_PAYMENT, gatewayPaymentId null)", async () => {
    const gwOrder = "order_p3_timeout_101";
    const payId = "pay_p3_timeout_202";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      const err = new Error("The operation was aborted due to timeout");
      err.name = "TimeoutError";
      throw err;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 2. Gateway Connection Reset
  it("fails closed on connection reset / network failure (status must be PENDING_PAYMENT, gatewayPaymentId null)", async () => {
    const gwOrder = "order_p3_conn_reset_102";
    const payId = "pay_p3_conn_reset_203";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      throw new Error("read ECONNRESET");
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 3. HTTP 401 Unauthorized from Gateway
  it("fails closed on HTTP 401 Unauthorized from gateway", async () => {
    const gwOrder = "order_p3_401_103";
    const payId = "pay_p3_401_204";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: false,
        status: 401,
        json: async () => ({ error: { description: "Invalid API credentials" } }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 4. HTTP 500 Internal Server Error from Gateway
  it("fails closed on HTTP 500 from gateway", async () => {
    const gwOrder = "order_p3_500_104";
    const payId = "pay_p3_500_205";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: false,
        status: 500,
        json: async () => ({ error: { description: "Gateway internal error" } }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 5. Malformed JSON from Gateway
  it("fails closed when gateway returns malformed or non-JSON body", async () => {
    const gwOrder = "order_p3_badjson_105";
    const payId = "pay_p3_badjson_206";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError("Unexpected token < in JSON at position 0");
        },
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 6. Missing or Placeholder Gateway Credentials
  it("fails closed when RAZORPAY_KEY_ID is missing or placeholder", async () => {
    delete process.env.RAZORPAY_KEY_ID;

    const gwOrder = "order_p3_nocreds_106";
    const payId = "pay_p3_nocreds_207";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 7. Authorized-Only Payment (status === 'authorized')
  it("never transitions authorized-only payment to PAID (must be PENDING_PAYMENT)", async () => {
    const gwOrder = "order_p3_authonly_107";
    const payId = "pay_p3_authonly_208";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: payId,
          order_id: gwOrder,
          amount: pricing.grandTotalPaise,
          currency: "INR",
          status: "authorized", // NOT captured!
        }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PENDING_PAYMENT");
    expect(data.order.gatewayPaymentId).toBeNull();
  });

  // 8. Incorrect Amount in Gateway Response
  it("rejects order if gateway payment amount does not match order grand total", async () => {
    const gwOrder = "order_p3_badamt_108";
    const payId = "pay_p3_badamt_209";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: payId,
          order_id: gwOrder,
          amount: 1000, // ₹10 paid instead of calculated cart amount
          currency: "INR",
          status: "captured",
        }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("Payment amount recorded by gateway does not match");
  });

  // 9. Incorrect Currency in Gateway Response
  it("rejects order if gateway payment currency is not INR", async () => {
    const gwOrder = "order_p3_badcur_109";
    const payId = "pay_p3_badcur_210";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: payId,
          order_id: gwOrder,
          amount: pricing.grandTotalPaise,
          currency: "USD", // INVALID CURRENCY
          status: "captured",
        }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("Payment currency is not INR");
  });

  // 10. Payment ID Belonging to a Different Gateway Order ID
  it("rejects order if payment ID belongs to a different gateway order", async () => {
    const gwOrder = "order_p3_different_gw_110";
    const payId = "pay_p3_different_gw_211";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: payId,
          order_id: "order_different_order_999", // MISMATCH
          amount: pricing.grandTotalPaise,
          currency: "INR",
          status: "captured",
        }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("Payment ID does not belong to this gateway order");
  });

  // 11. Genuine Captured Payment with Matching Order ID, Amount, and Currency
  it("transitions order to PAID only when genuine captured payment is verified by server", async () => {
    const gwOrder = "order_p3_genuine_111";
    const payId = "pay_p3_genuine_212";

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-p3-test-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    global.fetch = (async () => {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: payId,
          order_id: gwOrder,
          amount: pricing.grandTotalPaise,
          currency: "INR",
          status: "captured",
        }),
      } as any;
    }) as any;

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${authToken}` },
      body: JSON.stringify(setupSignedOrder(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PAID");
    expect(data.order.gatewayPaymentId).toBe(payId);
  });
});
