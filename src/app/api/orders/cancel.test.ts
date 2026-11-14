import { describe, it, expect, beforeEach } from "vitest";
import { POST as cancelOrder } from "./[id]/cancel/route";
import { createOrderInDB, inMemoryOrders, inMemoryUsers } from "@/lib/neon";
import { createSessionToken } from "@/lib/auth";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Customer Order Cancellation API (/api/orders/[id]/cancel)", () => {
  const customerEmail = "customer@techbox.com";
  const otherUserEmail = "other@techbox.com";

  beforeEach(() => {
    inMemoryOrders.length = 0;
    clearRateLimitStore();
    // Ensure test user exists in inMemoryUsers
    if (!inMemoryUsers.find((u) => u.email === otherUserEmail)) {
      inMemoryUsers.push({
        id: "USR-0003",
        name: "Other User",
        email: otherUserEmail,
        role: "customer",
        passwordHash: "hash123",
        createdAt: new Date().toISOString(),
      });
    }
  });

  it("rejects unauthenticated requests with 401", async () => {
    const req = new Request("http://localhost:3000/api/orders/ORD-99999/cancel", {
      method: "POST",
    });
    const res = await cancelOrder(req, { params: Promise.resolve({ id: "ORD-99999" }) });
    expect(res.status).toBe(401);
  });

  it("blocks IDOR attempt when user A tries to cancel user B's order", async () => {
    // Create an order owned by customerEmail
    const order = await createOrderInDB({
      customerName: "Customer User",
      email: customerEmail,
      address: "123 Safe St, Bangalore",
      items: [{ id: "esp32", name: "ESP32", price: 349, quantity: 1 }],
      subtotal: 349,
      gstAmount: 63,
      shippingFee: 49,
      grandTotal: 461,
      utrNumber: "UTR1234567890",
    });

    // Other user logs in
    const attackerToken = await createSessionToken({
      id: "USR-0003",
      email: otherUserEmail,
      role: "customer",
    });

    const req = new Request(`http://localhost:3000/api/orders/${order.id}/cancel`, {
      method: "POST",
      headers: {
        Cookie: `partsly_session=${attackerToken}`,
      },
    });

    const res = await cancelOrder(req, { params: Promise.resolve({ id: order.id }) });
    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.message).toContain("Unauthorized");
  });

  it("allows order owner to successfully cancel their pending order", async () => {
    const order = await createOrderInDB({
      customerName: "Sample Customer",
      email: customerEmail,
      address: "Hostel 4, IIT Bombay",
      items: [{ id: "uno", name: "Arduino Uno", price: 550, quantity: 1 }],
      subtotal: 550,
      gstAmount: 99,
      shippingFee: 49,
      grandTotal: 698,
      utrNumber: "UTR9876543210",
    });

    const userToken = await createSessionToken({
      id: "USR-0002",
      email: customerEmail,
      role: "customer",
    });

    const req = new Request(`http://localhost:3000/api/orders/${order.id}/cancel`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Cookie: `partsly_session=${userToken}`,
      },
      body: JSON.stringify({ reason: "Ordered wrong board variant" }),
    });

    const res = await cancelOrder(req, { params: Promise.resolve({ id: order.id }) });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.status).toBe("CANCELLED");
  });

  it("prevents cancelling an order that is already DISPATCHED", async () => {
    const order = await createOrderInDB({
      customerName: "Sample Customer",
      email: customerEmail,
      address: "Indiranagar, Bangalore",
      items: [{ id: "sensor", name: "BME280", price: 299, quantity: 2 }],
      subtotal: 598,
      gstAmount: 108,
      shippingFee: 49,
      grandTotal: 755,
      utrNumber: "UTR5555555555",
    });

    // Mark order as DISPATCHED
    order.status = "DISPATCHED";

    const userToken = await createSessionToken({
      id: "USR-0002",
      email: customerEmail,
      role: "customer",
    });

    const req = new Request(`http://localhost:3000/api/orders/${order.id}/cancel`, {
      method: "POST",
      headers: {
        Cookie: `partsly_session=${userToken}`,
      },
    });

    const res = await cancelOrder(req, { params: Promise.resolve({ id: order.id }) });
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.message).toContain("dispatched");
  });
});
