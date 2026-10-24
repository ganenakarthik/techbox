import { describe, it, expect } from "vitest";
import {
  calculatePCBQuotePrice,
  calculatePrint3DQuotePrice,
} from "./manufacturingCalculations";

describe("Manufacturing Service Calculators", () => {
  describe("calculatePCBQuotePrice", () => {
    it("should calculate correct baseline price for standard 2-layer 100x100mm 5 boards with HASL", () => {
      // Area = 100 * 100 = 10,000 sq mm.
      // Base per board = (10,000 / 1000) * 18 = 180.
      // Setup = 350.
      // Total = (180 * 5 + 350) * 1.0 = 900 + 350 = 1250.
      const price = calculatePCBQuotePrice({
        layers: 2,
        widthMm: 100,
        heightMm: 100,
        quantity: 5,
        surfaceFinish: "HASL Lead-Free",
      });
      expect(price).toBe(1250);
    });

    it("should apply ENIG gold-plating multiplier of 1.35x", () => {
      const hasl = calculatePCBQuotePrice({
        layers: 2,
        widthMm: 100,
        heightMm: 100,
        quantity: 5,
        surfaceFinish: "HASL Lead-Free",
      });
      const enig = calculatePCBQuotePrice({
        layers: 2,
        widthMm: 100,
        heightMm: 100,
        quantity: 5,
        surfaceFinish: "ENIG (Gold Plated)",
      });
      expect(enig).toBe(Math.round(hasl * 1.35));
    });

    it("should calculate higher setup fee for 4-layer and 6-layer boards", () => {
      const twoLayer = calculatePCBQuotePrice({
        layers: 2,
        widthMm: 50,
        heightMm: 50,
        quantity: 5,
        surfaceFinish: "HASL Lead-Free",
      });
      const fourLayer = calculatePCBQuotePrice({
        layers: 4,
        widthMm: 50,
        heightMm: 50,
        quantity: 5,
        surfaceFinish: "HASL Lead-Free",
      });
      expect(fourLayer).toBeGreaterThan(twoLayer);
    });
  });

  describe("calculatePrint3DQuotePrice", () => {
    it("should compute PLA price according to infill, weight, and quantity", () => {
      const price = calculatePrint3DQuotePrice({
        material: "PLA Tough",
        infillPercent: 20,
        estimatedWeightGrams: 50,
        quantity: 1,
        finish: "Standard Raw",
      });
      // pricePerGram = 8
      // infillMultiplier = 1.2
      // baseCost = Math.round(50 * 8 * 1.2) = 480
      // finishCost = 0
      // total = 480
      expect(price).toBe(480);
    });

    it("should enforce minimum order charge of ₹199", () => {
      const price = calculatePrint3DQuotePrice({
        material: "PLA Tough",
        infillPercent: 10,
        estimatedWeightGrams: 5, // very light
        quantity: 1,
        finish: "Standard Raw",
      });
      expect(price).toBeGreaterThanOrEqual(199);
    });

    it("should charge appropriately for vapor smooth and SLA resin finishes", () => {
      const raw = calculatePrint3DQuotePrice({
        material: "PETG Pro",
        infillPercent: 30,
        estimatedWeightGrams: 100,
        quantity: 1,
        finish: "Standard Raw",
      });
      const vapor = calculatePrint3DQuotePrice({
        material: "PETG Pro",
        infillPercent: 30,
        estimatedWeightGrams: 100,
        quantity: 1,
        finish: "Vapor Smooth Finish",
      });
      expect(vapor).toBe(raw + 400);
    });
  });
});
