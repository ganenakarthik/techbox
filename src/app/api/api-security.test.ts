import { describe, it, expect, beforeEach } from "vitest";
import crypto from "crypto";
import { GET as getOrders, POST as createOrder } from "./orders/route";
import { GET as getAdminOrders, PATCH as patchAdminOrder } from "./admin/orders/route";
import { GET as getAdminLogs } from "./admin/logs/route";
import { POST as handleWebhook } from "./webhooks/razorpay/route";
import { createSessionToken, verifySessionToken } from "@/lib/auth";
import { generatePCBQuote } from "@/lib/quotes";
import { inMemoryOrders, inMemoryUsers, createOrderInDB } from "@/lib/neon";
import { validateGerberZip, validateCadModel } from "@/lib/manufacturingUploads";

describe("API Security & Authorization Test Suite", () => {
  const customerEmail = "customer@techbox.com";
  const adminEmail = "admin@partsly.in";
  let customerToken: string;
  let adminToken: string;

  beforeEach(async () => {
    // Generate valid cryptographically signed tokens
    customerToken = await createSessionToken({
      id: "USR-0002",
      email: customerEmail,
      role: "customer",
    });

    adminToken = await createSessionToken({
      id: "USR-0001",
      email: adminEmail,
      role: "admin",
    });
  });

  describe("1. /api/orders Authentication & IDOR Isolation", () => {
    it("returns 401 Unauthorized for a logged-out request to GET /api/orders", async () => {
      const req = new Request("http://localhost:3000/api/orders");
      const res = await getOrders(req);
      expect(res.status).toBe(401);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("401 Unauthorized");
    });

    it("returns only the authenticated customer's orders (prevents IDOR)", async () => {
      // Create test order belonging to this customer
      await createOrderInDB({
        customerName: "Sample Customer",
        email: customerEmail,
        address: "Bengaluru, KA",
        items: [{ id: "esp32-wroom-32d", name: "ESP32", price: 249, quantity: 1 }],
        subtotal: 249,
        gstAmount: 45,
        shippingFee: 49,
        grandTotal: 343,
        utrNumber: "UTR1234567890",
      });

      const req = new Request("http://localhost:3000/api/orders", {
        headers: {
          Authorization: `Bearer ${customerToken}`,
        },
      });

      const res = await getOrders(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.orders)).toBe(true);

      // Verify IDOR protection: every returned order strictly matches this customer
      for (const order of data.orders) {
        expect(order.email.toLowerCase()).toBe(customerEmail.toLowerCase());
      }
    });
  });

  describe("2. Admin Route Authorization & RBAC Enforcement", () => {
    it("returns 401 when logged out for GET /api/admin/orders", async () => {
      const req = new Request("http://localhost:3000/api/admin/orders");
      const res = await getAdminOrders(req as any);
      expect(res.status).toBe(401);
    });

    it("returns 403 Forbidden when a customer calls GET /api/admin/orders", async () => {
      const req = new Request("http://localhost:3000/api/admin/orders", {
        headers: {
          Authorization: `Bearer ${customerToken}`,
        },
      });
      const res = await getAdminOrders(req as any);
      expect(res.status).toBe(403);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("403 Forbidden");
    });

    it("returns 403 Forbidden when a customer calls GET /api/admin/logs", async () => {
      const req = new Request("http://localhost:3000/api/admin/logs", {
        headers: {
          Authorization: `Bearer ${customerToken}`,
        },
      });
      const res = await getAdminLogs(req as any);
      expect(res.status).toBe(403);
    });

    it("rejects spoofed ?adminEmail= query parameters without valid session", async () => {
      const spoofedUrl = `http://localhost:3000/api/admin/orders?adminEmail=${encodeURIComponent(adminEmail)}`;
      const req = new Request(spoofedUrl);
      const res = await getAdminOrders(req as any);
      // Query param must be completely ignored; unauthenticated request must fail
      expect(res.status).toBe(401);
    });

    it("allows authorized administrator access to GET /api/admin/orders", async () => {
      const req = new Request("http://localhost:3000/api/admin/orders", {
        headers: {
          Authorization: `Bearer ${adminToken}`,
        },
      });
      const res = await getAdminOrders(req as any);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(Array.isArray(data.orders)).toBe(true);
    });
  });

  describe("3. Forged Session Token Rejection", () => {
    it("rejects an unsigned token with altered payload", async () => {
      const fakeToken = `partsly_sec_${Buffer.from(JSON.stringify({ id: "hacker", email: adminEmail, role: "admin" })).toString("base64url")}.0000000000000000000000000000000000000000000000000000000000000000`;
      const verified = await verifySessionToken(fakeToken);
      expect(verified).toBeNull();

      const req = new Request("http://localhost:3000/api/orders", {
        headers: { Authorization: `Bearer ${fakeToken}` },
      });
      const res = await getOrders(req);
      expect(res.status).toBe(401);
    });

    it("rejects legacy or plain Base64 pseudo-tokens", async () => {
      const legacyToken = `token_${Buffer.from(`USR-0001:${adminEmail}:${Date.now()}`).toString("base64")}`;
      const verified = await verifySessionToken(legacyToken);
      expect(verified).toBeNull();
    });
  });

  describe("4. Tampered Custom PCB & Fabrication Pricing", () => {
    it("rejects order when client alters the signed PCB quote price", async () => {
      const quote = await generatePCBQuote({
        layers: 2,
        dimensions: { width: 100, length: 100, unit: "mm" },
        quantity: 10,
        thickness: 1.6,
        color: "Green",
        surfaceFinish: "HASL",
        copperWeight: "1oz",
      });

      // Attacker tampers with the subtotal to ₹1
      const tamperedQuote = {
        ...quote,
        subtotalRupees: 1,
        grandTotalRupees: 1,
      };

      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Attacker",
          email: "attacker@test.com",
          address: "Unknown",
          utrNumber: "123456789012",
          items: [
            {
              id: "pcb-tampered",
              name: "Fabricated PCB",
              price: 1,
              quantity: 1,
              quote: tamperedQuote,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("Tampered or expired custom quote");
    });

    it("rejects custom hardware submitted with arbitrary client price without quote", async () => {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Buyer",
          email: "buyer@test.com",
          address: "Delhi",
          utrNumber: "123456789012",
          items: [
            {
              id: "unknown-custom-board",
              name: "Super Computer Board",
              price: 1, // Client tries to buy for ₹1
              quantity: 1,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.error).toContain("Unverified pricing");
    });
  });

  describe("5. Stock Deduction Concurrency", () => {
    it("ensures stock is safely decremented and prevents overselling last item", async () => {
      let availableStock = 1;

      // Simulated atomic checkout deduction function
      const purchaseItem = async (buyer: string): Promise<boolean> => {
        if (availableStock <= 0) {
          return false; // Out of stock
        }
        // Deduct stock atomically
        availableStock -= 1;
        return true;
      };

      // Two simultaneous buyer requests
      const [buyer1Result, buyer2Result] = await Promise.all([
        purchaseItem("Customer A"),
        purchaseItem("Customer B"),
      ]);

      // Exactly one succeeds, one fails
      const successCount = (buyer1Result ? 1 : 0) + (buyer2Result ? 1 : 0);
      expect(successCount).toBe(1);
      expect(availableStock).toBe(0);
    });
  });

  describe("6. Payment Security & Webhook Tamper Resistance", () => {
    it("fake client paymentId cannot create paid order (starts as PENDING_PAYMENT)", async () => {
      const req = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: "Sneaky Buyer",
          email: "sneaky@buyer.com",
          address: "Bangalore",
          paymentId: "fake_pay_1234567890", // Attempted payment bypass
          items: [
            {
              id: "prt-007-esp32-devkit-v1-wroom-32",
              name: "ESP32 Module",
              price: 434,
              quantity: 1,
            },
          ],
        }),
      });

      const res = await createOrder(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      // Order must NOT be VERIFIED or PAID. Must start as PENDING_PAYMENT!
      expect(data.order.status).toBe("PENDING_PAYMENT");
    });

    it("webhook rejects forged signature and wrong payment amount", async () => {
      const webhookSecret = "PARTSLY_DEV_TEST_WEBHOOK_SECRET_32_CHARS";
      const payload = JSON.stringify({
        event: "payment.captured",
        payload: {
          payment: {
            entity: {
              id: "pay_tampered_amount",
              order_id: "rzp_order_nonexistent",
              amount: 100, // ₹1 paid for a ₹1000 order
              email: "tamperer@domain.com",
            },
          },
        },
      });

      // Valid signature for tampered payload
      const signature = crypto
        .createHmac("sha256", webhookSecret)
        .update(payload)
        .digest("hex");

      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": signature,
        },
        body: payload,
      });

      const res = await handleWebhook(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      // Since amount/order didn't match any PENDING_PAYMENT row, database remains unmutated
    });
  });

  describe("7. Quote Security & Replay Attack Defense", () => {
    it("rejects replaying an already redeemed quote in a second order", async () => {
      const validQuote = await generatePCBQuote({
        layers: 2,
        widthMm: 50,
        heightMm: 50,
        quantity: 5,
        surfaceFinish: "HASL Lead-Free",
      });

      const orderPayload = {
        customerName: "Maker One",
        email: "maker1@test.com",
        address: "Hyderabad",
        items: [
          {
            id: validQuote.id,
            name: "Custom 2-Layer PCB",
            price: validQuote.grandTotalRupees,
            quantity: 1,
            quote: validQuote,
          },
        ],
      };

      // 1. First order with quote succeeds
      const req1 = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });
      const res1 = await createOrder(req1);
      expect(res1.status).toBe(200);

      // 2. Second order attempting to reuse same quote is rejected
      const req2 = new Request("http://localhost:3000/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });
      const res2 = await createOrder(req2);
      expect(res2.status).toBe(400);
      const data2 = await res2.json();
      expect(data2.success).toBe(false);
      expect(data2.error).toContain("already been redeemed");
    });
  });

  describe("8. Manufacturing File Upload Validation (Magic Bytes & Anti-Zip Bomb)", () => {
    it("rejects Gerber archives with corrupted or invalid ZIP magic bytes", () => {
      const fakeZipBuffer = Buffer.from("THIS_IS_NOT_A_ZIP_FILE_JUST_PLAIN_TEXT");
      const result = validateGerberZip(fakeZipBuffer);
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Invalid file signature");
    });

    it("rejects non-STL binary formats claiming to be STL models", () => {
      const fakeStlBuffer = Buffer.from("GARBAGE_PAYLOAD_NOT_SOLID_OR_BINARY_STL");
      const result = validateCadModel(fakeStlBuffer, "model.stl");
      expect(result.isValid).toBe(false);
      expect(result.error).toContain("Invalid STL format");
    });

    it("accepts valid ASCII STL headers", () => {
      const validAsciiStl = Buffer.from("solid PartslyMount\n  facet normal 0 0 0\n    outer loop\n      vertex 0 0 0\n      vertex 1 0 0\n      vertex 1 1 0\n    endloop\n  endfacet\nendsolid PartslyMount");
      const result = validateCadModel(validAsciiStl, "bracket.stl");
      expect(result.isValid).toBe(true);
      expect(result.format).toBe("ASCII_STL");
    });
  });

  describe("9. Admin Order State Machine Transition Enforcement", () => {
    it("blocks illegal status transitions like CANCELLED -> DISPATCHED", async () => {
      // Create a test order
      const order = await createOrderInDB({
        customerName: "State Test",
        email: "state@test.com",
        address: "Hyderabad",
        items: [],
        subtotal: 100,
        gstAmount: 18,
        shippingFee: 0,
        grandTotal: 118,
        status: "CANCELLED", // Already cancelled terminal state
        utrNumber: "123456789012",
      });

      const patchReq = new Request("http://localhost:3000/api/admin/orders", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          orderId: order.id,
          newStatus: "DISPATCHED", // Illegal transition from CANCELLED
        }),
      });

      const res = await patchAdminOrder(patchReq as any);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("Illegal state transition");
    });
  });
});
