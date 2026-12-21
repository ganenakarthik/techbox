import React from "react";
import { describe, it, expect } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { CartProvider, useCart } from "./CartContext";

describe("CartContext State & Financial Ledger", () => {
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <CartProvider>{children}</CartProvider>
  );

  it("should initialize with clean empty state for new visitors", () => {
    const { result } = renderHook(() => useCart(), { wrapper });
    expect(result.current.cart.length).toBe(0);
    expect(result.current.subtotal).toBe(0);
    expect(result.current.grandTotal).toBe(0);
  });

  it("should add a new product to cart and update quantities", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
    });

    expect(result.current.cart.length).toBe(0);
    expect(result.current.subtotal).toBe(0);

    act(() => {
      result.current.addToCart({
        id: "test-ic",
        name: "Test Integrated Circuit",
        price: 500,
        specs: "SMD Package",
        image: "/test.jpg",
        quantity: 2,
      });
    });

    expect(result.current.cart.length).toBe(1);
    expect(result.current.cart[0].quantity).toBe(2);
    expect(result.current.subtotal).toBe(1000);
  });

  it("should calculate 18% GST and apply free shipping over ₹999", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "expensive-part",
        name: "High Power Stepper",
        price: 1500,
        specs: "NEMA 23",
        image: "/stepper.jpg",
        quantity: 1,
      });
    });

    // Subtotal = 1500 (GST inclusive)
    // Discount = 0
    // Shipping = 0 (because subtotal > 999)
    // Grand Total = 1500 + 0 = 1500 (No double-charging GST on inclusive MRP)
    expect(result.current.subtotal).toBe(1500);
    expect(result.current.gstAmount).toBe(228.81);
    expect(result.current.shippingFee).toBe(0);
    expect(result.current.grandTotal).toBe(1500);
  });

  it("should apply ₹49 shipping fee if order is under ₹999", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "cheap-sensor",
        name: "DHT11",
        price: 100,
        specs: "Temp Sensor",
        image: "/dht.jpg",
        quantity: 1,
      });
    });

    // Subtotal = 100 (GST inclusive)
    // Shipping = 49
    // Grand Total = 100 + 49 = 149
    expect(result.current.subtotal).toBe(100);
    expect(result.current.shippingFee).toBe(49);
    expect(result.current.grandTotal).toBe(149);
  });

  it("should apply 10% coupon PARTSLY10 correctly", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "board-part",
        name: "ESP32",
        price: 1000,
        specs: "MCU",
        image: "/esp32.jpg",
        quantity: 1,
      });
    });

    let applied = false;
    act(() => {
      applied = result.current.applyCoupon("PARTSLY10");
    });

    expect(applied).toBe(true);
    expect(result.current.couponCode).toBe("PARTSLY10");
    expect(result.current.discountPercentage).toBe(10);
    expect(result.current.discountAmount).toBe(100);
    // Net items = 900
    // Shipping: since net items < 999, shipping = 49
    // Grand Total = 900 + 49 = 949 (No double GST charge)
    expect(result.current.grandTotal).toBe(949);
  });

  it("should cap PARTSLY10 discount at ₹500 on an ₹8,345 cart", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "high-value-kit",
        name: "Robotics Workstation Kit",
        price: 8345,
        specs: "Kit",
        image: "/kit.jpg",
        quantity: 1,
      });
    });

    act(() => {
      result.current.applyCoupon("PARTSLY10");
    });

    expect(result.current.subtotal).toBe(8345);
    expect(result.current.discountAmount).toBe(500);
    expect(result.current.grandTotal).toBe(7845);
  });

  it("should apply VIP200 voucher and deduct flat ₹200", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "board-esp32",
        name: "ESP32",
        price: 600,
        specs: "Wi-Fi + BT",
        image: "/esp32.png",
      });
    });

    let applied = false;
    act(() => {
      applied = result.current.applyCoupon("VIP200");
    });

    expect(applied).toBe(true);
    expect(result.current.couponCode).toBe("VIP200");
    expect(result.current.discountAmount).toBe(200);
    // Net items = 400 + 49 shipping = 449
    expect(result.current.grandTotal).toBe(449);
  });

  it("should reject invalid coupons", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    let applied = true;
    act(() => {
      applied = result.current.applyCoupon("FAKECODE99");
    });

    expect(applied).toBe(false);
  });

  it("should increment and decrement cart quantity cleanly by 1 without jumping", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "stepper-test",
        name: "ESP32 DevKit",
        price: 349,
        specs: "WiFi + Bluetooth",
        image: "/esp32.jpg",
        quantity: 1,
      });
    });

    expect(result.current.cart[0].quantity).toBe(1);

    // Increment 1 -> 2
    act(() => {
      result.current.updateQuantity("stepper-test", 1);
    });
    expect(result.current.cart[0].quantity).toBe(2);

    // Increment 2 -> 3
    act(() => {
      result.current.updateQuantity("stepper-test", 1);
    });
    expect(result.current.cart[0].quantity).toBe(3);

    // Decrement 3 -> 2
    act(() => {
      result.current.updateQuantity("stepper-test", -1);
    });
    expect(result.current.cart[0].quantity).toBe(2);

    // Decrement 2 -> 1
    act(() => {
      result.current.updateQuantity("stepper-test", -1);
    });
    expect(result.current.cart[0].quantity).toBe(1);

    // Decrement at 1 should stay at 1 (not go to 0 or negative)
    act(() => {
      result.current.updateQuantity("stepper-test", -1);
    });
    expect(result.current.cart[0].quantity).toBe(1);
  });

  it("should respect setQuantity and ceiling bounds of 99", () => {
    const { result } = renderHook(() => useCart(), { wrapper });

    act(() => {
      result.current.clearCart();
      result.current.addToCart({
        id: "ceiling-test",
        name: "Capacitor 100uF",
        price: 5,
        specs: "Electrolytic",
        image: "/cap.jpg",
        quantity: 1,
      });
    });

    act(() => {
      result.current.setQuantity("ceiling-test", 50);
    });
    expect(result.current.cart[0].quantity).toBe(50);

    // Setting beyond 99 caps at 99
    act(() => {
      result.current.setQuantity("ceiling-test", 150);
    });
    expect(result.current.cart[0].quantity).toBe(99);
  });
});
