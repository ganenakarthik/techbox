import { describe, it, expect } from "vitest";
import {
  rupeesToPaise,
  paiseToRupees,
  formatPaise,
  computeOrderPricing,
} from "./money";

describe("Money & Currency Engine (Rule A4: Integer Paise Arithmetic)", () => {
  it("should convert Rupees to Paise accurately without floating point leaks", () => {
    expect(rupeesToPaise(249)).toBe(24900);
    expect(rupeesToPaise(49.5)).toBe(4950);
    expect(rupeesToPaise(0)).toBe(0);
    expect(rupeesToPaise(1353.48)).toBe(135348);
  });

  it("should convert Paise to Rupees accurately", () => {
    expect(paiseToRupees(24900)).toBe(249);
    expect(paiseToRupees(4950)).toBe(49.5);
    expect(paiseToRupees(0)).toBe(0);
  });

  it("should format Paise as currency string", () => {
    expect(formatPaise(24900)).toBe("₹249");
    expect(formatPaise(99900)).toBe("₹999");
    expect(formatPaise(125050, true)).toBe("₹1,250.50");
  });

  it("should calculate order pricing with GST 18% and free shipping above ₹999", () => {
    // 2 x ESP32 @ ₹249 = ₹498 (49,800 paise)
    // 1 x NEMA 17 @ ₹649 = ₹649 (64,900 paise)
    // Subtotal = ₹1147 (114,700 paise) >= ₹999 -> Shipping FREE
    // GST 18% of 1147 = 206.46 -> 20646 paise (₹206.46)
    // Grand Total = 114700 + 20646 = 135346 paise (₹1353.46)
    const breakdown = computeOrderPricing([
      { priceRupees: 249, quantity: 2 },
      { priceRupees: 649, quantity: 1 },
    ]);

    expect(breakdown.subtotalPaise).toBe(114700);
    expect(breakdown.shippingPaise).toBe(0); // Free shipping threshold met
    expect(breakdown.gstPaise).toBe(20646);
    expect(breakdown.cgstPaise + breakdown.sgstPaise).toBe(breakdown.gstPaise);
    expect(breakdown.grandTotalPaise).toBe(135346);
  });

  it("should apply ₹49 shipping fee when subtotal is below ₹999", () => {
    // 1 x ESP32 @ ₹249 = ₹249 (24,900 paise) < ₹999
    // Shipping = ₹49 (4,900 paise)
    // GST 18% of 249 = 4482 paise (₹44.82)
    // Total = 24900 + 4482 + 4900 = 34282 paise (₹342.82)
    const breakdown = computeOrderPricing([{ priceRupees: 249, quantity: 1 }]);

    expect(breakdown.subtotalPaise).toBe(24900);
    expect(breakdown.shippingPaise).toBe(4900);
    expect(breakdown.gstPaise).toBe(4482);
    expect(breakdown.grandTotalPaise).toBe(34282);
  });

  it("should apply validated coupon discounts accurately in integer paise", () => {
    // Subtotal = ₹1000 (100,000 paise)
    // Coupon: PARTSLY10 (10% off) -> Discount = 10,000 paise (₹100)
    // Taxable = 90,000 paise (₹900) < ₹999 -> Shipping = 4,900 paise (₹49)
    // GST 18% of 900 = 16,200 paise (₹162)
    // Grand Total = 90,000 + 16,200 + 4,900 = 111,100 paise (₹1,111)
    const breakdown = computeOrderPricing([{ priceRupees: 1000, quantity: 1 }], "PARTSLY10");

    expect(breakdown.subtotalPaise).toBe(100000);
    expect(breakdown.discountPaise).toBe(10000);
    expect(breakdown.taxablePaise).toBe(90000);
    expect(breakdown.gstPaise).toBe(16200);
    expect(breakdown.shippingPaise).toBe(4900);
    expect(breakdown.grandTotalPaise).toBe(111100);
  });
});
