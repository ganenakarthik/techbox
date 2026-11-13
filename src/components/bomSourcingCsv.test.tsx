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
});
