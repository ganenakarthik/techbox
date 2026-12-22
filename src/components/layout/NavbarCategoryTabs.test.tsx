import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, act, fireEvent } from "@testing-library/react";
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
    expect(rpiLink.className).toContain("bg-[#2C2C2C]");
    expect(rpiLink.className).toContain("text-white");

    expect(arduinoLink.getAttribute("aria-current")).toBeNull();
    expect(arduinoLink.className).not.toContain("bg-[#2C2C2C]");
  });

  it("highlights category-based tabs in orange when ?category=... is active", () => {
    mockSearchParams = new URLSearchParams("category=Sensors");
    window.history.replaceState({}, "", "/catalog?category=Sensors");

    render(<Navbar />);

    const sensorsLink = screen.getByRole("link", { name: "Sensors & IoT" });
    expect(sensorsLink.getAttribute("aria-current")).toBe("page");
    expect(sensorsLink.className).toContain("bg-[#2C2C2C]");
    expect(sensorsLink.className).toContain("text-white");
  });

  it("highlights Drones tab in orange when ?search=drone is active", () => {
    mockSearchParams = new URLSearchParams("search=drone");
    window.history.replaceState({}, "", "/catalog?search=drone");

    render(<Navbar />);

    const dronesLink = screen.getByRole("link", { name: "Drones" });
    expect(dronesLink.getAttribute("aria-current")).toBe("page");
    expect(dronesLink.className).toContain("bg-[#2C2C2C]");
  });

  it("updates active orange tab when partsly:urlchange fires after replaceState", () => {
    mockSearchParams = new URLSearchParams("search=Raspberry+Pi");
    window.history.replaceState({}, "", "/catalog?search=Raspberry+Pi");

    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Raspberry Pi" }).className).toContain("bg-[#2C2C2C]");

    act(() => {
      window.history.replaceState({}, "", "/catalog?category=Motors");
      window.dispatchEvent(new Event("partsly:urlchange"));
    });

    const motorsLink = screen.getByRole("link", { name: "Motors" });
    expect(motorsLink.getAttribute("aria-current")).toBe("page");
    expect(motorsLink.className).toContain("bg-[#2C2C2C]");
    expect(screen.getByRole("link", { name: "Raspberry Pi" }).className).not.toContain("bg-[#2C2C2C]");
  });

  it("omits Engineering Labs, PCB Desk, 3D Print, and BOM Sourcing and shows white All Departments card without 100% Genuine Components", () => {
    render(<Navbar />);

    expect(screen.queryByText("PCB Desk")).toBeNull();
    expect(screen.queryByText("3D Print")).toBeNull();
    expect(screen.queryByText("BOM Sourcing")).toBeNull();

    const allDeptBtn = screen.getByRole("button", { name: /Toggle All Departments Menu/i });
    fireEvent.click(allDeptBtn);

    expect(screen.getByText("Boards & Silicon")).toBeInTheDocument();
    expect(screen.getByText("Hardware & Parts")).toBeInTheDocument();
    expect(screen.queryByText("Engineering Labs")).toBeNull();

    const dropdownMenu = screen.getByText("Boards & Silicon").closest(".bg-white");
    expect(dropdownMenu).not.toBeNull();
    expect(dropdownMenu?.className).toContain("text-[#171717]");
    expect(screen.getAllByText("Raspberry Pi").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Sensors & IoT").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Build Studio").length).toBeGreaterThanOrEqual(2);

    expect(screen.queryByText(/100% Genuine Components/i)).toBeNull();
    expect(screen.getByText(/GST Invoicing/i)).toBeInTheDocument();
  });

  it("renders the slim top announcement bar with orange Fast Hyderabad Dispatch highlight and all 10 desktop category nav items", () => {
    render(<Navbar />);

    const bar = screen.getByTestId("top-announcement-bar");
    expect(bar).toHaveTextContent(
      "Fast Hyderabad Dispatch • Safe & Secure Delivery • 100% Tested Hardware"
    );
    expect(bar).not.toHaveTextContent(/PARTSLY10/i);
    expect(bar).not.toHaveTextContent(/Free express shipping above ₹1,000/i);
    expect(screen.getByText("Fast Hyderabad Dispatch").className).toContain("text-[#FF6A00]");

    const expectedTabs = [
      "Raspberry Pi",
      "Arduino",
      "ESP32",
      "Dev Boards",
      "Sensors & IoT",
      "Motors",
      "Drones",
      "Power",
      "Displays",
      "Build Studio",
    ];
    for (const label of expectedTabs) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }

    const rail = screen.getByRole("link", { name: "Displays" }).parentElement;
    expect(rail?.className).toContain("xl:overflow-visible");

    // Icon-only header controls (no text labels on desktop action buttons)
    expect(screen.queryByText("Sign In")).toBeNull();
    expect(screen.queryByText("Cart")).toBeNull();
    expect(screen.getByRole("button", { name: "Sign In to Partsly" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Wishlist (Saved Components)" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Shopping Cart with 0 items/i })).toBeInTheDocument();

    // Top bar social links and launch ticker between white vertical lines
    expect(screen.getByRole("link", { name: "Partsly on X" })).toHaveAttribute("href", "https://x.com/partsly_");
    expect(screen.getByRole("link", { name: "Partsly on LinkedIn" })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/partsly-in-9b26a3446"
    );
    expect(screen.getByRole("link", { name: "Partsly on Instagram" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/partsly.in"
    );
    expect(screen.getByRole("link", { name: "Partsly on WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/918247751290"
    );
    const launchTicker = screen.getByTestId("launch-ticker");
    expect(launchTicker.className).toContain("border-l");
    expect(launchTicker.className).toContain("border-r");
    expect(launchTicker).toHaveTextContent("Official Launch on Jan 1st");
    const orangeLaunchPhrase = screen.getByText("Official Launch");
    expect(orangeLaunchPhrase.className).toContain("text-[#FF6A00]");
  });
});
