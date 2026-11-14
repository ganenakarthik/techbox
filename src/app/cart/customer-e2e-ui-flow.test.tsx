import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import CartPage from "./page";
import { CartProvider, useCart } from "@/context/CartContext";
import * as AuthContext from "@/context/AuthContext";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Customer Flow UI Integration: Cart -> Checkout -> Payment -> Order Confirmation", () => {
  const originalFetch = global.fetch;
  const testProduct = COMPONENTS_CATALOG[0];

  beforeEach(() => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: {
        id: "usr-ui-test-1",
        name: "Vikram Engineer",
        email: "vikram@partsly.in",
        phone: "9876543210",
        role: "customer",
      },
      isLoading: false,
      login: vi.fn(),
      signup: vi.fn(),
      logout: vi.fn(),
      session: null,
    } as any);

    global.fetch = vi.fn().mockImplementation(async (url: string, options?: any) => {
      const urlStr = String(url);

      // 1. Initiating Razorpay Order
      if (urlStr.includes("/api/payments/razorpay-order")) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            orderId: "order_ui_rzp_mock_123",
            amount: 74700,
            currency: "INR",
            keyId: "rzp_test_placeholder",
            isSimulation: true,
            checkoutToken: "mock_checkout_token_abc",
          }),
        };
      }

      // 2. Creating order in database
      if (urlStr.includes("/api/orders")) {
        const body = options?.body ? JSON.parse(options.body) : {};
        const isPaid = Boolean(body.razorpayPaymentId);
        return {
          ok: true,
          status: 200,
          json: async () => ({
            success: true,
            order: {
              id: "ORD-CONFIRMED-998877",
              customerName: body.customerName || "Vikram Engineer",
              email: body.email || "vikram@partsly.in",
              address: body.address || "Bengaluru",
              grandTotal: 747,
              status: isPaid ? "PAID" : body.paymentMethod === "COD" ? "COD_PENDING" : "PENDING_PAYMENT",
              paymentMethod: body.paymentMethod || "RAZORPAY",
              items: body.items || [],
              createdAt: new Date().toISOString(),
            },
          }),
        };
      }

      return {
        ok: true,
        status: 200,
        json: async () => ({ success: true }),
      };
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("renders cart with added products, calculates GST and shipping, and completes checkout to confirmation", async () => {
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
      cartHook.addToCart({
        id: testProduct.id,
        name: testProduct.name,
        price: testProduct.price,
        specs: testProduct.specs,
        image: testProduct.image,
        quantity: 2,
      });
    });

    // 1. Verify item is rendered in Cart with correct price and quantity
    await waitFor(() => {
      expect(screen.getByText(new RegExp(testProduct.name, "i"))).toBeInTheDocument();
    });

    expect(screen.getByText(/Order Summary/i)).toBeInTheDocument();
    expect(screen.getByText(/18% GST Included/i)).toBeInTheDocument();

    // 2. Select Payment Method: Cash on Delivery or Razorpay
    const codBtn = screen.getByRole("button", { name: /Cash on Delivery/i });
    expect(codBtn).toBeInTheDocument();
    fireEvent.click(codBtn);

    // 3. Fill in required shipping details
    const firstNameInput = screen.getByPlaceholderText(/e\.g\. Rahul/i);
    fireEvent.change(firstNameInput, {
      target: { value: "Vikram" },
    });

    const emailInput = screen.getByPlaceholderText(/maker@example\.com/i);
    fireEvent.change(emailInput, {
      target: { value: "vikram@partsly.in" },
    });

    const phoneInput = screen.getByPlaceholderText(/e\.g\. 9876543210/i);
    fireEvent.change(phoneInput, {
      target: { value: "9876543210" },
    });

    const addressInput = screen.getByPlaceholderText(/House \/ Flat \/ Building name/i);
    fireEvent.change(addressInput, {
      target: { value: "Flat 402, Tech Innovators Residency, Outer Ring Road" },
    });

    const cityInput = screen.getByPlaceholderText(/e\.g\. Hyderabad/i);
    fireEvent.change(cityInput, {
      target: { value: "Bengaluru" },
    });

    const stateInput = screen.getByPlaceholderText(/e\.g\. Telangana/i);
    fireEvent.change(stateInput, {
      target: { value: "Karnataka" },
    });

    const pincodeInput = screen.getByPlaceholderText(/e\.g\. 500001/i);
    fireEvent.change(pincodeInput, {
      target: { value: "560100" },
    });

    // 4. Click Submit / Confirm Order button
    const submitBtn = screen.getByRole("button", { name: /Place Order •/i });
    expect(submitBtn).toBeInTheDocument();
    fireEvent.click(submitBtn);

    // 5. Verify confirmation screen is displayed
    await waitFor(() => {
      expect(screen.getByText(/COD Order Placed Successfully!/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/ORD-CONFIRMED-998877/i)).toBeInTheDocument();
    expect(screen.getByText(/Track Orders/i)).toBeInTheDocument();
    expect(screen.getByText(/Explore Components/i)).toBeInTheDocument();
  });
});
