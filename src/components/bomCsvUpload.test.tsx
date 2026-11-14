import { describe, it, expect } from "vitest";
import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { BOMSourcingTool, getBOMItemFallbackImage } from "./BOMSourcingTool";
import { CartProvider } from "@/context/CartContext";
import fs from "fs";

describe("BOM CSV Upload & Parsing Integrity", () => {
  it("resolves domain-appropriate fallback images and NEVER defaults to Arduino Uno", () => {
    const batteryImg = getBOMItemFallbackImage("18650-2600MAH", "18650 Li-ion cell 3.7V");
    expect(batteryImg).toContain("18650");
    expect(batteryImg).not.toContain("arduino-uno");

    const motorImg = getBOMItemFallbackImage("DC-GEAR-MOTOR-12V-ENC", "12V geared DC motor");
    expect(motorImg).toContain("gearmotor");
    expect(motorImg).not.toContain("arduino-uno");

    const sensorImg = getBOMItemFallbackImage("SOILMOISTURE-CAP-V1.2", "Capacitive soil moisture sensor");
    expect(sensorImg).toContain("dht22");
    expect(sensorImg).not.toContain("arduino-uno");

    const enclosureImg = getBOMItemFallbackImage("ENCLOSURE-IP65-200X150X90", "IP65 ABS waterproof enclosure");
    expect(enclosureImg).toContain("enclosure");
    expect(enclosureImg).not.toContain("arduino-uno");
  });

  it("accurately parses agrirover_partsly_upload.csv with 0 spec-as-quantity corruption and strictly realistic pricing", async () => {
    const csvContent = fs.readFileSync("C:/Users/ganen/Downloads/agrirover_partsly_upload.csv", "utf8");

    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    expect(fileInput).toBeDefined();

    const fakeFile = new File([csvContent], "agrirover_partsly_upload.csv", { type: "text/csv" });
    fireEvent.change(fileInput, { target: { files: [fakeFile] } });

    await waitFor(() => {
      // 18650 quantity must be 6, NOT 18650!
      expect(screen.getByText("18650-2600MAH")).toBeDefined();
    });

    // Check that 18650 is NOT rendered as quantity 18650
    expect(screen.queryByText("18650 Total Units")).toBeNull();
    expect(screen.queryByText(/19000 Total Units/i)).toBeNull();

    // Verify correct total units is 52
    expect(screen.getByText(/34 Line Items • 52 Total Units/i)).toBeDefined();

    // Verify BTS7960, LM2596, ESP32-DEVKIT-V1 are in table
    expect(screen.getByText("BTS7960")).toBeDefined();
    expect(screen.getByText("LM2596")).toBeDefined();
    expect(screen.getByText("ESP32-DEVKIT-V1")).toBeDefined();

    // Verify wheels are NOT matched to Raspberry Pi 4 (which blew up the bill to 43k!)
    expect(screen.queryByText(/Raspberry Pi 4 Model B/i)).toBeNull();

    // Verify realistic total estimate of ~₹23,757 instead of inflated ₹43,490
    expect(screen.getAllByText(/23,757|24,183/).length).toBeGreaterThanOrEqual(1);

    // Verify Value Engineering Advisor card appears and offers Prototype savings
    expect(screen.getByText(/Hardware Value Engineering • Prototype Advisor/i)).toBeDefined();
    expect(screen.getByText(/10,875/i)).toBeDefined();
  });

  it("supports switching to other hardware project blueprints like Autonomous Drone and Robotic Arm", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    // Switch to Quadcopter Drone blueprint
    const droneBtn = screen.getByText("Autonomous FPV Drone");
    fireEvent.click(droneBtn);

    await waitFor(() => {
      expect(screen.getByText("F450-FRAME-KIT")).toBeDefined();
      expect(screen.getByText("A2212-1000KV")).toBeDefined();
      expect(screen.getByText("FLYSKY-FS-I6X")).toBeDefined();
    });

    // Switch to 6-DOF Robotic Arm blueprint
    const armBtn = screen.getByText("6-DOF Robotic Arm");
    fireEvent.click(armBtn);

    await waitFor(() => {
      expect(screen.getByText("6DOF-ARM-MECHANICAL-KIT")).toBeDefined();
      expect(screen.getByText("ARDUINO-UNO-R3")).toBeDefined();
      expect(screen.getByText("PCA9685-16CH")).toBeDefined();
    });
  });

  it("enables 1-click Prototype filter mode to strip optional add-ons and lower budget", async () => {
    render(
      <CartProvider>
        <BOMSourcingTool />
      </CartProvider>
    );

    // Load Agrirover blueprint
    const agriBtn = screen.getByText("Agrirover Farm Robot");
    fireEvent.click(agriBtn);

    await waitFor(() => {
      expect(screen.getByText("NPK-RS485-3IN1")).toBeDefined();
    });

    // Switch to Core Prototype view mode using the filter tab button
    const protoBtn = screen.getByRole("button", { name: /⚡ Core Prototype/i });
    fireEvent.click(protoBtn);

    // NPK probe, SIM7600, etc. should be filtered out from the table view
    await waitFor(() => {
      expect(screen.queryByText("NPK-RS485-3IN1")).toBeNull();
      expect(screen.queryByText("PH-PROBE-ANALOG")).toBeNull();
      // Core essentials remain visible
      expect(screen.getByText("ESP32-DEVKIT-V1")).toBeDefined();
      expect(screen.getByText("BTS7960")).toBeDefined();
    });
  });
});
