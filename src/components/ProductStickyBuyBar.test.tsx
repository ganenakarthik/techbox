import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductStickyBuyBar } from "./ProductStickyBuyBar";
import { ComponentItem } from "@/data/componentsCatalog";

const mockProduct: ComponentItem = {
  id: "esp32-devkit-v1",
  name: "ESP32 Dev Board (30-Pin CP2102)",
  category: "Development Boards",
  manufacturer: "Espressif Systems",
  sku: "PRT-ESP32DEV",
  price: 399,
  originalPrice: 699,
  stock: "In Stock",
  inStockCount: 150,
  specs: "Dual-Core 240MHz, Wi-Fi 802.11b/g/n, BLE 4.2",
  rating: 4.8,
  reviewCount: 2410,
  image: "/products/esp32-devkit.jpg",
  techSpecs: {},
  whatsIncluded: [],
  description: "Test description",
};

describe("ProductStickyBuyBar", () => {
  it("renders product name, manufacturer, and calculated total price", () => {
    render(
      <ProductStickyBuyBar
        product={mockProduct}
        qty={2}
        onQtyChange={vi.fn()}
        onAddToCart={vi.fn()}
        isAdded={false}
        isVisible={true}
      />
    );

    expect(screen.getByText("ESP32 Dev Board (30-Pin CP2102)")).toBeDefined();
    expect(screen.getByText("Espressif Systems")).toBeDefined();
    // 399 * 2 = 798
    expect(screen.getByText("₹798")).toBeDefined();
    expect(screen.getByText("In Stock")).toBeDefined();
  });

  it("handles quantity increments and decrements", () => {
    const onQtyChange = vi.fn();
    render(
      <ProductStickyBuyBar
        product={mockProduct}
        qty={2}
        onQtyChange={onQtyChange}
        onAddToCart={vi.fn()}
        isAdded={false}
        isVisible={true}
      />
    );

    const decreaseBtn = screen.getByLabelText("Decrease quantity");
    const increaseBtn = screen.getByLabelText("Increase quantity");

    fireEvent.click(decreaseBtn);
    expect(onQtyChange).toHaveBeenCalledWith(1);

    fireEvent.click(increaseBtn);
    expect(onQtyChange).toHaveBeenCalledWith(3);
  });

  it("prevents decreasing quantity below 1", () => {
    const onQtyChange = vi.fn();
    render(
      <ProductStickyBuyBar
        product={mockProduct}
        qty={1}
        onQtyChange={onQtyChange}
        onAddToCart={vi.fn()}
        isAdded={false}
        isVisible={true}
      />
    );

    const decreaseBtn = screen.getByLabelText("Decrease quantity") as HTMLButtonElement;
    expect(decreaseBtn.disabled).toBe(true);
  });

  it("triggers onAddToCart when clicked", () => {
    const onAddToCart = vi.fn();
    render(
      <ProductStickyBuyBar
        product={mockProduct}
        qty={1}
        onQtyChange={vi.fn()}
        onAddToCart={onAddToCart}
        isAdded={false}
        isVisible={true}
      />
    );

    const addBtn = screen.getByTitle("Add 1 × ESP32 Dev Board (30-Pin CP2102) to cart");
    fireEvent.click(addBtn);
    expect(onAddToCart).toHaveBeenCalledTimes(1);
  });

  it("displays Added! state when isAdded is true", () => {
    render(
      <ProductStickyBuyBar
        product={mockProduct}
        qty={1}
        onQtyChange={vi.fn()}
        onAddToCart={vi.fn()}
        isAdded={true}
        isVisible={true}
      />
    );

    expect(screen.getByText("Added!")).toBeDefined();
  });

  it("disables purchase and shows Backorder when product is out of stock", () => {
    const outOfStockProduct = { ...mockProduct, inStockCount: 0, stock: "Out of Stock" };
    render(
      <ProductStickyBuyBar
        product={outOfStockProduct}
        qty={1}
        onQtyChange={vi.fn()}
        onAddToCart={vi.fn()}
        isAdded={false}
        isVisible={true}
      />
    );

    expect(screen.getByText("Backorder")).toBeDefined();
    const btn = screen.getByTitle("Out of stock") as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });
});
