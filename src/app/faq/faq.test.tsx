import React from "react";
import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import FAQPage from "./page";

describe("FAQ Knowledge Base Page Component", () => {
  it("renders page heading and description", () => {
    render(<FAQPage />);
    expect(screen.getByText("Frequently Asked Questions")).toBeDefined();
    expect(screen.getByText(/Essential information regarding genuine silicon sourcing/i)).toBeDefined();
  });

  it("filters questions by category pill", () => {
    render(<FAQPage />);
    const pcbButton = screen.getByRole("button", { name: /PCB & 3D Prototyping/i });
    fireEvent.click(pcbButton);

    expect(screen.getByText(/What file formats and specs are accepted for Custom PCB fabrication/i)).toBeDefined();
    expect(screen.queryByText(/When is the daily dispatch cutoff for component orders/i)).toBeNull();
  });

  it("filters questions by text search in real time", () => {
    render(<FAQPage />);
    const searchInput = screen.getByPlaceholderText(/Search by keyword/i);
    fireEvent.change(searchInput, { target: { value: "GST" } });

    expect(screen.getByText(/Can I claim 18% GST Input Tax Credit/i)).toBeDefined();
    expect(screen.queryByText(/Which 3D printing technologies and engineering filaments are offered/i)).toBeNull();
  });

  it("toggles accordion answers on click", () => {
    render(<FAQPage />);
    const questionText = "What are the shipping charges and free delivery threshold?";
    const questionBtn = screen.getByText(questionText).closest("button")!;
    
    // Initially closed
    expect(screen.queryByText(/Orders totaling ₹999 or above receive FREE Priority Express Shipping/i)).toBeNull();
    
    // Click to open
    fireEvent.click(questionBtn);
    expect(screen.getByText(/Orders totaling ₹999 or above receive FREE Priority Express Shipping/i)).toBeDefined();
  });
});
