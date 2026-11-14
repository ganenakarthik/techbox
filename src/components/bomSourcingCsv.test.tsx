import { describe, it, expect } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import React from "react";
import { BOMSourcingTool } from "./BOMSourcingTool";
import { CartProvider } from "@/context/CartContext";

describe("BOM Sourcing Tool - Real World CSV Parsing & Cart Protection", () => {
  it("correctly parses Agrirover-style CSV with Item#, Component, Quantity, and Price columns without forcing qty=10", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    // Initial state has 3 sample items
    expect(screen.getByText("ESP32")).toBeDefined();

    // Real Claude/Excel Agrirover CSV
    const csvContent = `Item,Component,Description,Quantity,Unit Cost (INR),Total Cost (INR)
1,ESP32 Development Board,Dual-core 30-pin microcontroller with WiFi and BLE,2,450,900
2,NEMA 17 Stepper Motor,High torque bipolar stepper motor 12V,4,480,1920
3,LM2596 DC-DC Buck Converter,Step-down voltage regulator module 3A,1,110,110`;

    const file = new File([csvContent], "Agrirover_detailed.csv", { type: "text/csv" });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    expect(fileInput).toBeDefined();

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      // Replaced sample BOM with uploaded file
      expect(screen.getByText(/Successfully parsed "Agrirover_detailed.csv"/i)).toBeDefined();
      expect(screen.getByText("ESP32 Development Board")).toBeDefined();
      expect(screen.getByText("NEMA 17 Stepper Motor")).toBeDefined();
      expect(screen.getByText("LM2596 DC-DC Buck Converter")).toBeDefined();
      // Quantities should be exact (2, 4, 1), NOT default 10!
      expect(screen.getByText("2")).toBeDefined();
      expect(screen.getByText("4")).toBeDefined();
      expect(screen.getByText("1")).toBeDefined();
    });
  });

  it("handles KiCad/Altium style CSV with Reference, Value, Footprint, Qty", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    const kicadCsv = `Reference,Value,Footprint,Qty
U1,ESP32,Module:ESP32-WROOM-32,3
U2,BME280,Package_LGA:LGA-8,5
D1,LED_Red,LED_SMD:LED_0805,12`;

    const file = new File([kicadCsv], "kicad_bom.csv", { type: "text/csv" });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText(/Successfully parsed "kicad_bom.csv"/i)).toBeDefined();
      expect(screen.getByText("ESP32")).toBeDefined();
      expect(screen.getByText("BME280")).toBeDefined();
      expect(screen.getByText("LED_Red")).toBeDefined();
    });
  });

  it("handles CSV with commas inside quoted fields without breaking columns", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    const quotedCsv = `MPN,Description,Quantity,Price
"ESP32-S3","Dual-core, 2.4 GHz Wi-Fi, BLE 5.0",8,520
"L298N","Dual H-Bridge, 2A per channel",6,160`;

    const file = new File([quotedCsv], "quoted_parts.csv", { type: "text/csv" });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText("ESP32-S3")).toBeDefined();
      expect(screen.getByText("Dual-core, 2.4 GHz Wi-Fi, BLE 5.0")).toBeDefined();
      expect(screen.getByText("8")).toBeDefined();
    });
  });

  it("prevents 18650 and 43A spec numbers from becoming quantities and strictly excludes custom chassis from cart", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    const problemCsv = `Part,Quantity,Description,Price
18650-2600MAH,6,18650 Li-ion cell 2600mAh,150
BTS7960,2,43A dual H-bridge motor driver,380
4WD-CHASSIS-KIT,1,4WD rover chassis kit aluminium,1800`;

    const file = new File([problemCsv], "agrirover_problem.csv", { type: "text/csv" });
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;

    fireEvent.change(fileInput, { target: { files: [file] } });

    await waitFor(() => {
      expect(screen.getByText("18650-2600MAH")).toBeDefined();
      expect(screen.getByText("BTS7960")).toBeDefined();
      expect(screen.getByText("4WD-CHASSIS-KIT")).toBeDefined();
    });

    // Quantities must be 6, 2, 1 — NEVER 18650 or 43!
    expect(screen.queryByText("18650")).toBeNull(); // Should not exist as a quantity element
    expect(screen.getByText("6")).toBeDefined();
    expect(screen.getByText("2")).toBeDefined();

    // Verify RFQ routing button is rendered for custom lines
    expect(screen.getByText(/Request Wholesale RFQ for 1 Custom Lines/i)).toBeDefined();

    // Verify In-Stock button is rendered for verified lines only
    const addInStockBtn = screen.getByRole("button", { name: /Add All 2 In-Stock Lines/i });
    expect(addInStockBtn).toBeDefined();

    // Fire add in stock
    fireEvent.click(addInStockBtn);

    // Should indicate 2 in-stock parts added
    await waitFor(() => {
      expect(screen.getByText(/Added 2 In-Stock Parts to Cart/i)).toBeDefined();
    });
  });
});
