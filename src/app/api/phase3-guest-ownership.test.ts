import { describe, it, expect, beforeEach, afterEach } from "vitest";
import crypto from "crypto";
import { POST as createOrder } from "./orders/route";
import { POST as createPaymentOrder } from "./payments/razorpay-order/route";
import { 
  createSessionToken, 
  generateCheckoutToken 
} from "@/lib/auth";
import { 
  inMemoryOrders, 
  inMemoryOrderIntents, 
  inMemoryUsers,
  createOrderIntentInDB 
} from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Phase 3 (P2 & Ownership): Guest Checkout Ownership & Order Intent Expiry", () => {
  const originalEnv = { ...process.env };
  const origFetch = global.fetch;

  const testSecret = "TEST_RAZORPAY_SECRET_KEY_32_CHARS_LONG_OK";
  const sessionSecret = "TEST_SESSION_SECRET_32_CHARS_LONG_VALID";
  const testItem = COMPONENTS_CATALOG[0]; // Arduino Uno, price 477
  const pricing = computeOrderPricing([{ priceRupees: testItem.price, quantity: 1 }]);

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_KEY_SECRET = testSecret;
    process.env.RAZORPAY_KEY_ID = "rzp_live_test_valid_key_123";
    process.env.SESSION_SECRET = sessionSecret;

    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    inMemoryUsers.length = 0;

    inMemoryUsers.push(
      {
        id: "usr-victim-alpha",
        email: "victim@partsly.in",
        name: "Victim User",
        role: "customer",
        passwordHash: "hash",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr-attacker-beta",
        email: "attacker@partsly.in",
        name: "Attacker User",
        role: "customer",
        passwordHash: "hash",
        createdAt: new Date().toISOString(),
      },
      {
        id: "usr-timely-1",
        email: "timely@partsly.in",
        name: "Timely User",
        role: "customer",
        passwordHash: "hash",
        createdAt: new Date().toISOString(),
      }
    );
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = origFetch;
  });

  function setupMockFetch(gwOrder: string, payId: string) {
    global.fetch = (async (url: any) => {
      if (typeof url === "string" && url.includes("/v1/payments/")) {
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
      }
      return origFetch(url);
    }) as any;
  }

  function setupSignedBody(gwOrder: string, payId: string, extra: any = {}) {
    const bodyToSign = `${gwOrder}|${payId}`;
    const signature = crypto.createHmac("sha256", testSecret).update(bodyToSign).digest("hex");

    return {
      customerName: "Guest Maker",
      email: "guest@partsly.in",
      address: "Hyderabad",
      paymentMethod: "RAZORPAY",
      razorpayOrderId: gwOrder,
      paymentId: payId,
      razorpaySignature: signature,
      items: [{ id: testItem.id, quantity: 1, price: testItem.price }],
      ...extra,
    };
  }

  // 1. Original Guest Redemption with Valid Checkout Token
  it("allows original guest checkout with authoritative server-issued checkoutToken", async () => {
    const gwOrder = "order_guest_valid_101";
    const payId = "pay_guest_valid_201";

    // Generate valid checkoutToken for guest (userId: null)
    const token = generateCheckoutToken({
      gatewayOrderId: gwOrder,
      userId: null,
      amountPaise: pricing.grandTotalPaise,
    });

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: null, // GUEST
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingFeeRupees || 49,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
      checkoutTokenHash: crypto.createHash("sha256").update(token).digest("hex"),
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    });

    setupMockFetch(gwOrder, payId);

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(setupSignedBody(gwOrder, payId, { checkoutToken: token })),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.order.status).toBe("PAID");
  });

  // 2. Guest-to-Guest Hijack Blocked
  it("blocks guest hijack when checkoutToken is omitted or invalid", async () => {
    const gwOrder = "order_guest_hijack_102";
    const payId = "pay_guest_hijack_202";

    const validToken = generateCheckoutToken({
      gatewayOrderId: gwOrder,
      userId: null,
      amountPaise: pricing.grandTotalPaise,
    });

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: null,
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingFeeRupees || 49,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
      checkoutTokenHash: crypto.createHash("sha256").update(validToken).digest("hex"),
    });

    setupMockFetch(gwOrder, payId);

    // Attacker submits without checkoutToken
    const reqWithoutToken = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(setupSignedBody(gwOrder, payId)),
    });

    const res1 = await createOrder(reqWithoutToken);
    expect(res1.status).toBe(403);
    const data1 = await res1.json();
    expect(data1.success).toBe(false);
    expect(data1.error).toContain("authorization token is missing or invalid");

    // Attacker submits with forged checkoutToken
    const reqWithForgedToken = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(setupSignedBody(gwOrder, payId, { checkoutToken: "forged.token.hex" })),
    });

    const res2 = await createOrder(reqWithForgedToken);
    expect(res2.status).toBe(403);
    const data2 = await res2.json();
    expect(data2.success).toBe(false);
    expect(data2.error).toContain("authorization token is missing or invalid");
  });

  // 3. Authenticated User Hijack Blocked
  it("blocks another authenticated user from claiming an intent created by user A", async () => {
    const gwOrder = "order_auth_hijack_103";
    const payId = "pay_auth_hijack_203";

    // Intent created by User A
    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-victim-alpha",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingFeeRupees || 49,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
    });

    // Attacker is User B
    const attackerToken = await createSessionToken({
      id: "usr-attacker-beta",
      email: "attacker@partsly.in",
      role: "customer",
    });

    setupMockFetch(gwOrder, payId);

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${attackerToken}`,
      },
      body: JSON.stringify(setupSignedBody(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("belongs to a different user account");
  });

  // 4. Expired Order Intent (>30 min) Rejected
  it("rejects checkout attempts on expired order intents (>30 min TTL)", async () => {
    const gwOrder = "order_expired_104";
    const payId = "pay_expired_204";

    const userToken = await createSessionToken({
      id: "usr-timely-1",
      email: "timely@partsly.in",
      role: "customer",
    });

    // Intent expired 5 minutes ago
    const expiredTimestamp = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    await createOrderIntentInDB({
      gatewayOrderId: gwOrder,
      userId: "usr-timely-1",
      items: [{ id: testItem.id, quantity: 1, priceRupees: testItem.price }],
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingFeeRupees || 49,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
      expiresAt: expiredTimestamp,
    });

    setupMockFetch(gwOrder, payId);

    const req = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${userToken}`,
      },
      body: JSON.stringify(setupSignedBody(gwOrder, payId)),
    });

    const res = await createOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain("Order intent has expired");
  });

  // 5. Payment Order API returns checkoutToken and 30-min expiresAt
  it("POST /api/payments/razorpay-order generates authoritative checkoutToken and 30-minute expiry", async () => {
    delete process.env.RAZORPAY_KEY_ID; // Use simulated order intent generation in test mode

    const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [{ id: testItem.id, quantity: 1, price: testItem.price }],
      }),
    });

    const res = await createPaymentOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.orderId).toBeDefined();
    expect(data.checkoutToken).toBeDefined();
    expect(data.expiresAt).toBeDefined();

    // Verify token expiry is ~30 minutes in the future
    const expiryTime = new Date(data.expiresAt).getTime();
    const diffMin = (expiryTime - Date.now()) / (60 * 1000);
    expect(diffMin).toBeGreaterThan(28);
    expect(diffMin).toBeLessThanOrEqual(31);
  });
});
