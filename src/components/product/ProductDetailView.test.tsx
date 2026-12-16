import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { ProductDetailView } from "./ProductDetailView";
import { CartProvider } from "@/context/CartContext";
import { ComponentItem } from "@/data/componentsCatalog";

const cableProduct: ComponentItem = {
  id: "rc-0155-raspberry-pi-official-mini-hdmi-to-standard-hdmi-cable-1m-wh",
  name: "Raspberry Pi Official Mini HDMI to Standard HDMI Cable 1m White",
  category: "Development Boards",
  manufacturer: "Raspberry Pi Cables",
  sku: "TIFRC0155",
  price: 287,
  originalPrice: 349,
  stock: "In Stock",
  inStockCount: 25,
  specs: "Raspberry Pi Cables",
  rating: 4.8,
  reviewCount: 0,
  image: "/products/items/cable.jpg",
  techSpecs: {
    Category: "Raspberry Pi Cables",
    SKU: "TIFRC0155",
  },
  whatsIncluded: ["1x Raspberry Pi Official Mini HDMI to Standard HDMI Cable 1m White"],
  description: "Official Raspberry Pi Mini HDMI to Standard HDMI Cable 1m White.",
};

const sensorProduct: ComponentItem = {
  id: "rc-0011-gy-87",
  name: "GY-87 (HW-290) 10-DOF Sensor Module",
  category: "Sensors",
  manufacturer: "Partsly",
  sku: "TIFC00461",
  price: 534,
  originalPrice: 699,
  stock: "Out of Stock",
  inStockCount: 0,
  specs: "Accelero/Gyro",
  rating: 0,
  reviewCount: 0,
  image: "/products/items/gy87.jpg",
  techSpecs: {
    Category: "Accelero/Gyro",
    SKU: "TIFC00461",
  },
  whatsIncluded: ["1x GY-87 Sensor Module"],
  description: "10-DOF Sensor Module.",
};

describe("ProductDetailView", () => {
  beforeEach(() => {
    Element.prototype.scrollIntoView = vi.fn();
  });

  it("does not render fake Package Footprint or PCB Color variant buttons", () => {
    render(
      <CartProvider>
        <ProductDetailView product={cableProduct} />
      </CartProvider>
    );

    expect(screen.queryByText(/DIP-30/i)).toBeNull();
    expect(screen.queryByText(/SMD-32/i)).toBeNull();
    expect(screen.queryByText(/Module Only/i)).toBeNull();
    expect(screen.queryByText(/Black PCB/i)).toBeNull();
    expect(screen.queryByText(/Blue PCB/i)).toBeNull();
    expect(screen.queryByText(/Package Footprint/i)).toBeNull();
    expect(screen.queryByText(/PCB Substrate/i)).toBeNull();
  });

  it("renders functional part metadata, copyable SKU, datasheet link, and specs button", () => {
    render(
      <CartProvider>
        <ProductDetailView product={cableProduct} />
      </CartProvider>
    );

    expect(screen.getByRole("button", { name: /TIFRC0155/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Technical Datasheet/i })).toHaveAttribute(
      "href",
      `/datasheets/${cableProduct.id}`
    );

    const viewSpecsBtn = screen.getByRole("button", { name: /View Full Specs/i });
    fireEvent.click(viewSpecsBtn);
    expect(screen.getByText("7-Day Replacement Guarantee")).toBeInTheDocument();
  });

  it("does not render fake sensor header variants and respects out-of-stock state", () => {
    render(
      <CartProvider>
        <ProductDetailView product={sensorProduct} />
      </CartProvider>
    );

    expect(screen.queryByText(/Pre-Soldered Pins/i)).toBeNull();
    expect(screen.queryByText(/Loose Straight Headers/i)).toBeNull();
    expect(screen.queryByText(/SMD Bare Module/i)).toBeNull();
    expect(screen.queryByText(/View Pinout/i)).toBeNull();

    const addButtons = screen.getAllByRole("button", { name: /Out of Stock/i });
    expect(addButtons.length).toBeGreaterThan(0);
    addButtons.forEach((btn) => {
      expect(btn).toBeDisabled();
    });
  });

  it("adds exact catalog price and name to cart without fake variant suffixes", () => {
    render(
      <CartProvider>
        <ProductDetailView product={cableProduct} />
      </CartProvider>
    );

    const addBtn = screen.getByRole("button", { name: /Add to Cart • ₹287/i });
    fireEvent.click(addBtn);
    expect(screen.getAllByText(/Added/i).length).toBeGreaterThan(0);
  });
});
