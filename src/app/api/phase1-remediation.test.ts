import { describe, it, expect, beforeEach, afterEach } from "vitest";
import crypto from "crypto";
import { POST as handleBypassPost, GET as handleBypassGet } from "./bypass/route";
import { POST as createOrder, GET as getOrders } from "./orders/route";
import { POST as handleWebhook } from "./webhooks/razorpay/route";
import { createOrderInDB, inMemoryOrders, inMemoryUsers, getOrderByGatewayOrderIdFromDB } from "@/lib/neon";
import { createSessionToken } from "@/lib/auth";

describe("Phase 1 Remediation: Security & Payment Integrity Test Suite", () => {
  const originalEnv = { ...process.env };
  const testWebhookSecret = "PARTSLY_DEV_TEST_WEBHOOK_SECRET_32_CHARS";
  const testRazorpaySecret = "TEST_RAZORPAY_SECRET_KEY_1234567890";
  let customerToken: string;

  beforeEach(async () => {
    process.env = { ...originalEnv };
    process.env.RAZORPAY_WEBHOOK_SECRET = testWebhookSecret;
    process.env.RAZORPAY_KEY_SECRET = testRazorpaySecret;
    process.env.SESSION_SECRET = "PARTSLY_DEV_TEST_SESSION_SECRET_32_CHARS_MINIMUM_2026";

    customerToken = await createSessionToken({
      id: "USR-0002",
      email: "customer@techbox.com",
      role: "customer",
    });
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  // =========================================================================
  // SEC-01 TESTS: Bypass Credential Hardening & Fail-Closed Logic
  // =========================================================================
  describe("SEC-01: Bypass Credentials & Fail-Closed Enforcement", () => {
    const formerHardcodedSecrets = [
      "partsly",
      "partsly2026",
      "hardwaredev2026",
      "ganen",
      "ganen2026",
      "admin123",
      "9014808515",
    ];

    it("fails closed when MAINTENANCE_PASSKEY is not configured", async () => {
      delete process.env.MAINTENANCE_PASSKEY;

      for (const secret of formerHardcodedSecrets) {
        const req = new Request("http://localhost:3000/api/bypass", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secret }),
        });

        const res = await handleBypassPost(req as any);
        expect(res.status).toBe(403);
        const data = await res.json();
        expect(data.success).toBe(false);
        expect(data.message).toContain("unconfigured");
      }
    });

    it("rejects all former hardcoded secrets when a genuine MAINTENANCE_PASSKEY is set", async () => {
      process.env.MAINTENANCE_PASSKEY = "authorized_production_maintenance_key_999";

      for (const secret of formerHardcodedSecrets) {
        const req = new Request("http://localhost:3000/api/bypass", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ secret }),
        });

        const res = await handleBypassPost(req as any);
        expect(res.status).toBe(403);
        const data = await res.json();
        expect(data.success).toBe(false);
        expect(data.message).toContain("Invalid secret passkey");
      }
    });

    it("rejects arbitrary invalid passkeys", async () => {
      process.env.MAINTENANCE_PASSKEY = "authorized_production_maintenance_key_999";

      const req = new Request("http://localhost:3000/api/bypass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: "completely_wrong_passkey" }),
      });

      const res = await handleBypassPost(req as any);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.success).toBe(false);
    });

    it("grants access and sets secure HttpOnly cookie only for valid configured passkey", async () => {
      const validSecret = "authorized_production_maintenance_key_999";
      process.env.MAINTENANCE_PASSKEY = validSecret;

      const req = new Request("http://localhost:3000/api/bypass", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: validSecret }),
      });

      const res = await handleBypassPost(req as any);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.token).toBeDefined();

      // Check cookie headers
      const setCookie = res.headers.get("set-cookie") || "";
      expect(setCookie).toContain("partsly_dev_bypass");
      expect(setCookie.toLowerCase()).toContain("httponly");
      expect(setCookie.toLowerCase()).toContain("samesite=lax");
    });
  });

  // =========================================================================
  // PAY-01 TESTS: Payment Integrity & Order Status Verification
  // =========================================================================
  describe("PAY-01: Payment Integrity & Order Confirmation", () => {
    it("orders without payment proof or with unverified paymentId start as PENDING_PAYMENT", async () => {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          customerName: "Test Maker",
          email: "maker@test.com",
          address: "Test Lab, HITEC City, Hyderabad",
          paymentMethod: "RAZORPAY",
          paymentId: "client_unverified_pay_123", // Untrusted client claim
          items: [
            {
              id: "prt-001-arduino-uno-r3",
              name: "Arduino UNO R3",
              price: 477,
              quantity: 1,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      // MUST NOT be marked PAID or VERIFIED. Must be PENDING_PAYMENT
      expect(data.order.status).toBe("PENDING_PAYMENT");
      expect(data.order.gatewayPaymentId).toBeNull();
    });

    it("rejects client-forged Razorpay payment signatures", async () => {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          customerName: "Test Maker",
          email: "maker@test.com",
          address: "Test Lab, HITEC City, Hyderabad",
          paymentMethod: "RAZORPAY",
          razorpayOrderId: "order_test_rzp_order_123",
          paymentId: "pay_test_tampered_123",
          razorpaySignature: "forged_invalid_signature_hex_string_12345",
          items: [
            {
              id: "prt-001-arduino-uno-r3",
              name: "Arduino UNO R3",
              price: 477,
              quantity: 1,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("Payment verification failed");
    });

    it("cryptographically verifies authentic Razorpay payment signatures and marks order PAID", async () => {
      process.env.RAZORPAY_KEY_ID = "rzp_live_test_valid_key";
      const gatewayOrderId = "order_test_valid_gateway_order_456";
      const paymentId = "pay_test_valid_payment_789";

      const origFetch = global.fetch;
      global.fetch = (async (url: any) => {
        if (typeof url === "string" && url.includes("/v1/payments/")) {
          return {
            ok: true,
            status: 200,
            json: async () => ({
              id: paymentId,
              order_id: gatewayOrderId,
              amount: 52600, // ₹477 + ₹49 standard shipping
              currency: "INR",
              status: "captured",
            }),
          } as any;
        }
        return origFetch(url);
      }) as any;

      try {
        // Compute authentic Razorpay signature using the server's key secret
        const bodyToSign = `${gatewayOrderId}|${paymentId}`;
        const validSignature = crypto
          .createHmac("sha256", testRazorpaySecret)
          .update(bodyToSign)
          .digest("hex");

        const req = new Request("http://localhost:3000/api/orders", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${customerToken}`,
          },
          body: JSON.stringify({
            customerName: "Verified Maker",
            email: "verified@test.com",
            address: "Valid Delivery Lab, Bengaluru",
            paymentMethod: "RAZORPAY",
            razorpayOrderId: gatewayOrderId,
            paymentId: paymentId,
            razorpaySignature: validSignature,
            items: [
              {
                id: "prt-001-arduino-uno-r3",
                name: "Arduino UNO R3",
                price: 477,
                quantity: 1,
              },
            ],
          }),
        });

        const res = await createOrder(req);
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.success).toBe(true);
        expect(data.order.status).toBe("PAID");
        expect(data.order.gatewayPaymentId).toBe(paymentId);
      } finally {
        global.fetch = origFetch;
      }
    });

    it("webhook rejects forged signatures", async () => {
      const payload = JSON.stringify({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_test_123",
              order_id: "order_test_rzp_456",
              amount: 50000,
            },
          },
        },
      });

      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": "forged_hex_signature_abc123",
        },
        body: payload,
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("Invalid webhook signature");
    });

    it("processes payment.captured webhooks and handles repeated deliveries idempotently", async () => {
      const gatewayOrderId = `order_webhook_idem_${Date.now()}`;
      const paymentId = `pay_webhook_idem_${Date.now()}`;
      const amountPaise = 52600; // ₹526.00

      // Create a PENDING_PAYMENT order in the database fixture
      const initialOrder = await createOrderInDB({
        customerName: "Idempotency Test User",
        email: "idem@test.com",
        address: "Electronics Lab, Hyderabad",
        items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino Uno", price: 477, quantity: 1 }],
        subtotal: 477,
        gstAmount: 86,
        shippingFee: 49,
        grandTotal: 526,
        grandTotalPaise: amountPaise,
        gatewayOrderId,
        status: "PENDING_PAYMENT",
      });

      expect(initialOrder.status).toBe("PENDING_PAYMENT");

      const webhookPayload = JSON.stringify({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: paymentId,
              order_id: gatewayOrderId,
              amount: amountPaise,
              currency: "INR",
              email: "idem@test.com",
            },
          },
        },
      });

      const validSignature = crypto
        .createHmac("sha256", testWebhookSecret)
        .update(webhookPayload)
        .digest("hex");

      // First webhook call: transitions to PAID
      const req1 = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": validSignature,
        },
        body: webhookPayload,
      });

      const res1 = await handleWebhook(req1);
      expect(res1.status).toBe(200);

      // Verify order transitioned to PAID
      const updatedOrder = await getOrderByGatewayOrderIdFromDB(gatewayOrderId);
      expect(updatedOrder).toBeDefined();
      expect(updatedOrder?.status).toBe("PAID");

      // Second identical webhook call (idempotent replay)
      const req2 = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": validSignature,
        },
        body: webhookPayload,
      });

      const res2 = await handleWebhook(req2);
      expect(res2.status).toBe(200);
      const data2 = await res2.json();
      expect(data2.success).toBe(true);
      expect(data2.message).toContain("idempotent");
      expect(updatedOrder?.status).toBe("PAID");
    });

    it("prevents duplicate order creation when same gatewayOrderId is submitted twice", async () => {
      const duplicateGatewayOrderId = `order_dup_guard_${Date.now()}`;

      const order1 = await createOrderInDB({
        customerName: "Duplicate Test Customer",
        email: "dup@test.com",
        address: "Bangalore Lab",
        items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino Uno", price: 477, quantity: 1 }],
        subtotal: 477,
        gstAmount: 86,
        shippingFee: 49,
        grandTotal: 526,
        gatewayOrderId: duplicateGatewayOrderId,
        status: "PENDING_PAYMENT",
      });

      const order2 = await createOrderInDB({
        customerName: "Duplicate Test Customer",
        email: "dup@test.com",
        address: "Bangalore Lab",
        items: [{ id: "prt-001-arduino-uno-r3", name: "Arduino Uno", price: 477, quantity: 1 }],
        subtotal: 477,
        gstAmount: 86,
        shippingFee: 49,
        grandTotal: 526,
        gatewayOrderId: duplicateGatewayOrderId,
        status: "PENDING_PAYMENT",
      });

      // Second submission MUST return the existing order without creating a duplicate ID
      expect(order2.id).toBe(order1.id);
    });

    it("Cash on Delivery orders are correctly created in COD_PENDING status", async () => {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({
          customerName: "COD Customer",
          email: "cod@test.com",
          phone: "9876543210",
          address: "Flat 101, Hyderabad",
          paymentMethod: "COD",
          items: [
            {
              id: "prt-001-arduino-uno-r3",
              name: "Arduino UNO R3",
              price: 477,
              quantity: 1,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.order.status).toBe("COD_PENDING");
      expect(data.order.paymentMethod).toBe("COD");
    });
  });
});
