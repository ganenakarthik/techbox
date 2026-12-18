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
  description: `Raspberry Pi Official Mini HDMI to Standard HDMI Cable 1m White
The Raspberry Pi Official Mini HDMI to Standard HDMI Cable 1m White is a reliable HDMI connectivity solution for Raspberry Pi boards with a Mini HDMI port.
Features:
Triple-shielded construction for noise immunity
Mini HDMI to Standard HDMI 1m cable length`,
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
  description: `GY-87 (HW-290) 10-DOF Sensor Module
Combines MPU6050 gyro, HMC5883L magnetometer, and BMP180 pressure sensor over I2C.
Features:
Onboard 3.3V ultra-low-noise LDO regulator
I2C interface compatible with Arduino and Raspberry Pi`,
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

  it("renders Product Overview and Technical Specifications directly in view tailored to the component", () => {
    render(
      <CartProvider>
        <ProductDetailView product={cableProduct} />
      </CartProvider>
    );

    expect(screen.getByRole("heading", { name: "Product Overview" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Technical Specifications" })).toBeInTheDocument();
    expect(screen.getByText(/Triple-shielded construction for noise immunity/i)).toBeInTheDocument();
    expect(screen.getByText("1m")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /TIFRC0155/i })).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /Technical Datasheet/i })[0]).toHaveAttribute(
      "href",
      `/datasheets/${cableProduct.id}`
    );
  });

  it("renders black-and-white section tabs bar and component-specific specs for sensors", () => {
    render(
      <CartProvider>
        <ProductDetailView product={sensorProduct} />
      </CartProvider>
    );

    expect(screen.queryByText(/Pre-Soldered Pins/i)).toBeNull();
    expect(screen.queryByText(/Loose Straight Headers/i)).toBeNull();
    expect(screen.queryByText(/SMD Bare Module/i)).toBeNull();
    expect(screen.queryByText(/View Pinout/i)).toBeNull();

    expect(screen.queryByText(/Units In Stock/i)).toBeNull();
    expect(screen.queryByRole("button", { name: /Print Page/i })).toBeNull();
    expect(screen.queryByText(/Component Sections:/i)).toBeNull();
    expect(screen.queryByText(/Tested before dispatch and packed with anti-static protection/i)).toBeNull();

    const overviewTabBtn = screen.getByRole("button", { name: "Product Overview" });
    expect(overviewTabBtn.className).toContain("bg-white");
    expect(overviewTabBtn.className).toContain("text-[#171717]");
    expect(overviewTabBtn.parentElement?.className).toContain("bg-[#171717]");

    expect(screen.queryByText(/Warranty Provider/i)).toBeNull();
    expect(screen.queryByText(/Warranty & Tax/i)).toBeNull();

    expect(screen.getByText("MPU6050, HMC5883L, BMP180")).toBeInTheDocument();
    expect(screen.getByText("3.3V")).toBeInTheDocument();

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
