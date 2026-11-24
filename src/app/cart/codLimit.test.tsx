import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import CartPage from "./page";
import { CartProvider, useCart } from "@/context/CartContext";
import * as AuthContext from "@/context/AuthContext";

describe("Cash on Delivery (COD) Upfront Limit & Safety Verification", () => {
  beforeEach(() => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: null,
      isLoading: false,
      login: vi.fn(),
      signup: vi.fn(),
      logout: vi.fn(),
      session: null,
    } as any);

    global.fetch = vi.fn().mockImplementation(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ success: true }),
    }));
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("enables COD when grand total is within the ₹1,500 threshold", async () => {
    let cartHook: any;
    function CartInspector() {
      cartHook = useCart();
      return null;
    }

    render(
      <CartProvider>
        <CartInspector />
        <CartPage />
      </CartProvider>
    );

    act(() => {
      cartHook.clearCart();
      // Single item of ₹250 (< ₹1,500)
      cartHook.addToCart({
        id: "prt-test-sub1500",
        name: "ESP8266 NodeMCU V3",
        price: 250,
        specs: "Wi-Fi Dev Board",
        image: "/products/esp8266.jpg",
        quantity: 1,
      });
    });

    await waitFor(() => {
      const codButtons = screen.getAllByRole("button", { name: /Cash on Delivery/i });
      expect(codButtons.length).toBeGreaterThan(0);
    });

    const codButton = screen.getByRole("button", { name: /Cash on Delivery/i });
    expect(codButton).not.toBeDisabled();
    expect(screen.getByText(/Up to ₹1,500/i)).toBeInTheDocument();

    // Clicking COD selects it
    fireEvent.click(codButton);
    expect(screen.getByText(/Standard Doorstep Cash on Delivery/i)).toBeInTheDocument();
  });

  it("disables COD upfront and displays warning badge when grand total exceeds ₹1,500", async () => {
    let cartHook: any;
    function CartInspector() {
      cartHook = useCart();
      return null;
    }

    render(
      <CartProvider>
        <CartInspector />
        <CartPage />
      </CartProvider>
    );

    act(() => {
      cartHook.clearCart();
      // Items totaling ₹2,500 (> ₹1,500)
      cartHook.addToCart({
        id: "prt-test-highvalue",
        name: "Arduino GIGA R1 WiFi",
        price: 2500,
        specs: "Dual Core Cortex-M7/M4",
        image: "/products/giga.jpg",
        quantity: 1,
      });
    });

    await waitFor(() => {
      const codButtons = screen.getAllByRole("button", { name: /Cash on Delivery/i });
      expect(codButtons.length).toBeGreaterThan(0);
    });

    const codButton = screen.getByRole("button", { name: /Cash on Delivery/i });
    expect(codButton).toBeDisabled();
    expect(screen.getByText(/Unavailable \(> ₹1,500\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Cash on Delivery is limited to orders up to ₹1,500/i)).toBeInTheDocument();
  });
});
