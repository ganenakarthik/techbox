import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import crypto from "crypto";
import { POST as handleSignup } from "./auth/signup/route";
import { POST as handleLogin } from "./auth/login/route";
import { GET as handleGetMe } from "./auth/me/route";
import { GET as handleGetProducts } from "./products/route";
import { GET as handleGetCart, PUT as handlePutCart } from "./cart/route";
import { POST as handleCreateRazorpayOrder } from "./payments/razorpay-order/route";
import { POST as handleCreateOrder, GET as handleGetOrders } from "./orders/route";
import { POST as handleRazorpayWebhook } from "./webhooks/razorpay/route";
import { GET as handleGetInvoice } from "./orders/[id]/invoice/route";
import { 
  inMemoryUsers, 
  inMemoryOrders, 
  inMemoryOrderIntents, 
  inMemoryWebhookEvents, 
  inMemoryWebhookEventsMap,
  inMemoryOutboxEvents,
  inMemoryUserCarts,
  getInMemoryProductStock,
  setInMemoryProductStock,
  getOrderByIdFromDB
} from "@/lib/neon";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { clearRateLimitStore } from "@/lib/rateLimit";
import { NextRequest } from "next/server";

describe("Customer End-to-End Journey (Signup -> Login -> Search -> Cart -> Checkout -> Payment -> Order Confirmation)", () => {
  const originalEnv = { ...process.env };
  const originalFetch = global.fetch;

  const mockKeyId = "rzp_test_e2e_key_id_999";
  const mockKeySecret = "mockSecretKeyForE2ECustomerFlow123";
  const mockWebhookSecret = "mockWebhookSecretE2E32CharsLong!";

  // Test customer credentials
  const customerData = {
    name: "Arjun Sharma",
    email: "arjun.maker@partsly.in",
    password: "PartslyMakerSecure2026!",
    phone: "9876543210",
    address: "H-42, Electronic City Phase 1, Bangalore, Karnataka 560100",
  };

  let sessionCookie = "";
  let userToken = "";
  let customerId = "";

  beforeEach(() => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_KEY_ID = mockKeyId;
    process.env.RAZORPAY_KEY_SECRET = mockKeySecret;
    process.env.RAZORPAY_WEBHOOK_SECRET = mockWebhookSecret;
    (process.env as any).NODE_ENV = "test";

    // Clean all in-memory database tables
    inMemoryUsers.length = 0;
    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    Object.keys(inMemoryUserCarts).forEach((k) => delete inMemoryUserCarts[k]);
    inMemoryWebhookEvents.clear();
    inMemoryWebhookEventsMap.clear();
    inMemoryOutboxEvents.length = 0;
    clearRateLimitStore();

    // Reset stock for catalog products to 25 units
    COMPONENTS_CATALOG.forEach((item) => {
      setInMemoryProductStock(item.id, 25);
    });

    // Mock global.fetch for Razorpay API calls
    global.fetch = vi.fn().mockImplementation(async (url: string, options?: any) => {
      const urlStr = String(url);

      // Razorpay orders endpoint
      if (urlStr.includes("/v1/orders")) {
        const body = options?.body ? JSON.parse(options.body) : {};
        return new Response(
          JSON.stringify({
            id: `order_e2e_${Date.now()}`,
            entity: "order",
            amount: body.amount || 10000,
            amount_paid: 0,
            amount_due: body.amount || 10000,
            currency: body.currency || "INR",
            status: "created",
            receipt: body.receipt || "rcpt_1",
            created_at: Math.floor(Date.now() / 1000),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }

      // Razorpay payment capture verification endpoint
      if (urlStr.includes("/v1/payments/")) {
        const paymentId = urlStr.split("/payments/")[1]?.split("?")[0] || "pay_e2e_mock";
        const allIntents = Object.values(inMemoryOrderIntents);
        const latestIntent = allIntents[allIntents.length - 1];
        return new Response(
          JSON.stringify({
            id: paymentId,
            entity: "payment",
            amount: latestIntent ? latestIntent.grandTotalPaise : 50000,
            currency: "INR",
            status: "captured",
            order_id: latestIntent ? latestIntent.gatewayOrderId : "order_e2e_mock",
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
  // COMPLETE END-TO-END CUSTOMER JOURNEY
  // =========================================================================
  it("executes full customer lifecycle: signup -> login -> search -> cart -> checkout -> payment -> order confirmation", async () => {
    // -----------------------------------------------------------------------
    // STEP 1: SIGNUP (POST /api/auth/signup)
    // -----------------------------------------------------------------------
    const signupReq = new Request("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: customerData.name,
        email: customerData.email,
        password: customerData.password,
        phone: customerData.phone,
      }),
    });

    const signupRes = await handleSignup(signupReq);
    expect(signupRes.status).toBe(200);
    const signupJson = await signupRes.json();
    expect(signupJson.success).toBe(true);
    expect(signupJson.user.email).toBe(customerData.email.toLowerCase());
    expect(signupJson.user.name).toBe(customerData.name);
    expect(signupJson.user.role).toBe("customer");
    expect(signupJson.token).toBeDefined();

    customerId = signupJson.user.id;
    userToken = signupJson.token;
    sessionCookie = `partsly_session=${userToken}`;

    // Verify email to satisfy checkout verification policy
    const inMemUser = inMemoryUsers.find((u) => u.id === customerId);
    if (inMemUser) inMemUser.isVerified = true;

    // -----------------------------------------------------------------------
    // STEP 2: LOGIN (POST /api/auth/login) & SESSION VERIFICATION (GET /api/auth/me)
    // -----------------------------------------------------------------------
    const loginReq = new Request("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: customerData.email,
        password: customerData.password,
      }),
    });

    const loginRes = await handleLogin(loginReq);
    expect(loginRes.status).toBe(200);
    const loginJson = await loginRes.json();
    expect(loginJson.success).toBe(true);
    expect(loginJson.user.id).toBe(customerId);
    expect(loginJson.token).toBeDefined();

    // Verify session using GET /api/auth/me with Cookie header
    const meReq = new NextRequest("http://localhost:3000/api/auth/me", {
      headers: { Cookie: sessionCookie },
    });
    const meRes = await handleGetMe(meReq);
    expect(meRes.status).toBe(200);
    const meJson = await meRes.json();
    expect(meJson.success).toBe(true);
    expect(meJson.user.email).toBe(customerData.email.toLowerCase());
    expect(meJson.isAdmin).toBe(false);

    // -----------------------------------------------------------------------
    // STEP 3: SEARCH CATALOG (GET /api/products?query=ESP32)
    // -----------------------------------------------------------------------
    const searchReq = new Request("http://localhost:3000/api/products?query=ESP32");
    const searchRes = await handleGetProducts(searchReq);
    expect(searchRes.status).toBe(200);
    const searchJson = await searchRes.json();
    expect(searchJson.success).toBe(true);
    expect(searchJson.products.length).toBeGreaterThan(0);

    // Select the first matching ESP32 development board
    const selectedProduct =
      searchJson.products.find((p: any) => p.name.toLowerCase().includes("esp32")) ||
      searchJson.products[0];
    expect(selectedProduct).toBeDefined();
    expect(
      selectedProduct.name.toLowerCase().includes("esp32") ||
      (selectedProduct.specs && selectedProduct.specs.toLowerCase().includes("esp32"))
    ).toBe(true);
    expect(selectedProduct.price).toBeGreaterThan(0);

    const initialWarehouseStock = getInMemoryProductStock(selectedProduct.id);
    expect(initialWarehouseStock).toBeGreaterThanOrEqual(1);

    // -----------------------------------------------------------------------
    // STEP 4: ADD TO CART (PUT /api/cart) & VERIFY CART (GET /api/cart)
    // -----------------------------------------------------------------------
    const targetQuantity = 2;
    const cartPayload = {
      items: [
        {
          id: selectedProduct.id,
          name: selectedProduct.name,
          price: selectedProduct.price,
          quantity: targetQuantity,
          specs: selectedProduct.specs || "Dual-Core 240MHz Wi-Fi+BLE",
          image: selectedProduct.image || "/products/esp32.jpg",
        },
      ],
    };

    const putCartReq = new NextRequest("http://localhost:3000/api/cart", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify(cartPayload),
    });

    const putCartRes = await handlePutCart(putCartReq);
    expect(putCartRes.status).toBe(200);
    const putCartJson = await putCartRes.json();
    expect(putCartJson.success).toBe(true);

    // Read back user cart from DB to confirm persistence
    const getCartReq = new NextRequest("http://localhost:3000/api/cart", {
      headers: { Cookie: sessionCookie },
    });
    const getCartRes = await handleGetCart(getCartReq);
    expect(getCartRes.status).toBe(200);
    const getCartJson = await getCartRes.json();
    expect(getCartJson.success).toBe(true);
    expect(getCartJson.items.length).toBe(1);
    expect(getCartJson.items[0].id).toBe(selectedProduct.id);
    expect(getCartJson.items[0].quantity).toBe(targetQuantity);

    // -----------------------------------------------------------------------
    // STEP 5: CHECKOUT & RAZORPAY ORDER CREATION (POST /api/payments/razorpay-order)
    // -----------------------------------------------------------------------
    const razorpayOrderReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({
        items: [
          {
            id: selectedProduct.id,
            name: selectedProduct.name,
            quantity: targetQuantity,
            price: selectedProduct.price, // Server validates price against catalog
          },
        ],
      }),
    });

    const razorpayOrderRes = await handleCreateRazorpayOrder(razorpayOrderReq);
    expect(razorpayOrderRes.status).toBe(200);
    const razorpayOrderJson = await razorpayOrderRes.json();

    expect(razorpayOrderJson.success).toBe(true);
    expect(razorpayOrderJson.orderId).toBeDefined();
    expect(razorpayOrderJson.amount).toBeGreaterThan(0);
    expect(razorpayOrderJson.currency).toBe("INR");
    expect(razorpayOrderJson.checkoutToken).toBeDefined();

    const gatewayOrderId = razorpayOrderJson.orderId;
    const checkoutToken = razorpayOrderJson.checkoutToken;
    const authoritativePricing = razorpayOrderJson.pricing;

    // Verify stock is STILL intact at this moment (unconfirmed payment state)
    expect(getInMemoryProductStock(selectedProduct.id)).toBe(initialWarehouseStock);

    // -----------------------------------------------------------------------
    // STEP 6: PAYMENT EXECUTION & HMAC SIGNATURE VERIFICATION (POST /api/orders)
    // -----------------------------------------------------------------------
    const paymentId = `pay_e2e_${Date.now()}`;
    const signaturePayload = `${gatewayOrderId}|${paymentId}`;
    const validSignature = crypto
      .createHmac("sha256", mockKeySecret)
      .update(signaturePayload)
      .digest("hex");

    // Configure global.fetch to confirm payment capture for this specific paymentId
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      if (String(url).includes(`/v1/payments/${paymentId}`)) {
        return new Response(
          JSON.stringify({
            id: paymentId,
            entity: "payment",
            amount: authoritativePricing.grandTotalPaise,
            currency: "INR",
            status: "captured",
            order_id: gatewayOrderId,
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ status: "captured" }), { status: 200 });
    });

    const placeOrderReq = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: sessionCookie,
      },
      body: JSON.stringify({
        customerName: customerData.name,
        email: customerData.email,
        phone: customerData.phone,
        address: customerData.address,
        items: [
          {
            id: selectedProduct.id,
            name: selectedProduct.name,
            quantity: targetQuantity,
            price: selectedProduct.price,
          },
        ],
        razorpayOrderId: gatewayOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSignature,
        checkoutToken,
      }),
    });

    const placeOrderRes = await handleCreateOrder(placeOrderReq);
    expect(placeOrderRes.status).toBe(200);
    const placeOrderJson = await placeOrderRes.json();

    expect(placeOrderJson.success).toBe(true);
    expect(placeOrderJson.order).toBeDefined();
    expect(placeOrderJson.order.id).toMatch(/^ORD-/);
    expect(placeOrderJson.order.status).toBe("PAID");
    expect(placeOrderJson.order.userId).toBe(customerId);

    const createdOrderId = placeOrderJson.order.id;

    // -----------------------------------------------------------------------
    // STEP 7: INVENTORY REDUCTION CONFIRMATION
    // -----------------------------------------------------------------------
    // Stock must now be decremented by exactly targetQuantity
    const postPaymentStock = getInMemoryProductStock(selectedProduct.id);
    expect(postPaymentStock).toBe(initialWarehouseStock - targetQuantity);

    const savedOrderInDB = await getOrderByIdFromDB(createdOrderId);
    expect(savedOrderInDB?.inventoryStatus).toBe("COMMITTED");

    // -----------------------------------------------------------------------
    // STEP 8: ORDER CONFIRMATION & ORDER TRACKING (GET /api/orders)
    // -----------------------------------------------------------------------
    // 8A. Customer views their order list
    const customerOrdersReq = new Request("http://localhost:3000/api/orders", {
      headers: { Cookie: sessionCookie },
    });
    const customerOrdersRes = await handleGetOrders(customerOrdersReq);
    expect(customerOrdersRes.status).toBe(200);
    const customerOrdersJson = await customerOrdersRes.json();
    expect(customerOrdersJson.success).toBe(true);
    expect(customerOrdersJson.orders.some((o: any) => o.id === createdOrderId)).toBe(true);

    // 8B. Customer checks specific order details by Order ID and Email
    const trackOrderReq = new Request(
      `http://localhost:3000/api/orders?orderId=${createdOrderId}&email=${encodeURIComponent(customerData.email)}`
    );
    const trackOrderRes = await handleGetOrders(trackOrderReq);
    expect(trackOrderRes.status).toBe(200);
    const trackOrderJson = await trackOrderRes.json();
    expect(trackOrderJson.success).toBe(true);
    expect(trackOrderJson.order.id).toBe(createdOrderId);
    expect(trackOrderJson.order.status).toBe("PAID");
    expect(trackOrderJson.order.grandTotal).toBe(authoritativePricing.grandTotalRupees);

    // -----------------------------------------------------------------------
    // STEP 9: GST TAX INVOICE GENERATION (GET /api/orders/:id/invoice)
    // -----------------------------------------------------------------------
    const invoiceReq = new Request(
      `http://localhost:3000/api/orders/${createdOrderId}/invoice`,
      {
        headers: { Cookie: sessionCookie },
      }
    );
    const invoiceRes = await handleGetInvoice(invoiceReq, {
      params: Promise.resolve({ id: createdOrderId }),
    });

    expect(invoiceRes.status).toBe(200);
    const invoiceJson = await invoiceRes.json();
    expect(invoiceJson.success).toBe(true);
    expect(invoiceJson.invoice.orderId).toBe(createdOrderId);
    expect(invoiceJson.invoice.customerName).toBe(customerData.name);
    expect(invoiceJson.invoice.invoiceNo).toMatch(/^INV-/);
    expect(invoiceJson.invoice.gstAmount).toBeGreaterThan(0);
    expect(invoiceJson.invoice.items.length).toBe(1);
    expect(invoiceJson.invoice.status).toBe("PAID");
  });

  // =========================================================================
  // NEGATIVE & RESILIENCE TEST SCENARIOS
  // =========================================================================
  describe("Adversarial Defenses Along Customer Journey", () => {
    it("blocks signup with duplicate email address", async () => {
      // First signup
      const req1 = new Request("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Tester A",
          email: "duplicate.test@partsly.in",
          password: "SecurePassword123!",
        }),
      });
      const res1 = await handleSignup(req1);
      expect(res1.status).toBe(200);

      // Second signup with same email
      const req2 = new Request("http://localhost:3000/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Tester B",
          email: "duplicate.test@partsly.in",
          password: "AnotherPassword456!",
        }),
      });
      const res2 = await handleSignup(req2);
      expect(res2.status).toBe(409);
      const json2 = await res2.json();
      expect(json2.message).toMatch(/already exists/i);
    });

    it("rejects login with incorrect password", async () => {
      // Create user first
      await handleSignup(
        new Request("http://localhost:3000/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "Wrong Pwd User",
            email: "wrong.pwd@partsly.in",
            password: "CorrectPassword123!",
          }),
        })
      );

      // Attempt login with invalid password
      const loginReq = new Request("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "wrong.pwd@partsly.in",
          password: "WrongPassword999!",
        }),
      });

      const loginRes = await handleLogin(loginReq);
      expect(loginRes.status).toBe(401);
      const loginJson = await loginRes.json();
      expect(loginJson.message).toMatch(/(incorrect password|invalid)/i);
    });

    it("blocks payment submission when HMAC signature is forged or tampered", async () => {
      const product = COMPONENTS_CATALOG[0];

      // Create valid order intent
      const rzpReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [{ id: product.id, name: product.name, quantity: 1, price: product.price }],
        }),
      });
      const rzpRes = await handleCreateRazorpayOrder(rzpReq);
      const rzpJson = await rzpRes.json();

      // Submit order with forged signature
      const badOrderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Attacker",
          email: "attacker@partsly.in",
          address: "Unknown",
          items: [{ id: product.id, name: product.name, quantity: 1, price: product.price }],
          razorpayOrderId: rzpJson.orderId,
          razorpayPaymentId: "pay_tampered_123",
          razorpaySignature: "forged_hmac_signature_00000000000000000000000000000000",
          checkoutToken: rzpJson.checkoutToken,
        }),
      });

      const badOrderRes = await handleCreateOrder(badOrderReq);
      expect(badOrderRes.status).toBe(400);
      const badOrderJson = await badOrderRes.json();
      expect(badOrderJson.error).toMatch(/invalid gateway signature/i);
    });

    it("protects against IDOR: User B cannot view User A's order history", async () => {
      // 1. User A signs up and places an order
      const signupA = await handleSignup(
        new Request("http://localhost:3000/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "User Alice",
            email: "alice.idor@partsly.in",
            password: "AlicePassword123!",
          }),
        })
      );
      const jsonA = await signupA.json();
      const tokenA = jsonA.token;

      // 2. User B signs up
      const signupB = await handleSignup(
        new Request("http://localhost:3000/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: "User Bob",
            email: "bob.idor@partsly.in",
            password: "BobPassword123!",
          }),
        })
      );
      const jsonB = await signupB.json();
      const tokenB = jsonB.token;

      // Verify emails for IDOR test accounts
      const aliceMem = inMemoryUsers.find((u) => u.email === "alice.idor@partsly.in");
      if (aliceMem) aliceMem.isVerified = true;
      const bobMem = inMemoryUsers.find((u) => u.email === "bob.idor@partsly.in");
      if (bobMem) bobMem.isVerified = true;

      // 3. User A checkout & place order
      const product = COMPONENTS_CATALOG[0];
      const rzpReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${tokenA}`,
        },
        body: JSON.stringify({
          items: [{ id: product.id, name: product.name, quantity: 1, price: product.price }],
        }),
      });
      const rzpRes = await handleCreateRazorpayOrder(rzpReq);
      const rzpJson = await rzpRes.json();

      const payId = `pay_alice_${Date.now()}`;
      const sig = crypto
        .createHmac("sha256", mockKeySecret)
        .update(`${rzpJson.orderId}|${payId}`)
        .digest("hex");

      const orderReq = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Cookie: `partsly_session=${tokenA}`,
        },
        body: JSON.stringify({
          customerName: "User Alice",
          email: "alice.idor@partsly.in",
          address: "Alice Address",
          items: [{ id: product.id, name: product.name, quantity: 1, price: product.price }],
          razorpayOrderId: rzpJson.orderId,
          razorpayPaymentId: payId,
          razorpaySignature: sig,
          checkoutToken: rzpJson.checkoutToken,
        }),
      });
      const orderRes = await handleCreateOrder(orderReq);
      const orderJson = await orderRes.json();
      const aliceOrderId = orderJson.order.id;

      // 4. User B attempts to query orders
      const userBOrdersReq = new Request("http://localhost:3000/api/orders", {
        headers: { Cookie: `partsly_session=${tokenB}` },
      });
      const userBOrdersRes = await handleGetOrders(userBOrdersReq);
      expect(userBOrdersRes.status).toBe(200);
      const userBOrdersJson = await userBOrdersRes.json();

      // Alice's order must NOT appear in Bob's orders
      const foundAliceOrderInBobList = userBOrdersJson.orders.some(
        (o: any) => o.id === aliceOrderId
      );
      expect(foundAliceOrderInBobList).toBe(false);
    });
  });
});
