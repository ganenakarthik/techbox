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

  it("should calculate order pricing with GST 18% inclusive and free shipping above ₹999", () => {
    // 2 x ESP32 @ ₹249 = ₹498 (49,800 paise)
    // 1 x NEMA 17 @ ₹649 = ₹649 (64,900 paise)
    // Subtotal = ₹1147 (114,700 paise) >= ₹999 -> Shipping FREE
    // GST 18% inclusive breakdown: taxable = 97,203 paise, gst = 17,497 paise
    // Grand Total = 114,700 paise (₹1,147.00) - No double-charging GST!
    const breakdown = computeOrderPricing([
      { priceRupees: 249, quantity: 2 },
      { priceRupees: 649, quantity: 1 },
    ]);

    expect(breakdown.subtotalPaise).toBe(114700);
    expect(breakdown.shippingPaise).toBe(0); // Free shipping threshold met
    expect(breakdown.gstPaise).toBe(17497);
    expect(breakdown.cgstPaise + breakdown.sgstPaise).toBe(breakdown.gstPaise);
    expect(breakdown.grandTotalPaise).toBe(114700);
    expect(breakdown.grandTotalRupees).toBe(1147);
  });

  it("should calculate ₹997 subtotal + ₹49 shipping = ₹1,046 with GST inclusive", () => {
    // Exactly matches the user's audit case:
    // Subtotal = ₹997 (99,700 paise) < ₹999
    // Shipping = ₹49 (4,900 paise)
    // Grand Total = ₹997 + ₹49 = ₹1,046 (104,600 paise)
    const breakdown = computeOrderPricing([{ priceRupees: 997, quantity: 1 }]);

    expect(breakdown.subtotalPaise).toBe(99700);
    expect(breakdown.shippingPaise).toBe(4900);
    expect(breakdown.grandTotalPaise).toBe(104600);
    expect(breakdown.grandTotalRupees).toBe(1046);
  });

  it("should apply validated coupon discounts accurately in integer paise", () => {
    // Subtotal = ₹1000 (100,000 paise)
    // Coupon: PARTSLY10 (10% off) -> Discount = 10,000 paise (₹100)
    // Net items = 90,000 paise (₹900) < ₹999 -> Shipping = 4,900 paise (₹49)
    // Grand Total = 90,000 + 4,900 = 94,900 paise (₹949)
    const breakdown = computeOrderPricing([{ priceRupees: 1000, quantity: 1 }], "PARTSLY10");

    expect(breakdown.subtotalPaise).toBe(100000);
    expect(breakdown.discountPaise).toBe(10000);
    expect(breakdown.shippingPaise).toBe(4900);
    expect(breakdown.grandTotalPaise).toBe(94900);
    expect(breakdown.grandTotalRupees).toBe(949);
  });

  it("should cap PARTSLY10 discount at ₹500 on an ₹8,345 cart", () => {
    const breakdown = computeOrderPricing([{ priceRupees: 8345, quantity: 1 }], "PARTSLY10");

    expect(breakdown.subtotalPaise).toBe(834500);
    expect(breakdown.discountPaise).toBe(50000);
    expect(breakdown.discountRupees).toBe(500);
  });

  it("should apply VIP200 flat ₹200 voucher accurately when subtotal meets threshold", () => {
    // Subtotal = ₹600 (60,000 paise) >= ₹499
    // Voucher: VIP200 -> ₹200 off (20,000 paise)
    // Net items = 40,000 paise (₹400) < ₹999 -> Shipping = ₹49 (4,900 paise)
    // Grand Total = 40,000 + 4,900 = 44,900 paise (₹449)
    const breakdown = computeOrderPricing([{ priceRupees: 600, quantity: 1 }], "VIP200");

    expect(breakdown.subtotalPaise).toBe(60000);
    expect(breakdown.discountPaise).toBe(20000);
    expect(breakdown.discountRupees).toBe(200);
    expect(breakdown.shippingPaise).toBe(4900);
    expect(breakdown.grandTotalPaise).toBe(44900);
    expect(breakdown.grandTotalRupees).toBe(449);
  });

  it("should reject VIP200 when subtotal is below minimum threshold of ₹499", () => {
    // Subtotal = ₹300 (30,000 paise) < ₹499 -> 0 discount
    const breakdown = computeOrderPricing([{ priceRupees: 300, quantity: 1 }], "VIP200");

    expect(breakdown.subtotalPaise).toBe(30000);
    expect(breakdown.discountPaise).toBe(0);
    expect(breakdown.discountRupees).toBe(0);
  });
});
