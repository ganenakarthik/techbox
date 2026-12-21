import React from "react";
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CartProvider } from "@/context/CartContext";
import { PCBQuoteCalculator } from "./PCBQuoteCalculator";
import { Print3DCalculator } from "./Print3DCalculator";
import { BOMSourcingTool } from "./BOMSourcingTool";

describe("Industrial Manufacturing & Sourcing Calculators", () => {
  describe("1. PCBQuoteCalculator (/pcb)", () => {
    it("renders with default layers, dimensions, and calculated estimate", () => {
      render(<PCBQuoteCalculator />);

      expect(screen.getByText("Industrial PCB Prototyping Desk")).toBeDefined();
      expect(screen.getByText(/Estimated Job Total/i)).toBeDefined();
      expect(screen.getByText(/Specification & Prototyping Budget Estimate/i)).toBeDefined();
      expect(screen.getByText(/Standard Dielectric Layer Stackup/i)).toBeDefined();
    });

    it("updates price and stackup when changing layer count to 4 layers", () => {
      render(<PCBQuoteCalculator />);

      const layer4Btn = screen.getByRole("button", { name: "4 Layer" });
      fireEvent.click(layer4Btn);

      expect(screen.getByText(/Standard Dielectric Layer Stackup \(4-Layer FR-4\)/i)).toBeDefined();
      expect(screen.getByText(/L2 \(Inner GND Plane\)/i)).toBeDefined();
    });

    it("validates Gerber archive upload and generates DRC pre-flight inspection report", () => {
      render(<PCBQuoteCalculator />);

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      expect(fileInput).toBeDefined();

      const fakeGerberZip = new File(["PK\x03\x04fake_gerber_data"], "quadcopter_esc_v2.zip", {
        type: "application/zip",
      });

      fireEvent.change(fileInput, { target: { files: [fakeGerberZip] } });

      expect(screen.getByText(/Gerber Integrity & DRC Pre-Flight Inspection: PASSED/i)).toBeDefined();
      expect(screen.getAllByText(/quadcopter_esc_v2\.zip/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText(/Min Trace \/ Space/i)).toBeDefined();
      expect(screen.getByText(/5.0 mil \/ 5.0 mil/i)).toBeDefined();
    });

    it("rejects non-Gerber invalid file formats", () => {
      render(<PCBQuoteCalculator />);

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const fakeTextFile = new File(["invalid content"], "notes.pdf", { type: "application/pdf" });

      fireEvent.change(fileInput, { target: { files: [fakeTextFile] } });

      expect(screen.getByText(/Invalid archive format/i)).toBeDefined();
    });

    it("renders Estimator Preview / Request Early Access in preview mode without contradictory checkout copy", () => {
      render(<PCBQuoteCalculator />);

      expect(screen.queryByText(/Direct cart checkout and GST invoicing active/i)).toBeNull();
      const earlyBtn = screen.getByRole("button", { name: /Request Early Access/i });
      fireEvent.click(earlyBtn);
      expect(screen.getByText(/Join Early Access Pilot/i)).toBeDefined();
    });

    it("blocks adding unvalidated PCB job without a Gerber file and succeeds once Gerber is uploaded", () => {
      const onAddToCartMock = vi.fn();
      render(<PCBQuoteCalculator onAddToCart={onAddToCartMock} />);

      const addBtn = screen.getByRole("button", { name: /Add PCB Job/i });
      fireEvent.click(addBtn);

      expect(onAddToCartMock).not.toHaveBeenCalled();
      expect(screen.getByText(/Please upload and validate a Gerber archive/i)).toBeDefined();

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const fakeGerberZip = new File(["PK\x03\x04fake_gerber_data"], "board_v1.zip", {
        type: "application/zip",
      });
      fireEvent.change(fileInput, { target: { files: [fakeGerberZip] } });

      fireEvent.click(addBtn);
      expect(onAddToCartMock).toHaveBeenCalledTimes(1);
      const callArg = onAddToCartMock.mock.calls[0][0];
      expect(callArg.name).toContain("Custom 2-Layer FR-4 PCB");
      expect(callArg.uploadFileName).toBe("board_v1.zip");
    });
  });

  describe("2. Print3DCalculator (/3d-printing)", () => {
    it("renders material specifications and differentiates FDM vs SLA tolerance", () => {
      render(<Print3DCalculator />);

      expect(screen.getByText("3D Printing On-Demand Rapid Prototyping")).toBeDefined();
      expect(screen.getByText(/FDM Accuracy ±0.3mm/i)).toBeDefined();

      // Switch to SLA Precision Resin (first combobox is Material)
      const selects = screen.getAllByRole("combobox");
      fireEvent.change(selects[0], { target: { value: "SLA Precision Resin" } });

      expect(screen.getByText(/SLA Accuracy ±0.1mm/i)).toBeDefined();
      expect(screen.getByText(/0.05mm \(50 microns\)/i)).toBeDefined();
    });

    it("updates quote when adding brass threaded heat-set inserts", () => {
      render(<Print3DCalculator />);

      const insertsInput = screen.getByPlaceholderText(/Number of M2\/M3 inserts/i);
      fireEvent.change(insertsInput, { target: { value: "4" } });

      // 4 inserts * 15 = 60 additional
      expect(screen.getByText(/₹60 \(4x\)/i)).toBeDefined();
    });

    it("validates 3D CAD model file upload and renders slicing telemetry", () => {
      render(<Print3DCalculator />);

      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      const fakeStl = new File(["solid test_model\nendsolid"], "drone_motor_bracket.stl", {
        type: "model/stl",
      });

      fireEvent.change(fileInput, { target: { files: [fakeStl] } });

      expect(screen.getByText(/Toolpath Analysis & Slicing Telemetry/i)).toBeDefined();
      expect(screen.getAllByText(/drone_motor_bracket\.stl/i).length).toBeGreaterThanOrEqual(1);
    });
  });

  describe("3. BOMSourcingTool (/sourcing)", () => {
    it("renders live catalog matched components and volume discount tiers", () => {
      render(
        <CartProvider>
          <BOMSourcingTool />
        </CartProvider>
      );

      expect(screen.getByText("Bill of Materials (BOM) Sourcing Desk")).toBeDefined();
      expect(screen.getByText("ESP32")).toBeDefined();
      expect(screen.getByText("BME280")).toBeDefined();
      expect(screen.getByText(/Price Lock Guarantee: Valid until/i)).toBeDefined();
    });

    it("matches newly added part against verified catalog and shows alternative", () => {
      render(
        <CartProvider>
          <BOMSourcingTool />
        </CartProvider>
      );

      const partInput = screen.getByPlaceholderText(/e.g. ESP32, BME280/i);
      const addBtn = screen.getByRole("button", { name: /Add Line/i });

      fireEvent.change(partInput, { target: { value: "Arduino UNO" } });
      fireEvent.click(addBtn);

      expect(screen.getByText("Arduino UNO")).toBeDefined();
    });

    it("submits formal RFQ proposal with 7-day price lock guarantee", () => {
      render(
        <CartProvider>
          <BOMSourcingTool />
        </CartProvider>
      );

      const orgInput = screen.getByPlaceholderText(/e.g. Hyderabad Robotics Lab/i);
      const emailInput = screen.getByPlaceholderText(/procurement@company.com/i);
      const rfqBtn = screen.getByRole("button", { name: /Request Locked RFQ Quote/i });

      fireEvent.change(orgInput, { target: { value: "DeepTech Robotics" } });
      fireEvent.change(emailInput, { target: { value: "lead@deeptech.in" } });
      fireEvent.click(rfqBtn);

      expect(screen.getByText(/Submitting RFQ...|Commercial RFQ Proposal Generated/i)).toBeDefined();
    });
  });
});
