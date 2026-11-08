import { describe, it, expect } from "vitest";
import { POST as createRazorpayOrder } from "./razorpay-order/route";

describe("Server-Side Razorpay Order Creation Engine (/api/payments/razorpay-order)", () => {
  it("rejects payment creation for empty cart with 400", async () => {
    const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [] }),
    });

    const res = await createRazorpayOrder(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });

  it("authoritatively computes integer paise price and protects against price tampering", async () => {
    // Malicious client claims ESP32 (which costs ₹349) is ₹1
    const req = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: [
          {
            id: "prt-007-esp32-devkit-v1-wroom-32",
            name: "ESP32 DevKit V1",
            price: 1, // TAMPERED ATTEMPT
            quantity: 1,
          },
        ],
      }),
    });

    const res = await createRazorpayOrder(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.orderId).toBeDefined();

    // The server must reject ₹1 and authoritatively use genuine catalog price ₹434
    expect(data.pricing.subtotalRupees).toBe(434);
    // Subtotal = 43400 paise (GST-inclusive), Shipping = ₹49 (4900 paise)
    // Grand total = 43400 + 4900 = 48300 paise (no double GST charging)
    expect(data.amount).toBe(48300);
    expect(data.currency).toBe("INR");
  });
});
