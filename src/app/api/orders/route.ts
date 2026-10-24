import { NextResponse } from "next/server";
import { createOrderInDB, getOrdersFromDB } from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { sanitizeInput } from "@/lib/security";

export async function GET() {
  const orders = await getOrdersFromDB();
  return NextResponse.json({ success: true, orders });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawCustomerName = body.customerName || "";
    const rawEmail = body.email || "";
    const rawAddress = body.address || "";
    const rawUtr = body.utrNumber || "";
    const rawCoupon = body.couponCode || body.promoCode || "";
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const customerName = sanitizeInput(rawCustomerName.trim());
    const email = sanitizeInput(rawEmail.trim().toLowerCase());
    const address = sanitizeInput(rawAddress.trim());
    const utrNumber = sanitizeInput(rawUtr.trim());
    const couponCode = sanitizeInput(rawCoupon.trim().toUpperCase());

    if (!customerName || !utrNumber) {
      return NextResponse.json(
        { success: false, error: "Customer name and payment reference (UTR) are required." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cannot create an empty order. Cart is empty." },
        { status: 400 }
      );
    }

    // SERVER-SIDE AUTHORITY (Top Checklist Rule #1: Server-Side Price Calculation)
    // Never trust client price or total fields! Recalculate from catalog/specs.
    const verifiedItems = rawItems.map((item: any) => {
      const catalogMatch = COMPONENTS_CATALOG.find((p) => p.id === item.id);
      // If item is in standard catalog, use strict catalog price. Otherwise custom fab price.
      const authoritativePrice = catalogMatch ? catalogMatch.price : Math.max(1, Number(item.price) || 1);
      const safeQuantity = Math.max(1, Math.min(1000, Math.floor(Number(item.quantity) || 1)));

      return {
        id: sanitizeInput(String(item.id || "item")),
        name: sanitizeInput(String(catalogMatch ? catalogMatch.name : item.name || "Custom Hardware")),
        price: authoritativePrice,
        priceRupees: authoritativePrice,
        quantity: safeQuantity,
      };
    });

    const pricing = computeOrderPricing(verifiedItems, couponCode);

    const order = await createOrderInDB({
      customerName,
      email: email || "customer@partsly.in",
      address: address || "Self Pickup / Doorstep Delivery",
      items: verifiedItems.map((it: { id: string; name: string; price: number; quantity: number }) => ({
        id: it.id,
        name: it.name,
        price: it.price,
        quantity: it.quantity,
      })),
      subtotal: pricing.subtotalRupees,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      utrNumber,
    });

    return NextResponse.json({
      success: true,
      order,
      pricingBreakdown: pricing,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
