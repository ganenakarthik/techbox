import React from "react";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ContactPage from "./page";

describe("Contact Page & Support Desk (/contact)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    global.fetch = vi.fn().mockImplementation(async (url: string, options?: any) => {
      const urlStr = String(url);
      if (urlStr.includes("/api/contact")) {
        return {
          ok: true,
          status: 201,
          json: async () => ({
            success: true,
            ticket: {
              id: "tkt_test_123",
              ticketCode: "TKT-2026-948120",
              orderId: "ORD-2026-11001",
              category: "Order Tracking & Delivery Update",
              createdAt: new Date().toISOString(),
              status: "OPEN",
            },
          }),
        };
      }
      return { ok: true, status: 200, json: async () => ({}) };
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });
  it("renders Digital Helpdesk with ticket submission link and inquiry routing", () => {
    render(<ContactPage />);

    expect(screen.getByText("Digital Helpdesk")).toBeDefined();
    expect(screen.getByText(/Digital Helpdesk Portal/i)).toBeDefined();
    expect(screen.getByText(/Submit an enquiry with your order ID for faster triage/i)).toBeDefined();

    const ticketLink = screen.getByRole("link", { name: /Submit Ticket Below/i });
    expect(ticketLink).toBeDefined();
    expect(ticketLink.getAttribute("href")).toBe("#ticket-form");
  });

  it("does not render any misleading 'hotline' or unverified personal phone claims", () => {
    render(<ContactPage />);

    expect(screen.queryByText(/Direct Support Hotline/i)).toBeNull();
    expect(screen.queryByText(/voice telephone assistance/i)).toBeNull();
    expect(screen.queryByText(/70326/i)).toBeNull();
  });

  it("renders Email Support Desk with neutral inquiry review notice", () => {
    render(<ContactPage />);

    expect(screen.getByText("Email Support Desk")).toBeDefined();
    expect(screen.getByText(/Inquiries are reviewed in the order received/i)).toBeDefined();
    expect(screen.getByText("support@partsly.in")).toBeDefined();
  });

  it("renders the Evidence & Operational Transparency documentation", () => {
    render(<ContactPage />);

    expect(screen.getByText("Operational Transparency & Verification Evidence")).toBeDefined();
    expect(screen.getByText(/Component Procurement & Authenticity/i)).toBeDefined();
    expect(screen.getByText(/Custom PCB Testing Methodology/i)).toBeDefined();
    expect(screen.getByText(/Realistic 3D Printing Tolerances/i)).toBeDefined();
    expect(screen.getByText(/Realistic Logistics & Pincode Reach/i)).toBeDefined();

    // Check tolerances
    expect(screen.getByText(/±0.3mm/i)).toBeDefined();
    expect(screen.getByText(/±0.1mm/i)).toBeDefined();
  });

  it("allows submitting an order-specific support ticket and displays generated ticket ID", async () => {
    render(<ContactPage />);

    const emailInput = screen.getByPlaceholderText("you@domain.com");
    const orderInput = screen.getByPlaceholderText("e.g. ORD-2026-94812");
    const descInput = screen.getByPlaceholderText(/Please describe your hardware query/i);
    const submitBtn = screen.getByRole("button", { name: /Submit Support Ticket/i });

    fireEvent.change(orderInput, { target: { value: "ORD-2026-11001" } });
    fireEvent.change(emailInput, { target: { value: "maker@partsly.in" } });
    fireEvent.change(descInput, { target: { value: "Need help tracking my dispatched Blue Dart courier package." } });

    fireEvent.click(submitBtn);

    // Wait for ticket generation to finish
    await waitFor(
      () => {
        expect(screen.getByText(/Support Ticket Created Successfully/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );
  });
});
