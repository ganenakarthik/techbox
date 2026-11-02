import { describe, it, expect } from "vitest";
import { queryRexAgent, REX_PROJECT_KITS } from "./rexAiBrain";

describe("Rex AI Brain - Offline Hardware AI Agent", () => {
  it("returns default friendly greeting when query is empty", () => {
    const res = queryRexAgent("");
    expect(res.reply).toContain("Rex");
    expect(res.reply).toContain("Captain");
    expect(res.suggestions.length).toBeGreaterThan(0);
  });

  it("handles direct 'hi rex' greeting with warm co-pilot response", () => {
    const res = queryRexAgent("hi rex");
    expect(res.reply).toContain("Captain");
    expect(res.reply).toContain("All systems green");
    expect(res.suggestions.length).toBeGreaterThan(0);
  });

  it("handles direct 'hello' greeting", () => {
    const res = queryRexAgent("hello");
    expect(res.reply).toContain("Captain");
    expect(res.reply).toContain("Rex here, on deck");
  });

  it("handles Rex identity and persona questions calling user Captain", () => {
    const res = queryRexAgent("who are you and how do you speak?");
    expect(res.reply).toContain("Captain");
    expect(res.reply).toContain("Zero Magic Smoke Guarantee");
    expect(res.suggestions.length).toBeGreaterThan(0);
  });

  it("answers cart and coupon doubts (PARTSLY10)", () => {
    const res = queryRexAgent("how does cart coupon work?");
    expect(res.reply).toContain("PARTSLY10");
    expect(res.reply).toContain("10%");
    expect(res.reply).toContain("Captain");
  });

  it("answers shipping and campus delivery doubts", () => {
    const res = queryRexAgent("how fast is campus delivery shipping?");
    expect(res.reply).toContain("Campus Hub Express");
    expect(res.reply).toContain("45 - 60 Minutes");
    expect(res.reply).toContain("Captain");
  });

  it("answers payments and UPI doubts", () => {
    const res = queryRexAgent("can i pay with upi qr code?");
    expect(res.reply).toContain("UPI QR Code");
    expect(res.reply).toContain("partsly@icici");
  });

  it("answers return and defective replacement doubts", () => {
    const res = queryRexAgent("what if my component is defective or doa?");
    expect(res.reply).toContain("7-Day Hassle-Free Replacement");
    expect(res.reply).toContain("Dead-On-Arrival");
  });

  it("answers GST invoice questions for college reimbursements", () => {
    const res = queryRexAgent("can i get a gst invoice for lab reimbursement?");
    expect(res.reply).toContain("GST-compliant");
    expect(res.reply).toContain("HSN");
  });

  it("triggers pinout visualizer and table for ESP32 wiring requests", () => {
    const res = queryRexAgent("show me ESP32 pinout and wiring for oled and bme280");
    expect(res.showPinout).toBe(true);
    expect(res.boardName).toContain("ESP32");
    expect(res.pinoutTable).toBeDefined();
    expect(res.pinoutTable?.length).toBeGreaterThan(0);
    expect(res.codeSnippet).toBeDefined();
    expect(res.codeSnippet?.code).toContain("Wire.begin(21, 22)");
  });

  it("returns BOM kit and 1-click cart payload for robot rover project", () => {
    const res = queryRexAgent("I want to build an obstacle robot rover");
    expect(res.bomKit).toBeDefined();
    expect(res.bomKit?.id).toBe("obstacle-avoiding-robot");
    expect(res.bomKit?.components.length).toBeGreaterThan(0);
    expect(res.reply).toContain("Bill of Materials");
  });

  it("returns BOM kit for smart plant watering", () => {
    const res = queryRexAgent("build smart plant watering system");
    expect(res.bomKit).toBeDefined();
    expect(res.bomKit?.id).toBe("smart-plant-guardian");
    expect(res.bomKit?.price).toBe(549);
  });

  it("diagnoses ESP32 brownout error with capacitor advice", () => {
    const res = queryRexAgent("why is my esp32 resetting with brownout detector was triggered");
    expect(res.reply).toContain("Brownout Detector was triggered");
    expect(res.reply).toContain("100µF to 470µF");
    expect(res.reply).toContain("capacitor");
  });

  it("diagnoses bootloader upload timeout error", () => {
    const res = queryRexAgent("fatal error timed out waiting for packet header during upload");
    expect(res.reply).toContain("Timed out waiting for packet header");
    expect(res.reply).toContain("BOOT button");
  });

  it("diagnoses 5V to 3.3V logic level shifting safely", () => {
    const res = queryRexAgent("how to do 5v to 3.3v logic level shift for sensor");
    expect(res.reply).toContain("NOT 5V tolerant");
    expect(res.reply).toContain("Resistor Divider");
    expect(res.reply).toContain("1kΩ");
  });

  it("generates production-ready Arduino firmware", () => {
    const res = queryRexAgent("generate arduino code sketch for esp32 sensor reading");
    expect(res.codeSnippet).toBeDefined();
    expect(res.codeSnippet?.filename).toBe("rex_hardware_driver.ino");
    expect(res.codeSnippet?.code).toContain("setup()");
    expect(res.codeSnippet?.code).toContain("loop()");
  });

  it("answers price comparison for 'raspi in u r web and outside market' accurately", () => {
    const res = queryRexAgent("what is current price of raspi in u r web and outside market?");
    expect(res.reply).toContain("Price Intelligence Report, Captain!");
    expect(res.reply).toContain("Raspberry Pi");
    expect(res.reply).toContain("Partsly Price");
    expect(res.reply).toContain("Outside Market MRP");
    expect(res.reply).toContain("You Save");
    expect(res.products).toBeDefined();
    expect(res.products?.length).toBeGreaterThan(0);
  });

  it("searches catalog for components matching keyword", () => {
    const res = queryRexAgent("oled display");
    expect(res.products).toBeDefined();
    expect(res.products?.length).toBeGreaterThan(0);
  });
});
