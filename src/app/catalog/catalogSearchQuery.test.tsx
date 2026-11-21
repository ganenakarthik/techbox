import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import CatalogPage from "./page";

let mockSearchParams = new URLSearchParams("search=Raspberry+Pi");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
  }),
  useSearchParams: () => mockSearchParams,
}));

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    cart: [],
    wishlist: [],
    addToCart: vi.fn(),
    toggleWishlist: vi.fn(),
    setIsCartOpen: vi.fn(),
  }),
}));

describe("Catalog Search URL Parameter Parsing & Relevance", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    global.fetch = vi.fn().mockImplementation(() =>
      Promise.resolve({
        json: () => Promise.resolve({ success: true, products: [] }),
      })
    );
  });

  it("reads ?search=Raspberry+Pi and filters catalog to Raspberry Pi items with 0 Arduino items", () => {
    mockSearchParams = new URLSearchParams("search=Raspberry+Pi");
    render(<CatalogPage />);

    // Active search chip and cards should display Raspberry Pi
    const rpiElements = screen.getAllByText(/Raspberry Pi/i);
    expect(rpiElements.length).toBeGreaterThan(0);

    // Verify Arduino is NOT shown in filtered product cards
    expect(screen.queryByText("Arduino UNO R3")).not.toBeInTheDocument();
    expect(screen.queryByText("Arduino Mega 2560")).not.toBeInTheDocument();
  });

  it("reads ?q=Arduino and filters catalog to Arduino items with 0 Raspberry Pi items", () => {
    mockSearchParams = new URLSearchParams("q=Arduino");
    render(<CatalogPage />);

    // Verify Arduino is shown
    expect(screen.getByText("Arduino UNO R3")).toBeInTheDocument();

    // Verify Raspberry Pi 4 is NOT shown
    expect(screen.queryByText("Raspberry Pi 4 Model B (4GB RAM)")).not.toBeInTheDocument();
  });
});
