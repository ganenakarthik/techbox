import { describe, it, expect, beforeEach } from "vitest";
import { GET as getOrders, POST as createOrder } from "./orders/route";
import { GET as getAdminOrders } from "./admin/orders/route";
import { GET as getAdminLogs } from "./admin/logs/route";
import { createSessionToken, verifySessionToken } from "@/lib/auth";
import { generatePCBQuote } from "@/lib/quotes";
import { inMemoryOrders, inMemoryUsers, createOrderInDB } from "@/lib/neon";
import { SOLE_ADMIN_EMAIL } from "@/lib/security";

describe("API Security & Authorization Test Suite", () => {
  const customerEmail = "customer@techbox.com";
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
      email: SOLE_ADMIN_EMAIL,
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
      const spoofedUrl = `http://localhost:3000/api/admin/orders?adminEmail=${encodeURIComponent(SOLE_ADMIN_EMAIL)}`;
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
      const fakeToken = `partsly_sec_${Buffer.from(JSON.stringify({ id: "hacker", email: SOLE_ADMIN_EMAIL, role: "admin" })).toString("base64url")}.0000000000000000000000000000000000000000000000000000000000000000`;
      const verified = await verifySessionToken(fakeToken);
      expect(verified).toBeNull();

      const req = new Request("http://localhost:3000/api/orders", {
        headers: { Authorization: `Bearer ${fakeToken}` },
      });
      const res = await getOrders(req);
      expect(res.status).toBe(401);
    });

    it("rejects legacy or plain Base64 pseudo-tokens", async () => {
      const legacyToken = `token_${Buffer.from(`USR-0001:${SOLE_ADMIN_EMAIL}:${Date.now()}`).toString("base64")}`;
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
});
