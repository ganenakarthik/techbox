import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { POST, GET } from "./expire-unpaid/route";
import {
  expireUnpaidOrdersInDB,
  inMemoryOrders,
  inMemoryProducts,
  inMemoryInventoryLedger,
} from "@/lib/neon";

describe("Task 4: Unpaid Order Expiry Automation", () => {
  const originalCronSecret = process.env.CRON_SECRET;

  beforeEach(() => {
    process.env.CRON_SECRET = "super-secret-cron-token-123456";
  });

  afterEach(() => {
    process.env.CRON_SECRET = originalCronSecret;
  });

  it("fails closed with 503 if CRON_SECRET is unconfigured or too short", async () => {
    delete process.env.CRON_SECRET;
    const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
      method: "POST",
      headers: { authorization: "Bearer invalid" },
    });
    const res = await POST(req);
    expect(res.status).toBe(503);
    const body = await res.json();
    expect(body.error).toContain("Endpoint disabled");
  });

  it("returns 401 when authorization header is missing or invalid", async () => {
    const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
      method: "POST",
      headers: { authorization: "Bearer wrong-token" },
    });
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("supports GET method for Vercel Cron with valid timing-safe token", async () => {
    const req = new Request("http://localhost:3000/api/orders/expire-unpaid", {
      method: "GET",
      headers: { authorization: "Bearer super-secret-cron-token-123456" },
    });
    const res = await GET(req);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.success).toBe(true);
  });

  it("never expires paid or captured orders even if older than 15 minutes", async () => {
    const oldDate = new Date(Date.now() - 30 * 60 * 1000).toISOString();
    const paidOrder = {
      id: "ord_paid_safe_01",
      orderNumber: "ORD-SAFE-01",
      customerEmail: "safe@partsly.in",
      customerName: "Safe Customer",
      customerPhone: "9876543210",
      shippingAddress: { fullName: "Safe", addressLine1: "Road 1", city: "Hyd", state: "TS", pincode: "500081" },
      items: [{ productId: "prod_safe_1", name: "IC", quantity: 2, unitPricePaise: 5000, totalPricePaise: 10000 }],
      subtotalPaise: 10000,
      taxPaise: 1800,
      shippingPaise: 0,
      discountPaise: 0,
      grandTotalPaise: 11800,
      currency: "INR",
      paymentMethod: "RAZORPAY",
      paymentStatus: "CAPTURED",
      status: "PAID",
      inventoryStatus: "COMMITTED",
      createdAt: oldDate,
      updatedAt: oldDate,
    };
    inMemoryOrders.push(paidOrder as any);

    const result = await expireUnpaidOrdersInDB(15, 50);
    expect(result.expiredOrderIds).not.toContain("ord_paid_safe_01");

    const found = inMemoryOrders.find((o) => o.id === "ord_paid_safe_01");
    expect(found?.status).toBe("PAID");
    expect(found?.paymentStatus).toBe("CAPTURED");
  });

  it("cancels abandoned unpaid order and restores inventory stock", async () => {
    const oldDate = new Date(Date.now() - 25 * 60 * 1000).toISOString();
    const testProdId = `prod_test_restock_${Date.now()}`;
    const { inMemoryProductStock } = await import("@/lib/neon");
    inMemoryProductStock.set(testProdId, 10);

    const abandonedOrder = {
      id: `ord_abandoned_${Date.now()}`,
      orderNumber: `ORD-AB-${Date.now()}`,
      customerEmail: "buyer@partsly.in",
      customerName: "Buyer",
      customerPhone: "9876543210",
      shippingAddress: { fullName: "Buyer", addressLine1: "Road 1", city: "Hyd", state: "TS", pincode: "500081" },
      items: [{ productId: testProdId, name: "ESP32", quantity: 3, unitPricePaise: 45000, totalPricePaise: 135000 }],
      subtotalPaise: 135000,
      taxPaise: 24300,
      shippingPaise: 0,
      discountPaise: 0,
      grandTotalPaise: 159300,
      currency: "INR",
      paymentMethod: "RAZORPAY",
      paymentStatus: "PENDING",
      status: "PENDING_PAYMENT",
      inventoryStatus: "ALLOCATED",
      createdAt: oldDate,
      updatedAt: oldDate,
    };
    inMemoryOrders.push(abandonedOrder as any);

    const result = await expireUnpaidOrdersInDB(15, 50);
    expect(result.expiredOrderIds).toContain(abandonedOrder.id);

    expect(inMemoryProductStock.get(testProdId)).toBe(13); // Restored by 3

    const ord = inMemoryOrders.find((o) => o.id === abandonedOrder.id);
    expect(ord?.status).toBe("CANCELLED");
    expect(ord?.inventoryStatus).toBe("RELEASED");

    // Idempotent re-run
    const reRun = await expireUnpaidOrdersInDB(15, 50);
    expect(reRun.expiredOrderIds).not.toContain(abandonedOrder.id);
  });
});
