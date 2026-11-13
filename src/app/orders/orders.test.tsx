import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import OrdersPage from "./page";
import * as AuthContext from "@/context/AuthContext";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("OrdersPage (/orders)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders guest lookup portal for unauthenticated visitors without forcing redirect", () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: null,
      isLoading: false,
      login: vi.fn(),
      signup: vi.fn(),
      logout: vi.fn(),
      session: null,
    } as any);

    render(<OrdersPage />);

    expect(screen.getByText(/Track & Manage Orders/i)).toBeInTheDocument();
    expect(screen.getByText(/Instant Guest Order Lookup/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. ORD-173145678/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e\.g\. engineer@lab\.ac\.in/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Track/i })).toBeInTheDocument();
  });

  it("allows a guest to track order by Order ID and email", async () => {
    vi.spyOn(AuthContext, "useAuth").mockReturnValue({
      user: null,
      isLoading: false,
      login: vi.fn(),
      signup: vi.fn(),
      logout: vi.fn(),
      session: null,
    } as any);

    const mockOrder = {
      id: "ORD-55443",
      customerName: "Sanjay Maker",
      email: "sanjay@maker.io",
      address: "IIT Madras Research Park, Chennai 600113",
      items: [{ id: "esp32-devkit-v1", name: "ESP32 DevKit V1", price: 399, quantity: 1, hsnCode: "85423100" }],
      subtotal: 399,
      gstAmount: 71.82,
      shippingFee: 0,
      grandTotal: 470.82,
      status: "DISPATCHED",
      courierPartner: "Blue Dart Aviation",
      trackingNumber: "BLU-98218491",
      createdAt: new Date().toISOString(),
    };

    global.fetch = vi.fn().mockResolvedValue({
      json: async () => ({ success: true, order: mockOrder }),
    } as any);

    render(<OrdersPage />);

    fireEvent.change(screen.getByPlaceholderText(/e\.g\. ORD-173145678/i), {
      target: { value: "ORD-55443" },
    });
    fireEvent.change(screen.getByPlaceholderText(/e\.g\. engineer@lab\.ac\.in/i), {
      target: { value: "sanjay@maker.io" },
    });

    fireEvent.click(screen.getByRole("button", { name: /Track/i }));

    await waitFor(() => {
      expect(screen.getByText(/ID: ORD-55443/i)).toBeInTheDocument();
    });

    expect(screen.getByText(/In Transit \(Air Express\)/i)).toBeInTheDocument();
    expect(screen.getByText(/Blue Dart Aviation/i)).toBeInTheDocument();
    expect(screen.getByText(/BLU-98218491/i)).toBeInTheDocument();
    expect(screen.getByText(/Track Live AWB/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /GST Invoice/i })).toBeInTheDocument();
  });
});
