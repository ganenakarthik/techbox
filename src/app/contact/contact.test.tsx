import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import ContactPage from "./page";

describe("Contact Page & Support Desk (/contact)", () => {
  it("renders WhatsApp support desk with real link and explicit operating hours", () => {
    render(<ContactPage />);

    expect(screen.getByText("WhatsApp Support Desk")).toBeDefined();
    expect(screen.getByText(/Support Hours: 9:00 AM – 6:00 PM IST/i)).toBeDefined();
    expect(screen.getByText(/Expected Chat Response: Within 2–4 business hours/i)).toBeDefined();

    const waLink = screen.getByRole("link", { name: /Chat on WhatsApp/i });
    expect(waLink).toBeDefined();
    expect(waLink.getAttribute("href")).toContain("https://wa.me/917032635858");
  });

  it("does not render any misleading 'hotline' or telephone voice assistance claims", () => {
    render(<ContactPage />);

    expect(screen.queryByText(/Direct Support Hotline/i)).toBeNull();
    expect(screen.queryByText(/voice telephone assistance/i)).toBeNull();
  });

  it("renders Email Support Desk with 24 business hours SLA", () => {
    render(<ContactPage />);

    expect(screen.getByText("Email Support Desk")).toBeDefined();
    expect(screen.getByText(/Response TAT: Within 24 business hours/i)).toBeDefined();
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
