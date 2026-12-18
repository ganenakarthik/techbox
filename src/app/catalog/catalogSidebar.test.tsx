import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import CatalogPage from "./page";

vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("next/image", () => ({
  default: ({ src, alt, priority, ...props }: any) => (
    <img src={src} alt={alt} {...props} />
  ),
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

describe("Catalog Sidebar Faceted Filters", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    vi.clearAllMocks();
    fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        totalCount: 10,
        page: 1,
        totalPages: 1,
        products: [],
      }),
    });
    global.fetch = fetchMock as any;
  });

  it("renders clean Amazon-style faceted filter sections and real catalog brands with See more toggle", async () => {
    render(<CatalogPage />);

    const sidebar = screen.getByTestId("catalog-filter-sidebar");
    expect(sidebar.className).toContain("overflow-y-auto");
    expect(sidebar.className).toContain("top-36");
    expect(sidebar.className).toContain("max-h-[calc(100vh-9.5rem)]");

    expect(screen.getByText("Popular Hardware Ideas")).toBeInTheDocument();
    expect(screen.getByText("Department")).toBeInTheDocument();
    expect(screen.getByText("Availability & Dispatch")).toBeInTheDocument();
    expect(screen.getByText("Eligible for Free Delivery")).toBeInTheDocument();
    expect(screen.getByText("Price")).toBeInTheDocument();
    expect(screen.getByText("Customer Reviews")).toBeInTheDocument();
    expect(screen.getByText("Brands")).toBeInTheDocument();

    // Real catalog manufacturers
    expect(screen.getByText("7Semi")).toBeInTheDocument();
    expect(screen.getByText("SmartElex")).toBeInTheDocument();
    expect(screen.queryByText("Cytron")).toBeNull();

    // Expand all brands
    const seeMoreBtn = screen.getByRole("button", { name: /See more/i });
    fireEvent.click(seeMoreBtn);
    expect(screen.getByText("Cytron")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /See less/i })).toBeInTheDocument();
  });

  it("triggers /api/products filtering when Popular Hardware Ideas, Free Shipping, In Stock, and Brand checkboxes are toggled", async () => {
    render(<CatalogPage />);

    // Click Popular Hardware Idea: ESP32
    fireEvent.click(screen.getByRole("button", { name: "ESP32" }));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("query=ESP32"))).toBe(true);
    });

    // Toggle In Stock Only
    fireEvent.click(screen.getByLabelText(/In Stock Only/i));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("inStockOnly=true"))).toBe(true);
    });

    // Toggle Free Shipping (₹999+)
    fireEvent.click(screen.getByLabelText(/Free Shipping/i));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("minPrice=999"))).toBe(true);
    });

    // Toggle Brand: 7Semi
    fireEvent.click(screen.getByLabelText("7Semi"));
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls.some((u) => u.includes("brand=7Semi"))).toBe(true);
    });
  });
});
