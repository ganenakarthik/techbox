import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { QuickViewModal } from "./QuickViewModal";
import { CartProvider } from "@/context/CartContext";
import { ComponentItem, COMPONENTS_CATALOG } from "@/data/componentsCatalog";

const mockProduct: ComponentItem = {
  id: "esp32-devkit-v1",
  name: "ESP32-WROOM-32D Dual-Core DevKit",
  category: "Development Boards",
  manufacturer: "Espressif Systems",
  sku: "ESP32-DEVKIT-V1",
  price: 249,
  originalPrice: 299,
  stock: "In Stock",
  inStockCount: 24,
  specs: "240MHz Dual-Core Xtensa LX6, Wi-Fi 802.11 b/g/n, Bluetooth 4.2 BLE, 38 GPIOs",
  rating: 4.8,
  reviewCount: 312,
  image: "/products/esp32.jpg",
  description: "High-performance IoT microcontroller.",
  badge: "Featured Board",
  techSpecs: { CPU: "Xtensa LX6", Wireless: "WiFi & BLE" },
  whatsIncluded: ["1x ESP32 DevKit"],
};

const renderWithCart = (ui: React.ReactElement) => {
  return render(<CartProvider>{ui}</CartProvider>);
};

describe("QuickViewModal Component", () => {
  it("does not render when isOpen is false", () => {
    const { container } = renderWithCart(
      <QuickViewModal product={mockProduct} isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders product name, price, specs, and Add to Cart button when isOpen is true", () => {
    renderWithCart(<QuickViewModal product={mockProduct} isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("ESP32-WROOM-32D Dual-Core DevKit")).toBeInTheDocument();
    expect(screen.getByText("₹249")).toBeInTheDocument();
    expect(screen.getByText("Espressif Systems")).toBeInTheDocument();
    expect(screen.getByText(/In Stock/)).toBeInTheDocument();
    expect(screen.getByText("Add to Cart")).toBeInTheDocument();
  });

  it("calls onClose when the close 'X' button is clicked", () => {
    const handleClose = vi.fn();
    renderWithCart(<QuickViewModal product={mockProduct} isOpen={true} onClose={handleClose} />);

    const closeBtn = screen.getByRole("button", { name: /close modal/i });
    fireEvent.click(closeBtn);
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape key is pressed", () => {
    const handleClose = vi.fn();
    renderWithCart(<QuickViewModal product={mockProduct} isOpen={true} onClose={handleClose} />);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  it("safely handles transitions from closed to open without React Hook rule violations", () => {
    const { rerender } = renderWithCart(
      <QuickViewModal product={null} isOpen={false} onClose={vi.fn()} />
    );

    // Transition from closed/null to open with product
    rerender(
      <CartProvider>
        <QuickViewModal product={mockProduct} isOpen={true} onClose={vi.fn()} />
      </CartProvider>
    );

    expect(screen.getByText("ESP32-WROOM-32D Dual-Core DevKit")).toBeInTheDocument();

    // Transition back to closed
    rerender(
      <CartProvider>
        <QuickViewModal product={null} isOpen={false} onClose={vi.fn()} />
      </CartProvider>
    );
  });

  it("renders successfully for all catalog items without throwing", () => {
    for (const item of COMPONENTS_CATALOG) {
      try {
        const { unmount } = renderWithCart(
          <QuickViewModal product={item} isOpen={true} onClose={vi.fn()} />
        );
        unmount();
      } catch (err: any) {
        throw new Error(`Failed on item ${item.id} (${item.name}): ${err.message}`);
      }
    }
  }, 60000);
});
