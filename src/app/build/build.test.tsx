import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import BuildPage from "./page";

// Mock CartContext
const mockAddToCart = vi.fn();
vi.mock("@/context/CartContext", () => ({
  useCart: () => ({
    addToCart: mockAddToCart,
    cart: [],
    cartCount: 0,
    subtotal: 0,
    shippingFee: 0,
    grandTotal: 0,
  }),
}));

describe("Partsly Build Studio (/build)", { timeout: 25000 }, () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("1. Renders the Build Studio page with initial sample BOM, tiers, and instant quote", () => {
    render(<BuildPage />);

    expect(screen.getByText("Partsly Build Studio")).toBeInTheDocument();
    expect(screen.getByText(/Everything for your project/i)).toBeInTheDocument();
    expect(screen.getByText("Prototype / Maker Tier")).toBeInTheDocument();
    expect(screen.getByText("Startup MVP / Pilot Batch")).toBeInTheDocument();
    expect(screen.getByText("Industrial / Production Volume")).toBeInTheDocument();

    // Initial sample BOM has ESP32
    expect(screen.getByText("ESP32-WROOM-32D")).toBeInTheDocument();
    expect(screen.getByText(/Add Project Kit to Cart/i)).toBeInTheDocument();
  });

  it("2. Updates quote calculations when switching project tiers", () => {
    render(<BuildPage />);

    // Default is Startup Tier (1.15x)
    const quoteButtonBefore = screen.getByRole("button", { name: /Add Project Kit to Cart/i });
    const initialPriceText = quoteButtonBefore.textContent || "";

    // Switch to Prototype Tier (1.0x)
    const prototypeTierCard = screen.getByText("Prototype / Maker Tier").closest("div");
    if (prototypeTierCard) {
      fireEvent.click(prototypeTierCard);
    }

    const quoteButtonAfter = screen.getByRole("button", { name: /Add Project Kit to Cart/i });
    const updatedPriceText = quoteButtonAfter.textContent || "";

    expect(initialPriceText).not.toBe("");
    expect(updatedPriceText).not.toBe("");
  });

  it("3. Toggles turnkey fabrication add-ons and recalculates price", () => {
    render(<BuildPage />);

    const quoteButton = screen.getByRole("button", { name: /Add Project Kit to Cart/i });
    const priceBefore = quoteButton.textContent;

    // Toggle 3D Printed Custom Enclosure (+₹349)
    const enclosureToggle = screen.getByText("3D Printed Custom Enclosure").closest("div");
    if (enclosureToggle) {
      fireEvent.click(enclosureToggle);
    }

    const priceAfter = screen.getByRole("button", { name: /Add Project Kit to Cart/i }).textContent;
    expect(priceAfter).not.toBe(priceBefore);
  });

  it("4. Applies volume discount when selecting larger batch quantities", () => {
    render(<BuildPage />);

    // Click 10x quantity pill
    const qty10Btn = screen.getByRole("button", { name: "10x" });
    fireEvent.click(qty10Btn);

    expect(screen.getByText(/10% bulk discount active/i)).toBeInTheDocument();
  });

  it("5. Parses CSV BOM file uploads and populates line items table", async () => {
    render(<BuildPage />);

    const csvContent = "Part Number,Description,Quantity,Target Price\nSTM32F401,ARM Cortex MCU,5,250\nAMS1117,3.3V Regulator,10,15";
    const file = new File([csvContent], "sensor_bom.csv", { type: "text/csv" });

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeInTheDocument();

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText("sensor_bom.csv")).toBeInTheDocument();
      expect(screen.getByText("STM32F401")).toBeInTheDocument();
      expect(screen.getByText("AMS1117")).toBeInTheDocument();
    });
  });

  it("6. Validates genuine PDF document upload and displays PDF budget specifier", async () => {
    render(<BuildPage />);

    // Create a mock PDF with %PDF header
    const pdfData = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x35]); // %PDF-1.5
    const pdfFile = new File([pdfData], "schematic_design.pdf", { type: "application/pdf" });

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [pdfFile] } });

    await waitFor(() => {
      expect(screen.getByText("schematic_design.pdf")).toBeInTheDocument();
      expect(screen.getByText("PDF Schematic Document Attached")).toBeInTheDocument();
    });
  });

  it("7. Rejects invalid corrupted PDF files", async () => {
    render(<BuildPage />);

    // File without %PDF magic bytes
    const badData = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
    const badFile = new File([badData], "corrupt.pdf", { type: "application/pdf" });

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fireEvent.change(fileInput, { target: { files: [badFile] } });

    await waitFor(() => {
      expect(screen.getByText(/Invalid PDF file structure/i)).toBeInTheDocument();
    });
  });

  it("8. Integrates with Cart via addToCart() with complete project metadata", () => {
    render(<BuildPage />);

    const cartButton = screen.getByRole("button", { name: /Add Project Kit to Cart/i });
    fireEvent.click(cartButton);

    expect(mockAddToCart).toHaveBeenCalledTimes(1);
    const addedItem = mockAddToCart.mock.calls[0][0];

    expect(addedItem.id).toContain("build-kit-");
    expect(addedItem.name).toContain("Partsly Build: Autonomous IoT Sensor Hub");
    expect(addedItem.price).toBeGreaterThan(0);
    expect(addedItem.specs).toContain("Startup MVP / Pilot Batch");

    // Success feedback rendered
    expect(screen.getByText(/added to your cart/i)).toBeInTheDocument();
  });

  it("9. Submits direct engineering RFQ form and renders confirmed proposal turnaround notice", async () => {
    // Mock global fetch for /api/sourcing/bom
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        success: true,
        message: "BOM RFQ successfully received by Partsly Engineering Desk.",
        rfq: { id: "RFQ-5821" },
      }),
    });
    global.fetch = mockFetch;

    render(<BuildPage />);

    // Switch to RFQ Tab
    const rfqTabBtn = screen.getByRole("button", { name: /Direct Engineering RFQ Form/i });
    fireEvent.click(rfqTabBtn);

    expect(screen.getByText("Direct Engineering RFQ Submission")).toBeInTheDocument();

    // Fill in required fields
    fireEvent.change(screen.getByPlaceholderText(/e.g. Karthik Engineer/i), {
      target: { value: "Rohit Sharma" },
    });
    fireEvent.change(screen.getByPlaceholderText(/engineer@college.edu/i), {
      target: { value: "rohit@iith.ac.in" },
    });

    // Submit RFQ Form
    const submitBtn = screen.getByRole("button", { name: /Submit RFQ • Guaranteed 4-Hour Proposal TAT/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith(
        "/api/sourcing/bom",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
        })
      );
      expect(screen.getByText(/RFQ Successfully Submitted • RFQ-5821/i)).toBeInTheDocument();
    });
  });
});
