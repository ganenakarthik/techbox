import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import { BOMSourcingTool } from "./BOMSourcingTool";
import { CartProvider, useCart } from "@/context/CartContext";
import { POST as handleCreateRazorpayOrder } from "@/app/api/payments/razorpay-order/route";
import { POST as handleCreateOrder } from "@/app/api/orders/route";
import {
  inMemoryOrders,
  inMemoryOrderIntents,
  inMemoryUsers,
  getInMemoryProductStock,
  setInMemoryProductStock,
} from "@/lib/neon";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { clearRateLimitStore } from "@/lib/rateLimit";
import crypto from "crypto";

describe("BOM Sourcing - Add Entire BOM with Mixed Catalog & Custom Lines", () => {
  const originalFetch = global.fetch;
  const mockKeySecret = "mockKeySecretForMixedBOM12345";

  let cartAccessor: any;
  function CartSpy() {
    cartAccessor = useCart();
    return null;
  }

  beforeEach(() => {
    process.env.RAZORPAY_KEY_ID = "rzp_test_mixed_bom_123";
    process.env.RAZORPAY_KEY_SECRET = mockKeySecret;
    (process.env as any).NODE_ENV = "test";

    inMemoryOrders.length = 0;
    Object.keys(inMemoryOrderIntents).forEach((k) => delete inMemoryOrderIntents[k]);
    clearRateLimitStore();

    // Ensure catalog products have 20 units stock
    COMPONENTS_CATALOG.forEach((item) => {
      setInMemoryProductStock(item.id, 20);
    });

    // Mock global.fetch
    global.fetch = vi.fn().mockImplementation(async (url: string) => {
      const urlStr = String(url);
      if (urlStr.includes("/v1/orders")) {
        return new Response(
          JSON.stringify({
            id: `order_bom_${Date.now()}`,
            entity: "order",
            amount: 50000,
            currency: "INR",
            status: "created",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (urlStr.includes("/v1/payments/")) {
        const paymentId = urlStr.split("/payments/")[1]?.split("?")[0] || "pay_bom_mock";
        const allIntents = Object.values(inMemoryOrderIntents);
        const latestIntent = allIntents[allIntents.length - 1];
        return new Response(
          JSON.stringify({
            id: paymentId,
            entity: "payment",
            amount: latestIntent ? latestIntent.grandTotalPaise : 50000,
            currency: "INR",
            status: "captured",
            order_id: latestIntent ? latestIntent.gatewayOrderId : "order_bom_mock",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      return new Response(JSON.stringify({ success: true }), { status: 200 });
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("adds ONLY verified in-stock items to cart, routes custom lines to RFQ desk, and successfully checks out", async () => {
    render(
      <CartProvider>
        <CartSpy />
        <BOMSourcingTool />
      </CartProvider>
    );

    // 1. Upload a mixed CSV BOM:
    // - Line 1: ESP32 (Verified Catalog, in stock)
    // - Line 2: BME280 (Verified Catalog, in stock)
    // - Line 3: Custom CNC Milled Carbon Fiber Chassis 4mm (Unverified Custom Fabrication line)
    // - Line 4: Custom Stencil Solder Frame 0.12mm (Unverified Mechanical line)
    const mixedBOMCsv = `Item,Component,Description,Quantity,Unit Cost (INR)
1,ESP32,Dual-core 30-pin microcontroller with WiFi and BLE,3,380
2,BME280,Digital Barometric Pressure and Temperature Sensor,2,224
3,Custom CNC Milled Carbon Fiber Chassis 4mm,Bespoke aerospace composite frame,1,2800
4,Custom Stencil Solder Frame 0.12mm,Laser-cut stainless steel foil,1,650`;

    const file = new File([mixedBOMCsv], "mixed_prototype_bom.csv", { type: "text/csv" });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeDefined();

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(/Successfully parsed "mixed_prototype_bom.csv"/i)).toBeInTheDocument();
      expect(screen.getByText("Custom CNC Milled Carbon Fiber Chassis 4mm")).toBeInTheDocument();
      expect(screen.getByText("Custom Stencil Solder Frame 0.12mm")).toBeInTheDocument();
    });

    // 2. Click "Add Entire BOM to Cart" button
    const addEntireBomBtn = screen.getByRole("button", { name: /Add Entire BOM to Cart/i });
    expect(addEntireBomBtn).toBeInTheDocument();
    fireEvent.click(addEntireBomBtn);

    // 3. Verify Routing Notice appears:
    // In-stock lines added to cart; 2 custom lines routed to RFQ desk
    await waitFor(() => {
      const notice = screen.getByTestId("bom-routing-notice");
      expect(notice).toBeInTheDocument();
      expect(notice.textContent).toContain("verified in-stock items");
      expect(notice.textContent).toContain("custom/unverified lines routed to the RFQ desk below");
    });

    // 4. Inspect Cart state:
    // Only verified in-stock items (ESP32 and BME280) should be in the cart
    const cartItems = cartAccessor.cart;
    expect(cartItems.length).toBe(2);

    const esp32InCart = cartItems.find((it: any) => it.name.toLowerCase().includes("esp32"));
    expect(esp32InCart).toBeDefined();
    expect(esp32InCart.quantity).toBe(3);

    const bme280InCart = cartItems.find((it: any) => it.name.toLowerCase().includes("bme280"));
    expect(bme280InCart).toBeDefined();
    expect(bme280InCart.quantity).toBe(2);

    // Custom items must NOT be present in cart
    const chassisInCart = cartItems.find((it: any) => it.name.toLowerCase().includes("chassis"));
    expect(chassisInCart).toBeUndefined();

    const stencilInCart = cartItems.find((it: any) => it.name.toLowerCase().includes("stencil"));
    expect(stencilInCart).toBeUndefined();

    // 5. Test Server-Side Checkout of this filtered BOM Cart:
    // Step 5A: Initiate Razorpay Gateway Order for this verified cart
    const rzpOrderReq = new Request("http://localhost:3000/api/payments/razorpay-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cartItems }),
    });

    const rzpOrderRes = await handleCreateRazorpayOrder(rzpOrderReq);
    expect(rzpOrderRes.status).toBe(200);
    const rzpOrderJson = await rzpOrderRes.json();
    expect(rzpOrderJson.success).toBe(true);

    const gatewayOrderId = rzpOrderJson.orderId;
    const checkoutToken = rzpOrderJson.checkoutToken;
    const pricing = rzpOrderJson.pricing;

    // Step 5B: Confirm payment with valid HMAC signature
    const paymentId = `pay_bom_test_${Date.now()}`;
    const sig = crypto
      .createHmac("sha256", mockKeySecret)
      .update(`${gatewayOrderId}|${paymentId}`)
      .digest("hex");

    const orderReq = new Request("http://localhost:3000/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerName: "BOM Sourcing Engineer",
        email: "bom.engineer@partsly.in",
        phone: "9876543210",
        address: "Robotics R&D Lab, Hyderabad",
        items: cartItems.map((it: any) => ({
          id: it.id,
          name: it.name,
          quantity: it.quantity,
          price: it.price,
        })),
        razorpayOrderId: gatewayOrderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: sig,
        checkoutToken,
      }),
    });

    const orderRes = await handleCreateOrder(orderReq);
    expect(orderRes.status).toBe(200);
    const orderJson = await orderRes.json();
    expect(orderJson.success).toBe(true);
    expect(orderJson.order.status).toBe("PAID");
    expect(orderJson.order.items.length).toBe(2);

    // Verify stock deduction occurred for the verified items (20 - 3 = 17 for ESP32)
    expect(getInMemoryProductStock(esp32InCart.id)).toBe(17);
    expect(getInMemoryProductStock(bme280InCart.id)).toBe(18);
  });
});
