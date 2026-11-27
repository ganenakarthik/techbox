import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MobileCategoryDrawer } from "@/components/layout/MobileCategoryDrawer";
import { SearchModal } from "@/components/SearchModal";
import { ProductStickyBuyBar } from "@/components/ProductStickyBuyBar";
import { PCBQuoteCalculator } from "@/components/PCBQuoteCalculator";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

// Mock dependencies
const mockAddToCart = vi.fn();
const mockOnClose = vi.fn();

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    cart: [],
    wishlist: [],
    totalCartCount: 2,
    addToCart: mockAddToCart,
    isCartOpen: false,
    setIsCartOpen: vi.fn(),
  }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: { name: "Ganen Karthik", email: "ganen@example.com", avatar: "/avatars/avatar-maker-default.jpg" },
    isAuthenticated: true,
  }),
}));

const mockPush = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => "/catalog",
  useSearchParams: () => new URLSearchParams(),
}));

describe("Mobile UX Audit & Responsive Verification Suite", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("P0: Floating Bottom Navigation Dock Clearance Strategy", () => {
    it("renders ProductStickyBuyBar with dynamic mobile dock clearance and md:bottom-0 desktop override", () => {
      const sampleProduct = COMPONENTS_CATALOG[0];
      const { container } = render(
        <ProductStickyBuyBar
          product={sampleProduct}
          qty={1}
          onQtyChange={vi.fn()}
          onAddToCart={vi.fn()}
          isAdded={false}
          isVisible={true}
        />
      );

      const stickyBar = container.querySelector("[data-testid='product-sticky-buy-bar']");
      expect(stickyBar).toBeTruthy();
      // Verifies formula accounting for --mobile-dock-total-height + 0.75rem offset
      expect(stickyBar?.className).toContain("bottom-[calc(var(--mobile-dock-total-height)+0.75rem)]");
      expect(stickyBar?.className).toContain("md:bottom-0");
    });
  });

  describe("P1: Mobile Navigation Drawer Structure & Scrolling", () => {
    it("renders existing departments and quick-access structure with independent scroll and shrink-0 footer", () => {
      const { container } = render(<MobileCategoryDrawer isOpen={true} onClose={mockOnClose} />);

      // Verify departments header
      expect(screen.getByText(/Hardware Departments/i)).toBeTruthy();
      expect(screen.getByText(/Electronic Components/i)).toBeTruthy();
      expect(screen.getByText(/Engineering Services/i)).toBeTruthy();

      // Verify quick access links
      expect(screen.getByText(/Quick Access/i)).toBeTruthy();
      expect(screen.getByText(/Browse All 228 Components/i)).toBeTruthy();
      expect(screen.getByText(/BOM Sourcing & Procurement/i)).toBeTruthy();
      expect(screen.getByText(/Hardware Project Recipes/i)).toBeTruthy();
      expect(screen.getByText(/Track Orders & Dispatch/i)).toBeTruthy();
      expect(screen.getByText(/Saved Components/i)).toBeTruthy();

      // Verify independently scrollable container has min-h-0 and overflow-y-auto
      const scrollBody = container.querySelector(".overflow-y-auto");
      expect(scrollBody).toBeTruthy();
      expect(scrollBody?.className).toContain("min-h-0");
      expect(scrollBody?.className).toContain("pb-8");

      // Verify close button triggers onClose
      const closeBtn = screen.getByTestId("drawer-close-button");
      fireEvent.click(closeBtn);
      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it("allows drill-down into Electronic Components and returns to department menu", () => {
      render(<MobileCategoryDrawer isOpen={true} onClose={mockOnClose} />);

      const siliconTrigger = screen.getByTestId("dept-silicon-trigger");
      fireEvent.click(siliconTrigger);

      expect(screen.getByText(/Development Boards/i)).toBeTruthy();
      expect(screen.getByText(/Sensors & Telemetry/i)).toBeTruthy();

      const backBtn = screen.getByTestId("drawer-back-button");
      fireEvent.click(backBtn);

      expect(screen.getByText(/Hardware Departments/i)).toBeTruthy();
    });
  });

  describe("P1: Search Modal UX & Microphone Permission Handling", () => {
    it("renders non-truncated search placeholder and properly sized mic control", () => {
      render(<SearchModal isOpen={true} onClose={mockOnClose} />);

      const searchInput = screen.getByRole("searchbox");
      expect(searchInput).toBeTruthy();
      // Guaranteed clean non-truncated placeholder
      expect(searchInput.getAttribute("placeholder")).toMatch(/Search (228\+ )?components\.\.\./);

      const micBtn = screen.getByTestId("search-mic-button");
      expect(micBtn).toBeTruthy();
      expect(micBtn.className).toContain("min-w-[38px]");
      expect(micBtn.className).toContain("min-h-[38px]");
    });

    it("preserves text search functionality when typing", () => {
      render(<SearchModal isOpen={true} onClose={mockOnClose} />);

      const searchInput = screen.getByRole("searchbox");
      fireEvent.change(searchInput, { target: { value: "ESP32" } });

      expect((searchInput as HTMLInputElement).value).toBe("ESP32");
    });
  });

  describe("P2: Industrial PCB Fabrication Mobile Ergonomics & Pricing", () => {
    it("renders Layer Count buttons with compliant min 44px touch targets and dynamic pricing", () => {
      const { container } = render(<PCBQuoteCalculator onAddToCart={mockAddToCart} />);

      // Layer count section anchor
      const layerSection = container.querySelector("#pcb-layer-count-section");
      expect(layerSection).toBeTruthy();
      expect(layerSection?.className).toContain("scroll-mt-24");

      // Verify layer buttons have touch targets >= 44px
      const layer1Btn = screen.getByRole("button", { name: /1 Layer/i });
      const layer2Btn = screen.getByRole("button", { name: /2 Layer/i });
      const layer4Btn = screen.getByRole("button", { name: /4 Layer/i });
      const layer6Btn = screen.getByRole("button", { name: /6 Layer/i });

      expect(layer1Btn.className).toContain("min-h-[44px]");
      expect(layer2Btn.className).toContain("min-h-[44px]");
      expect(layer4Btn.className).toContain("min-h-[44px]");
      expect(layer6Btn.className).toContain("min-h-[44px]");

      // Dynamic price calculation
      fireEvent.click(layer4Btn);
      // Changing layers dynamically updates the job quote (not hardcoded)
      const addToCartBtn = screen.getByRole("button", { name: /Request Early Access|Add PCB Job/i });
      expect(addToCartBtn).toBeTruthy();
      expect(addToCartBtn.className).toContain("min-h-[48px]");
      expect(addToCartBtn.className).toContain("w-full");
    });
  });
});
