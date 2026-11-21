import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as getOrders } from "./route";
import { GET as getInvoice } from "./[id]/invoice/route";
import { POST as cancelOrder } from "./[id]/cancel/route";
import * as neon from "@/lib/neon";
import { clearRateLimitStore } from "@/lib/rateLimit";
import { generateGuestTrackingToken } from "@/lib/guestPrivacy";

describe("Guest Order Tracking, Invoicing and Cancellation", () => {
  const mockOrder = {
    id: "ORD-99881",
    customerName: "Guest Engineer",
    email: "guest@engineering.org",
    phone: "9876543210",
    address: "Campus Lab 4, IIT Hyderabad, 502285",
    items: [{ id: "esp32-devkit-v1", name: "ESP32-WROOM-32D", price: 399, quantity: 2 }],
    subtotal: 798,
    gstAmount: 143.64,
    shippingFee: 0,
    grandTotal: 941.64,
    paymentMethod: "RAZORPAY",
    status: "PAID" as const,
    trackingNumber: "DEL-849182390",
    courierPartner: "Delhivery Express",
    createdAt: new Date().toISOString(),
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    clearRateLimitStore();
  });

  describe("GET /api/orders (Guest Lookup)", () => {
    it("returns order when Order ID and matching billing email are provided", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);

      const req = new Request("http://localhost/api/orders?orderId=ORD-99881&email=guest@engineering.org");
      const res = await getOrders(req);

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.order.id).toBe("ORD-99881");
      expect(data.order.email).toBe("g••••••@engineering.org");
      expect(data.isGuestMasked).toBe(true);
    });

    it("returns 404 if email does not match order record", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);

      const req = new Request("http://localhost/api/orders?orderId=ORD-99881&email=wrong@email.com");
      const res = await getOrders(req);

      expect(res.status).toBe(404);
      const data = await res.json();
      expect(data.success).toBe(false);
      expect(data.message).toContain("No order found");
    });

    it("returns 404 if orderId does not exist", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(null);

      const req = new Request("http://localhost/api/orders?orderId=ORD-INVALID&email=guest@engineering.org");
      const res = await getOrders(req);

      expect(res.status).toBe(404);
    });
  });

  describe("GET /api/orders/[id]/invoice (Guest Invoice Download)", () => {
    it("allows downloading printable invoice with valid matching guest email", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);

      const token = generateGuestTrackingToken("ORD-99881", "guest@engineering.org");
      const req = new Request(`http://localhost/api/orders/ORD-99881/invoice?email=guest@engineering.org&token=${token}&format=json`);
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-99881" }) });

      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.invoice.invoiceNo).toBe("INV-2026-99881");
    });

    it("blocks invoice download when guest email mismatches", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);

      const req = new Request("http://localhost/api/orders/ORD-99881/invoice?email=attacker@malicious.com");
      const res = await getInvoice(req, { params: Promise.resolve({ id: "ORD-99881" }) });

      expect([401, 403]).toContain(res.status);
    });
  });

  describe("POST /api/orders/[id]/cancel (Guest Order Cancellation)", () => {
    it("allows cancelling pending order if matching email is supplied in body", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);
      vi.spyOn(neon, "cancelOrderInDB").mockResolvedValue(true);

      const req = new Request("http://localhost/api/orders/ORD-99881/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "guest@engineering.org", token: generateGuestTrackingToken("ORD-99881", "guest@engineering.org"), reason: "Ordered incorrect part" }),
      });

      const res = await cancelOrder(req, { params: Promise.resolve({ id: "ORD-99881" }) });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.success).toBe(true);
      expect(data.status).toBe("CANCELLED");
    });

    it("rejects guest cancellation if email is incorrect", async () => {
      vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(mockOrder as any);

      const req = new Request("http://localhost/api/orders/ORD-99881/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: "random@stranger.com" }),
      });

      const res = await cancelOrder(req, { params: Promise.resolve({ id: "ORD-99881" }) });
      expect([401, 403]).toContain(res.status);
    });
  });
});
