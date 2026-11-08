import { describe, it, expect } from "vitest";
import { GET as getProducts } from "./products/route";
import { GET as getProductById } from "./products/[id]/route";
import { POST as validateCoupon } from "./coupons/validate/route";
import { POST as razorpayWebhook } from "./webhooks/razorpay/route";
import { GET as getHealth } from "./health/route";
import { POST as waitlistPost, GET as waitlistGet } from "./waitlist/route";
import { SignupSchema, LoginSchema, OrderCreateSchema } from "@/lib/validation";

describe("Production Backend Architecture Test Suite", () => {
  describe("1. Real Catalog API & Facet Filters (/api/products)", () => {
    it("returns paginated genuine hardware catalog with total count", async () => {
      const req = new Request("http://localhost:3000/api/products?page=1&limit=10");
      const res = await getProducts(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.totalCount).toBeGreaterThan(50);
      expect(data.count).toBe(10);
      expect(data.page).toBe(1);
      expect(data.products.length).toBe(10);
      expect(data.products[0]).toHaveProperty("name");
      expect(data.products[0]).toHaveProperty("price");
      expect(data.products[0]).toHaveProperty("specs");
    });

    it("filters catalog by category (e.g. Sensors)", async () => {
      const req = new Request("http://localhost:3000/api/products?category=Sensors");
      const res = await getProducts(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.products.length).toBeGreaterThan(0);
      for (const p of data.products) {
        expect(p.category).toBe("Sensors");
      }
    });

    it("filters catalog by price range", async () => {
      const req = new Request("http://localhost:3000/api/products?minPrice=200&maxPrice=500");
      const res = await getProducts(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      for (const p of data.products) {
        expect(p.price).toBeGreaterThanOrEqual(200);
        expect(p.price).toBeLessThanOrEqual(500);
      }
    });

    it("sorts catalog by price ascending", async () => {
      const req = new Request("http://localhost:3000/api/products?sort=price_asc&limit=15");
      const res = await getProducts(req);
      const data = await res.json();
      expect(data.success).toBe(true);
      for (let i = 1; i < data.products.length; i++) {
        expect(data.products[i].price).toBeGreaterThanOrEqual(data.products[i - 1].price);
      }
    });
  });

  describe("2. Single Product Lookup (/api/products/[id])", () => {
    it("retrieves authentic product details by id", async () => {
      const req = new Request("http://localhost:3000/api/products/prt-007-esp32-devkit-v1-wroom-32");
      const res = await getProductById(req, { params: Promise.resolve({ id: "prt-007-esp32-devkit-v1-wroom-32" }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.product.name).toContain("ESP32");
      expect(data.product.hsnCode).toBe("85423100");
      expect(data.product.gstRatePercent).toBe(18);
    });

    it("returns 404 for non-existent component", async () => {
      const req = new Request("http://localhost:3000/api/products/unknown-quantum-chip-999");
      const res = await getProductById(req, { params: Promise.resolve({ id: "unknown-quantum-chip-999" }) });
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("not found");
    });
  });

  describe("3. Discount Coupons Engine (/api/coupons/validate)", () => {
    it("validates PARTSLY10 coupon and computes 10% discount above ₹499", async () => {
      const req = new Request("http://localhost:3000/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: "PARTSLY10", subtotal: 1000 }),
      });
      const res = await validateCoupon(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.coupon.code).toBe("PARTSLY10");
      expect(data.coupon.discountRupees).toBe(100);
    });

    it("rejects coupon if subtotal is below minimum order requirement", async () => {
      const req = new Request("http://localhost:3000/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: "PARTSLY10", subtotal: 200 }),
      });
      const res = await validateCoupon(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("minimum order value");
    });

    it("rejects fake or non-existent coupon code", async () => {
      const req = new Request("http://localhost:3000/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: "FAKE99", subtotal: 1000 }),
      });
      const res = await validateCoupon(req);
      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("invalid or expired");
    });
  });

  describe("4. Webhook Security & Signature Verification (/api/webhooks/razorpay)", () => {
    it("rejects webhook request without signature header (400 Bad Request)", async () => {
      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "payment.captured" }),
      });
      const res = await razorpayWebhook(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toContain("Missing signature");
    });

    it("rejects forged or tampered webhook signature (400 Bad Request)", async () => {
      const req = new Request("http://localhost:3000/api/webhooks/razorpay", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-razorpay-signature": "forged_malicious_hmac_signature_abc123",
        },
        body: JSON.stringify({ event: "payment.captured" }),
      });
      const res = await razorpayWebhook(req);
      expect(res.status).toBe(400);
      const data = await res.json();
      expect(data.message).toContain("Invalid webhook signature");
    });
  });

  describe("5. System Health Check (/api/health)", () => {
    it("returns operational status and service telemetry", async () => {
      const res = await getHealth();
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty("status");
      expect(data).toHaveProperty("services");
      expect(data.services.api).toBe("operational");
      expect(data.services.database.provider).toBe("Neon PostgreSQL");
    });
  });

  describe("6. Strict Zod Input Schemas", () => {
    it("validates genuine Indian mobile phone numbers", () => {
      const valid = SignupSchema.safeParse({
        name: "Karthik Dev",
        email: "karthik@partsly.in",
        phone: "9014808515",
        password: "SecurePassword123!",
      });
      expect(valid.success).toBe(true);

      const invalidPhone = SignupSchema.safeParse({
        name: "Test User",
        email: "user@test.com",
        phone: "12345", // Too short
        password: "Password123",
      });
      expect(invalidPhone.success).toBe(false);
    });

    it("enforces order item quantity boundaries (1 to 1000)", () => {
      const invalidQty = OrderCreateSchema.safeParse({
        customerName: "Buyer",
        email: "buyer@partsly.in",
        address: "Hyderabad, India",
        items: [{ id: "esp32", quantity: 0 }], // 0 not allowed
        paymentMethod: "UPI_MANUAL",
        utrNumber: "1234567890",
      });
      expect(invalidQty.success).toBe(false);
    });
  });

  describe("7. VIP Early Access Waitlist API (/api/waitlist)", () => {
    it("successfully registers valid customer email", async () => {
      const req = new Request("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: "hardware.founder@robotics.in" }),
      });
      const res = await waitlistPost(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.message).toContain("VIP list");
    });

    it("successfully registers valid Indian phone number", async () => {
      const req = new Request("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: "9876543210" }),
      });
      const res = await waitlistPost(req);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
    });

    it("rejects invalid contact inputs with 400", async () => {
      const req = new Request("http://localhost:3000/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contact: "not_an_email_or_phone" }),
      });
      const res = await waitlistPost(req);
      expect(res.status).toBe(400);
    });

    it("retrieves waitlist count via GET", async () => {
      const res = await waitlistGet();
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.count).toBeGreaterThanOrEqual(1);
    });
  });
});
