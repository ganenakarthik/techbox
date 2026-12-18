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

describe("ProductCard Swiss Industrial design", () => {
  it("renders sharp 0px corners, hairline border, hover scale classes, top SKU & stock row, unobstructed image, typography, price row, and + ADD button", () => {
    const onAdd = vi.fn();
    const { container } = render(
      <ProductCard product={sampleBoard} onAddToCart={onAdd} />
    );

    const card = container.querySelector("article");
    expect(card).not.toBeNull();
    expect(card?.className).toContain("rounded-none");
    expect(card?.className).toContain("border-[#E0E0E0]");
    expect(card?.className).toContain("hover:border-[#FF5500]");
    expect(card?.className).toContain("hover:scale-[1.02]");

    expect(screen.getByText("TIFC00460")).toBeInTheDocument();
    expect(screen.getByText("IN STOCK")).toBeInTheDocument();
    expect(screen.getByText("Raspberry Pi")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Raspberry Pi Zero V1\.3/i }).className
    ).toContain("text-neutral-900");
    expect(screen.getByText("1GHz ARM / 512MB RAM / Mini-HDMI")).toBeInTheDocument();
    expect(screen.getByText("₹1,709")).toBeInTheDocument();
    expect(screen.getByText("₹2,999")).toBeInTheDocument();

    expect(screen.queryByText(/Quick View/i)).toBeNull();

    const addBtn = screen.getByRole("button", { name: /add to cart/i });
    expect(addBtn).toHaveTextContent("+ ADD");
    expect(addBtn.className).toContain("rounded-none");
    expect(addBtn.className).toContain("bg-[#FF5500]");

    fireEvent.click(addBtn);
    expect(onAdd).toHaveBeenCalledWith(sampleBoard);
  });
});
