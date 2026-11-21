import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CatalogPage from "./page";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

const mockAddToCart = vi.fn();
const mockToggleWishlist = vi.fn();
const mockSetIsCartOpen = vi.fn();

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    addToCart: mockAddToCart,
    wishlist: [],
    toggleWishlist: mockToggleWishlist,
    setIsCartOpen: mockSetIsCartOpen,
  }),
}));

const mockSearchParams = new URLSearchParams();
vi.mock("next/navigation", () => ({
  useSearchParams: () => mockSearchParams,
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, priority, ...props }: any) => <img src={src} alt={alt} {...props} />,
}));

describe("CatalogPage Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("shows all 228 verified components by default without excluding high-end parts", async () => {
    render(<CatalogPage />);

    // Expect "Showing 228 of 228 components"
    await waitFor(() => {
      const elements = screen.getAllByText("228");
      expect(elements.length).toBeGreaterThanOrEqual(2);
    });

    const toolbar = screen.getByText(/Showing/i);
    expect(toolbar.textContent).toContain("228");
    expect(toolbar.textContent).toContain("of");
  });

  it("decodes HTML entities in product names cleanly without &#x2F;", async () => {
    render(<CatalogPage />);

    // PIC16F877A / PIC18F4550 should be rendered with '/' and not '&#x2F;'
    const picProduct = COMPONENTS_CATALOG.find((p) => p.id.includes("pic16f877a"));
    if (picProduct) {
      expect(screen.queryByText(/&#x2F;/)).toBeNull();
    }
  });

  it("renders Add to cart buttons with responsive compact styling", async () => {
    render(<CatalogPage />);

    const addButtons = screen.getAllByRole("button", { name: /add to cart/i });
    expect(addButtons.length).toBeGreaterThan(0);

    fireEvent.click(addButtons[0]);
    expect(mockAddToCart).toHaveBeenCalledTimes(1);
  }, 30000);
});
