import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MobileCategoryDrawer } from "./MobileCategoryDrawer";
import { AuthContext } from "@/context/AuthContext";
import { CartContext } from "@/context/CartContext";

describe("MobileCategoryDrawer", () => {
  it("does not render when isOpen is false", () => {
    const { container } = render(
      <MobileCategoryDrawer isOpen={false} onClose={vi.fn()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it("renders drawer with departments when isOpen is true", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByTestId("mobile-category-drawer-panel")).toBeDefined();
    expect(screen.getByText("Electronic Components")).toBeDefined();
    expect(screen.getByText("Engineering Services")).toBeDefined();
    expect(screen.getByText("4,460+ SKUs")).toBeDefined();
    expect(screen.getByText("4 Services")).toBeDefined();

    // Verify BOM Sourcing is in Quick Access
    expect(screen.getByText("BOM Sourcing & Procurement")).toBeDefined();

    // Verify Business Solutions section is rendered
    expect(screen.getByText("Business Solutions")).toBeDefined();
    expect(screen.getByText("GST Invoiced")).toBeDefined();

    // Verify operational evidence in footer: truthful component handling, no unsupported dispatch or 100% genuine claim
    expect(screen.queryByText(/100% Genuine/i)).toBeNull();
    expect(screen.getByText("Official GST Invoices")).toBeDefined();
    expect(screen.getByText("ESD Safe Handling")).toBeDefined();
    expect(screen.queryByText(/Same-Day Dispatch/i)).toBeNull();
    expect(screen.queryByText(/by 2 PM/i)).toBeNull();
  });

  it("proves drawer footer displays truthful component handling and never displays unsupported 2 PM dispatch promise", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Truthful component protection and black-and-white drawer styling
    expect(screen.queryByText(/100% Genuine/i)).toBeNull();
    expect(screen.getByText("Official GST Invoices")).toBeDefined();
    expect(screen.getByText("Input Tax Credit")).toBeDefined();
    expect(screen.getByText("ESD Safe Handling")).toBeDefined();
    expect(screen.getByText("Antistatic Protection")).toBeDefined();
    expect(screen.getByText("Partsly Hardware Procurement")).toBeDefined();
    expect(screen.getByText("Verified Components")).toBeDefined();

    // Strict truthfulness: unverified dispatch claims must NEVER appear in drawer
    expect(screen.queryByText(/Same-Day Dispatch/i)).toBeNull();
    expect(screen.queryByText(/by 2 PM/i)).toBeNull();
    expect(screen.queryByText(/Across India/i)).toBeNull();
  });

  it("navigates into Electronic Components department and displays categories", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Click Silicon department trigger
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));

    expect(screen.getByText("Development Boards")).toBeDefined();
    expect(screen.getByText("Sensors & Telemetry")).toBeDefined();
    expect(screen.getByText("Modules & Wireless")).toBeDefined();
    expect(screen.getByText("Motors & Actuators")).toBeDefined();
    expect(screen.getByText("Tools & Accessories")).toBeDefined();

    // Verify back button is visible
    expect(screen.getByTestId("drawer-back-button")).toBeDefined();
  });

  it("navigates back to departments view when back button is clicked", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Drill into Silicon
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));
    expect(screen.getByText("Development Boards")).toBeDefined();

    // Click back
    fireEvent.click(screen.getByTestId("drawer-back-button"));
    expect(screen.getByText("Electronic Components")).toBeDefined();
    expect(screen.getByText("Engineering Services")).toBeDefined();
  });

  it("navigates into Engineering Services department and displays lab services", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    // Click Labs trigger
    fireEvent.click(screen.getByTestId("dept-labs-trigger"));

    expect(screen.getByText("Custom PCB Fabrication")).toBeDefined();
    expect(screen.getByText("Rapid 3D Printing")).toBeDefined();
    expect(screen.getByText("Enterprise BOM Sourcing")).toBeDefined();
    expect(screen.getByText("Hardware Project Recipes")).toBeDefined();
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("drawer-close-button"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when clicking the backdrop", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("mobile-category-drawer-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not call onClose when clicking inside the panel", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.click(screen.getByTestId("mobile-category-drawer-panel"));
    expect(onClose).not.toHaveBeenCalled();
  });

  it("calls onClose when Escape key is pressed", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("locks body scroll when open and restores when unmounted", () => {
    const { unmount } = render(
      <MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />
    );
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("calls onClose when a category link is clicked", () => {
    const onClose = vi.fn();
    render(<MobileCategoryDrawer isOpen={true} onClose={onClose} />);

    // Drill into Silicon
    fireEvent.click(screen.getByTestId("dept-silicon-trigger"));

    // Click Development Boards link
    fireEvent.click(screen.getByText("Development Boards"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("renders guest state with 'Welcome, Maker' and Sign In action when unauthenticated", () => {
    render(<MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />);

    expect(screen.getByText("Welcome, Maker")).toBeDefined();
    expect(screen.getByText("Sign In / Register")).toBeDefined();
  });

  it("renders authenticated profile with user name and verified role/email when user is logged in", () => {
    const mockUser = {
      id: "usr-123",
      name: "Karthik Ganena",
      email: "karthik@partsly.in",
      role: "admin" as const,
      avatar: "https://example.com/avatar.jpg",
    };

    render(
      <AuthContext.Provider
        value={{
          user: mockUser,
          isAdmin: true,
          token: "valid-token",
          isLoading: false,
          isAuthModalOpen: false,
          authModalMode: "login",
          sessionExpiredMessage: null,
          openAuthModal: vi.fn(),
          closeAuthModal: vi.fn(),
          triggerSessionExpired: vi.fn(),
          login: vi.fn(),
          signup: vi.fn(),
          logout: vi.fn(),
          updateAvatar: vi.fn(),
        }}
      >
        <MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />
      </AuthContext.Provider>
    );

    expect(screen.getByText("Karthik Ganena")).toBeDefined();
    expect(screen.getByText("Admin / Operations")).toBeDefined();
  });

  it("renders cart count and wishlist count badges from CartContext", () => {
    render(
      <CartContext.Provider
        value={{
          cart: [
            { id: "p1", name: "ESP32", price: 299, quantity: 2, specs: "v1", image: "" },
            { id: "p2", name: "Arduino Uno", price: 549, quantity: 1, specs: "r3", image: "" },
          ],
          wishlist: ["p1", "p2", "p3"],
          pincode: "500001",
          setPincode: vi.fn(),
          couponCode: "",
          promoCode: "",
          discountPercentage: 0,
          applyCoupon: vi.fn(),
          applyPromoCode: vi.fn(),
          addToCart: vi.fn(),
          removeFromCart: vi.fn(),
          updateQuantity: vi.fn(),
          setQuantity: vi.fn(),
          toggleWishlist: vi.fn(),
          isWishlisted: vi.fn(),
          clearCart: vi.fn(),
          isCartOpen: false,
          setIsCartOpen: vi.fn(),
          subtotal: 1147,
          discountAmount: 0,
          gstAmount: 206,
          shippingFee: 0,
          grandTotal: 1353,
        }}
      >
        <MobileCategoryDrawer isOpen={true} onClose={vi.fn()} />
      </CartContext.Provider>
    );

    // Cart total quantity is 2 + 1 = 3, Wishlist is 3 items
    const countBadges = screen.getAllByText("3");
    expect(countBadges.length).toBe(2);
    expect(screen.getByText("Favourites")).toBeDefined();
  });
});
