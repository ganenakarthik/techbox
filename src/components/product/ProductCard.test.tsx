import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductCard } from "./ProductCard";
import type { ComponentItem } from "@/lib/catalogTypes";

const sampleBoard: ComponentItem = {
  id: "rc-0021-raspberry-pi-zero-v1-3-development-board-without-wifi",
  name: "Raspberry Pi Zero V1.3 Development Board (without WiFi)",
  category: "Development Boards",
  manufacturer: "Raspberry Pi",
  sku: "TIFC00460",
  price: 1709,
  originalPrice: 2999,
  stock: "In Stock",
  inStockCount: 25,
  specs: "1GHz ARM, 512MB RAM, Mini-HDMI",
  rating: 0,
  reviewCount: 0,
  image: "/products/raspberry-pi-4-clean.webp",
  techSpecs: {
    Category: "Boards Raspberry Pi",
    SKU: "TIFC00460",
  },
  whatsIncluded: ["1x Raspberry Pi Zero V1.3"],
  description: "Compact single-board computer.",
};

describe("ProductCard Hardware UI design", () => {
  it("renders rounded-xl border, hover lift/border expansion, no top SKU/IN STOCK row, bare outline wishlist heart, typography, and rounded-md + ADD footer", () => {
    const onAdd = vi.fn();
    const onWishlist = vi.fn();
    const { container } = render(
      <ProductCard
        product={sampleBoard}
        onAddToCart={onAdd}
        isWishlisted={false}
        onToggleWishlist={onWishlist}
      />
    );

    const card = container.querySelector("article");
    expect(card).not.toBeNull();
    expect(card?.className).toContain("rounded-xl");
    expect(card?.className).toContain("border-neutral-200");
    expect(card?.className).toContain("hover:border-[#FF5500]");
    expect(card?.className).toContain("hover:scale-[1.02]");

    // Top metadata section removed
    expect(screen.queryByText("TIFC00460")).toBeNull();
    expect(screen.queryByText("IN STOCK")).toBeNull();

    expect(
      screen.getByRole("heading", { name: /Raspberry Pi Zero V1\.3/i }).className
    ).toContain("text-neutral-900");
    expect(screen.getByText("1GHz ARM / 512MB RAM / Mini-HDMI")).toBeInTheDocument();
    expect(screen.getByText("₹1,709")).toBeInTheDocument();
    expect(screen.getByText("₹2,999")).toBeInTheDocument();

    expect(screen.queryByText(/Quick View/i)).toBeNull();

    const heartBtn = screen.getByRole("button", { name: /save .* to wishlist/i });
    expect(heartBtn.className).toContain("bg-transparent");
    fireEvent.click(heartBtn);
    expect(onWishlist).toHaveBeenCalledWith(sampleBoard.id);

    const addBtn = screen.getByRole("button", { name: /add to cart/i });
    expect(addBtn).toHaveTextContent("+ ADD");
    expect(addBtn.className).toContain("rounded-md");
    expect(addBtn.className).toContain("bg-[#FF5500]");

    fireEvent.click(addBtn);
    expect(onAdd).toHaveBeenCalledWith(sampleBoard);
  });
});
