/**
 * Currency & Money Engine for Partsly
 * Architectural Rule A4: Money stored as integers (paise), never floating-point numbers.
 * ₹1.00 = 100 paise. Prevents floating point rounding errors in financial transactions.
 */

export interface PricingBreakdown {
  subtotalPaise: number;
  discountPaise: number;
  taxablePaise: number;
  gstPaise: number; // 18% GST
  cgstPaise: number; // 9% Central GST
  sgstPaise: number; // 9% State GST
  shippingPaise: number; // ₹49 under ₹999, Free at ₹999+
  grandTotalPaise: number;
  // Rupee amounts for UI representation
  subtotalRupees: number;
  discountRupees: number;
  taxableRupees: number;
  gstRupees: number;
  shippingRupees: number;
  grandTotalRupees: number;
}

/**
 * Converts Indian Rupees to integer paise.
 */
export function rupeesToPaise(rupees: number): number {
  return Math.round(Number(rupees) * 100);
}

/**
 * Converts integer paise to Indian Rupees with 2 decimal precision.
 */
export function paiseToRupees(paise: number): number {
  return Number((paise / 100).toFixed(2));
}

/**
 * Formats integer paise into Indian Rupee string (e.g. "₹1,499.00" or "₹249")
 */
export function formatPaise(paise: number, includeDecimals = false): string {
  const rupees = paise / 100;
  if (!includeDecimals && Number.isInteger(rupees)) {
    return `₹${rupees.toLocaleString("en-IN")}`;
  }
  return `₹${rupees.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Server-Side Authority: Computes 100% accurate price breakdown in integer paise
 */
export function computeOrderPricing(
  items: Array<{ priceRupees: number; quantity: number }>,
  couponCode?: string | null
): PricingBreakdown {
  // 1. Calculate Subtotal in Paise
  const subtotalPaise = items.reduce((sum, item) => {
    const unitPaise = rupeesToPaise(item.priceRupees);
    return sum + unitPaise * Math.max(1, Math.floor(item.quantity));
  }, 0);

  // 2. Coupon Validation & Discount in Paise
  let discountPercentage = 0;
  let fixedDiscountPaise = 0;
  let maxDiscountPaise: number | null = null;
  const cleanCoupon = (couponCode || "").trim().toUpperCase();
  if (cleanCoupon === "PARTSLY10" || cleanCoupon === "WELCOME10" || cleanCoupon === "MAKER10") {
    // 10% off on orders >= ₹499 (49,900 paise), capped at ₹500 (50,000 paise)
    if (subtotalPaise >= 49900) {
      discountPercentage = 10;
      maxDiscountPaise = 50000;
    }
  } else if (cleanCoupon === "PARTSLY20") {
    discountPercentage = 20;
  } else if (cleanCoupon === "VIP200" || cleanCoupon === "WELCOME200" || cleanCoupon === "LAUNCH200") {
    // ₹200 launch VIP voucher (min subtotal ₹499 = 49,900 paise)
    if (subtotalPaise >= 49900) {
      fixedDiscountPaise = 20000; // ₹200 = 20,000 paise
    }
  }

  const rawDiscountPaise =
    fixedDiscountPaise > 0
      ? Math.min(subtotalPaise, fixedDiscountPaise)
      : Math.round((subtotalPaise * discountPercentage) / 100);
  const discountPaise =
    maxDiscountPaise !== null ? Math.min(rawDiscountPaise, maxDiscountPaise) : rawDiscountPaise;
  const netItemsPaise = Math.max(0, subtotalPaise - discountPaise);

  // 3. GST Calculation (18% inclusive in catalog MRP prices)
  // Taxable base = netItems / 1.18. GST is ALREADY included in netItemsPaise!
  const taxablePaise = Math.round(netItemsPaise / 1.18);
  const gstPaise = netItemsPaise - taxablePaise;
  const cgstPaise = Math.round(gstPaise / 2);
  const sgstPaise = gstPaise - cgstPaise;

  // 4. Flat Shipping Calculation (₹100 = 10,000 paise)
  const STANDARD_SHIPPING_FEE_PAISE = 10000; // ₹100
  const shippingPaise = netItemsPaise === 0 ? 0 : STANDARD_SHIPPING_FEE_PAISE;

  // 5. Grand Total in Paise = Net Items Total + Shipping Fee (No double GST charging)
  const grandTotalPaise = netItemsPaise + shippingPaise;

  return {
    subtotalPaise,
    discountPaise,
    taxablePaise,
    gstPaise,
    cgstPaise,
    sgstPaise,
    shippingPaise,
    grandTotalPaise,
    subtotalRupees: paiseToRupees(subtotalPaise),
    discountRupees: paiseToRupees(discountPaise),
    taxableRupees: paiseToRupees(taxablePaise),
    gstRupees: paiseToRupees(gstPaise),
    shippingRupees: paiseToRupees(shippingPaise),
    grandTotalRupees: paiseToRupees(grandTotalPaise),
  };
}
