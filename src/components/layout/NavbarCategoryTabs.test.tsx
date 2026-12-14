import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { Navbar } from "./Navbar";

let mockPathname = "/catalog";
let mockSearchParams = new URLSearchParams("search=Raspberry+Pi");

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => mockPathname,
  useSearchParams: () => mockSearchParams,
}));

vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    cart: [],
    wishlist: [],
    isCartOpen: false,
    setIsCartOpen: vi.fn(),
  }),
}));

vi.mock("@/context/AuthContext", () => ({
  useAuth: () => ({
    user: null,
    openAuthModal: vi.fn(),
  }),
}));

describe("Navbar Category Tabs Active Orange Highlight", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockPathname = "/catalog";
    mockSearchParams = new URLSearchParams();
    window.history.replaceState({}, "", "/catalog");
  });

  it("highlights Raspberry Pi tab in orange when ?search=Raspberry+Pi is active", () => {
    mockSearchParams = new URLSearchParams("search=Raspberry+Pi");
    window.history.replaceState({}, "", "/catalog?search=Raspberry+Pi");

    render(<Navbar />);

    const rpiLink = screen.getByRole("link", { name: "Raspberry Pi" });
    const arduinoLink = screen.getByRole("link", { name: "Arduino" });

    expect(rpiLink.getAttribute("aria-current")).toBe("page");
    expect(rpiLink.className).toContain("bg-[#FF6A00]");
    expect(rpiLink.className).toContain("text-white");

    expect(arduinoLink.getAttribute("aria-current")).toBeNull();
    expect(arduinoLink.className).not.toContain("bg-[#FF6A00]");
  });

  it("highlights category-based tabs in orange when ?category=... is active", () => {
    mockSearchParams = new URLSearchParams("category=Sensors");
    window.history.replaceState({}, "", "/catalog?category=Sensors");

    render(<Navbar />);

    const sensorsLink = screen.getByRole("link", { name: "Sensors & IoT" });
    expect(sensorsLink.getAttribute("aria-current")).toBe("page");
    expect(sensorsLink.className).toContain("bg-[#FF6A00]");
    expect(sensorsLink.className).toContain("text-white");
  });

  it("highlights Drones tab in orange when ?search=drone is active", () => {
    mockSearchParams = new URLSearchParams("search=drone");
    window.history.replaceState({}, "", "/catalog?search=drone");

    render(<Navbar />);

    const dronesLink = screen.getByRole("link", { name: "Drones" });
    expect(dronesLink.getAttribute("aria-current")).toBe("page");
    expect(dronesLink.className).toContain("bg-[#FF6A00]");
  });

  it("updates active orange tab when partsly:urlchange fires after replaceState", () => {
    mockSearchParams = new URLSearchParams("search=Raspberry+Pi");
    window.history.replaceState({}, "", "/catalog?search=Raspberry+Pi");

    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Raspberry Pi" }).className).toContain("bg-[#FF6A00]");

    act(() => {
      window.history.replaceState({}, "", "/catalog?category=Motors");
      window.dispatchEvent(new Event("partsly:urlchange"));
    });

    const motorsLink = screen.getByRole("link", { name: "Motors" });
    expect(motorsLink.getAttribute("aria-current")).toBe("page");
    expect(motorsLink.className).toContain("bg-[#FF6A00]");
    expect(screen.getByRole("link", { name: "Raspberry Pi" }).className).not.toContain("bg-[#FF6A00]");
  });
});
