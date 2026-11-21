import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { AddToCartToast } from "./AddToCartToast";

describe("AddToCartToast Component", () => {
  const mockOnClose = vi.fn();
  const mockOnOpenCart = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("does not render when isOpen is false", () => {
    const { container } = render(
      <AddToCartToast
        isOpen={false}
        product={{ name: "ESP32 DevKit V1", price: 299, image: "/test.jpg" }}
        onClose={mockOnClose}
        onOpenCart={mockOnOpenCart}
      />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders product name, price, thumbnail, and professional CTA when isOpen is true", () => {
    render(
      <AddToCartToast
        isOpen={true}
        product={{
          id: "esp32-1",
          name: "ESP32 DevKit V1 / WROOM-32D",
          price: 299,
          image: "/products/items/esp32.jpg",
        }}
        onClose={mockOnClose}
        onOpenCart={mockOnOpenCart}
      />
    );

    expect(screen.getByText(/ESP32 DevKit V1 \/ WROOM-32D/i)).toBeTruthy();
    expect(screen.getByText("₹299")).toBeTruthy();
    expect(screen.getByText(/Ready for instant Hyderabad dispatch/i)).toBeTruthy();
    expect(screen.getByText(/Added to Cart/i)).toBeTruthy();

    const viewCartBtn = screen.getByTestId("toast-open-cart-btn");
    expect(viewCartBtn).toBeTruthy();
    // Verify it is a styled button with icon, NOT an unstyled underlined link
    expect(viewCartBtn.className).toContain("bg-gradient-to-r");
    expect(viewCartBtn.className).not.toContain("underline");

    fireEvent.click(viewCartBtn);
    expect(mockOnOpenCart).toHaveBeenCalledTimes(1);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when the close 'X' button is clicked", () => {
    render(
      <AddToCartToast
        isOpen={true}
        product={{ name: "Arduino Uno R3", price: 799 }}
        onClose={mockOnClose}
        onOpenCart={mockOnOpenCart}
      />
    );

    const dismissBtn = screen.getByTestId("toast-dismiss-btn");
    fireEvent.click(dismissBtn);
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it("has mobile-safe dock clearance and desktop floating coordinates", () => {
    const { container } = render(
      <AddToCartToast
        isOpen={true}
        product={{ name: "BME280 Sensor", price: 180 }}
        onClose={mockOnClose}
        onOpenCart={mockOnOpenCart}
      />
    );

    const toastElement = container.querySelector("[data-testid='add-to-cart-toast']");
    expect(toastElement).toBeTruthy();
    expect(toastElement?.className).toContain("bottom-[calc(var(--mobile-dock-total-height)+0.75rem)]");
    expect(toastElement?.className).toContain("sm:bottom-6");
    expect(toastElement?.className).toContain("sm:right-6");
  });
});
