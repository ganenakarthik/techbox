/**
 * Industrial Manufacturing Price Estimation Engine
 * Used for PCB Prototype Quotes & 3D Printing Slicing calculations
 */

export interface PCBQuoteConfig {
  layers: number;
  widthMm: number;
  heightMm: number;
  quantity: number;
  surfaceFinish: string;
}

export function calculatePCBQuotePrice(config: PCBQuoteConfig): number {
  const { layers, widthMm, heightMm, quantity, surfaceFinish } = config;
  const areaSqMm = Math.max(10, widthMm) * Math.max(10, heightMm);
  const layerRate = layers === 1 ? 12 : layers === 2 ? 18 : layers === 4 ? 35 : 65;
  const basePricePerBoard = (areaSqMm / 1000) * layerRate;
  const setupFee = layers > 2 ? 800 : 350;
  const finishMultiplier = surfaceFinish.includes("ENIG") ? 1.35 : 1.0;
  return Math.round((basePricePerBoard * Math.max(1, quantity) + setupFee) * finishMultiplier);
}

export interface Print3DQuoteConfig {
  material: string;
  infillPercent: number;
  estimatedWeightGrams: number;
  quantity: number;
  finish: string;
}

export function calculatePrint3DQuotePrice(config: Print3DQuoteConfig): number {
  const { material, infillPercent, estimatedWeightGrams, quantity, finish } = config;
  const pricePerGram =
    material === "PLA Tough"
      ? 8
      : material === "PETG Pro"
      ? 12
      : material === "ABS Heat Resistant"
      ? 14
      : 28; // SLA resin

  const infillMultiplier = 1 + Math.max(10, Math.min(100, infillPercent)) / 100;
  const finishCost =
    finish === "Sanded & Polished" ? 250 : finish === "Vapor Smooth Finish" ? 400 : 0;

  const baseCost = Math.round(Math.max(5, estimatedWeightGrams) * pricePerGram * infillMultiplier);
  return Math.max(199, (baseCost + finishCost) * Math.max(1, quantity));
}
