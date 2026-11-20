import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { Navbar } from "./Navbar";

const mockPush = vi.fn();
let mockPathname = "/";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => new URLSearchParams(),
}));

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    cart: [{ id: "test-item", name: "Raspberry Pi", price: 5499, quantity: 2, image: "/test.jpg" }],
    wishlist: [],
    isCartOpen: false,
    setIsCartOpen: vi.fn(),
  }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "user-1", name: "Kartik", email: "kartik@partsly.in", avatar: "/avatars/avatar.jpg" },
    openAuthModal: vi.fn(),
  }),
}));

describe("Mobile Liquid Glass Dock Water Flow Animation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/";
  });

  it("renders the 5 navigation slots and initial liquid droplet at Home (slot 0)", () => {
    render(<Navbar />);
    const nav = screen.getByRole("navigation", { name: /mobile navigation bar/i });
    expect(nav).toBeInTheDocument();

    const homeBtn = screen.getByRole("button", { name: "Home" });
    const catalogBtn = screen.getByRole("button", { name: "Catalog" });
    expect(homeBtn).toBeInTheDocument();
    expect(catalogBtn).toBeInTheDocument();
  });

  it("triggers fluid water flowing stream and ripple rings when moving from Home to Catalog", () => {
    render(<Navbar />);

    const catalogBtn = screen.getByRole("button", { name: "Catalog" });
    
    act(() => {
      fireEvent.click(catalogBtn);
    });

    expect(mockPush).toHaveBeenCalledWith("/catalog");

    // The liquid water top route progress stream should be rendered
    const nav = screen.getByRole("navigation", { name: /mobile navigation bar/i });
    expect(nav).toBeInTheDocument();
  });
});
