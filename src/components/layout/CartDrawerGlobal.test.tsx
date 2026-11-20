import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CartDrawerGlobal } from "./CartDrawerGlobal";

const pushMock = vi.fn();
const removeFromCartMock = vi.fn();
const updateQuantityMock = vi.fn();
const setIsCartOpenMock = vi.fn();
const clearCartMock = vi.fn();
const applyPromoCodeMock = vi.fn();

let mockCart: any[] = [];
let mockIsCartOpen = true;

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: pushMock,
  }),
}));

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    cart: mockCart,
    removeFromCart: removeFromCartMock,
    updateQuantity: updateQuantityMock,
    isCartOpen: mockIsCartOpen,
    setIsCartOpen: setIsCartOpenMock,
    subtotal: 799,
    gstAmount: 121.88,
    shippingFee: 49,
    grandTotal: 848,
    applyPromoCode: applyPromoCodeMock,
    promoCode: "",
    discountAmount: 0,
    clearCart: clearCartMock,
  }),
}));

describe("CartDrawerGlobal Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsCartOpen = true;
    mockCart = [
      {
        id: "prt-014-pic16f877a-pic18f4550",
        name: "PIC16F877A &#x2F; PIC18F4550",
        price: 400,
        specs: "PIC MCU families",
        image: "/products/items/prt-014.jpg",
        quantity: 1,
      },
      {
        id: "prt-007-esp32",
        name: "ESP32 Dev Board",
        price: 399,
        specs: "Dual-Core 240MHz",
        image: "/products/esp32.jpg",
        quantity: 1,
      },
    ];
  });

  it("decodes HTML entities so product title renders cleanly without &#x2F;", () => {
    render(<CartDrawerGlobal />);

    // Should decode &#x2F; to /
    expect(screen.getByText("PIC16F877A / PIC18F4550")).toBeDefined();
    expect(screen.queryByText(/&#x2F;/)).toBeNull();
  });

  it("renders compact sticky bottom bar with grand total and breakdown toggle", () => {
    render(<CartDrawerGlobal />);

    expect(screen.getByText("₹848")).toBeDefined();
    expect(screen.getByText("View Breakdown & GST")).toBeDefined();
    expect(screen.getByRole("button", { name: /proceed to checkout/i })).toBeDefined();
  });

  it("toggles expandable price breakdown to show transparent GST inclusion and shipping", () => {
    render(<CartDrawerGlobal />);

    // Initially collapsed
    expect(screen.queryByText(/Items Subtotal/i)).toBeNull();

    // Tap toggle button
    const toggleBtn = screen.getByText("View Breakdown & GST");
    fireEvent.click(toggleBtn);

    // Now expanded
    expect(screen.getByText("Hide Breakdown")).toBeDefined();
    expect(screen.getByText(/Items Subtotal \(2 items\)/i)).toBeDefined();
    expect(screen.getByText("Included in prices")).toBeDefined();
    expect(screen.getByText("Hyderabad Express Delivery")).toBeDefined();
  });

  it("updates item quantity with increase and decrease buttons", () => {
    render(<CartDrawerGlobal />);

    const decBtns = screen.getAllByRole("button", { name: "Decrease quantity" });
    const incBtns = screen.getAllByRole("button", { name: "Increase quantity" });

    // Decrease is disabled when qty = 1
    expect(decBtns[0].hasAttribute("disabled")).toBe(true);

    // Increase calls updateQuantity with delta +1
    fireEvent.click(incBtns[0]);
    expect(updateQuantityMock).toHaveBeenCalledWith("prt-014-pic16f877a-pic18f4550", 1);
  });

  it("proceeds to checkout and closes cart drawer when clicked", () => {
    render(<CartDrawerGlobal />);

    const checkoutBtn = screen.getByRole("button", { name: /proceed to checkout/i });
    fireEvent.click(checkoutBtn);

    expect(setIsCartOpenMock).toHaveBeenCalledWith(false);
    expect(pushMock).toHaveBeenCalledWith("/cart");
  });
});
