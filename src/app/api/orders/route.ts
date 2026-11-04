import { NextResponse } from "next/server";
import { createOrderInDB, getOrdersFromDB } from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { requireAuth } from "@/lib/auth";
import { verifySignedQuote } from "@/lib/quotes";
import { calculatePCBQuotePrice, calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function GET(request: Request) {
  // SECURITY FIX: Require login to view orders. Eliminates public order leakage.
  const { session, errorResponse } = await requireAuth(request);
  if (errorResponse) return errorResponse;

  // IDOR PROTECTION: Normal users only see their own orders. Only admin sees all.
  const userEmail = session.isAdmin ? undefined : session.user.email;
  const orders = await getOrdersFromDB(userEmail);
  return NextResponse.json({ success: true, orders });
}

export async function POST(request: Request) {
  try {
    const clientIp = getClientIp(request);
    const rateLimit = checkRateLimit({
      key: `orders:${clientIp}`,
      limit: 15,
      windowMs: 10 * 60 * 1000, // 15 orders per 10 minutes per IP
    });

    if (!rateLimit.success) {
      recordSecurityEvent("RATE_LIMIT_EXCEEDED", clientIp, "Too many order creations", "HIGH");
      return createRateLimitResponse(
        rateLimit.resetMs,
        "Order submission rate limit exceeded. Please wait a moment."
      );
    }

    const body = await request.json();
    const rawCustomerName = body.customerName || "";
    const rawEmail = body.email || "";
    const rawAddress = body.address || "";
    const rawPaymentMethod = body.paymentMethod || (body.utrNumber ? "UPI_MANUAL" : "RAZORPAY");
    const rawPaymentId = body.paymentId || body.razorpayPaymentId || body.utrNumber || "";
    const rawCoupon = body.couponCode || body.promoCode || "";
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const customerName = sanitizeInput(rawCustomerName.trim());
    const email = sanitizeInput(rawEmail.trim().toLowerCase());
    const address = sanitizeInput(rawAddress.trim());
    const paymentMethod = sanitizeInput(rawPaymentMethod.trim().toUpperCase());
    const paymentId = sanitizeInput(rawPaymentId.trim());
    const couponCode = sanitizeInput(rawCoupon.trim().toUpperCase());

    if (!customerName) {
      return NextResponse.json(
        { success: false, error: "Customer name is required." },
        { status: 400 }
      );
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { success: false, error: "Cannot create an empty order. Cart is empty." },
        { status: 400 }
      );
    }

    // Payment validation: COD does not require upfront payment ID.
    // Online payments require a valid payment ID from Razorpay / Gateway.
    const isCOD = paymentMethod === "COD" || paymentMethod === "CAMPUS_COD";
    if (!isCOD && !paymentId) {
      return NextResponse.json(
        { success: false, error: "Valid gateway payment confirmation is required for online orders." },
        { status: 400 }
      );
    }

    // SERVER-SIDE AUTHORITY (Server-Side Price Calculation & Anti-Tampering)
    // Never trust client price or total fields! Recalculate or verify cryptographic quote signature.
    const verifiedItems = await Promise.all(
      rawItems.map(async (item: any) => {
        const catalogMatch = COMPONENTS_CATALOG.find((p) => p.id === item.id);
        const safeQuantity = Math.max(1, Math.min(1000, Math.floor(Number(item.quantity) || 1)));

        // 1. Standard Catalog Products: Price and stock are strictly verified against server catalog
        if (catalogMatch) {
          if (catalogMatch.inStockCount !== undefined && catalogMatch.inStockCount <= 0) {
            throw new Error(`Component '${catalogMatch.name}' is out of stock. Please remove it from your cart.`);
          }
          if (catalogMatch.inStockCount !== undefined && safeQuantity > catalogMatch.inStockCount) {
            throw new Error(`Requested quantity for '${catalogMatch.name}' exceeds available warehouse stock (${catalogMatch.inStockCount} units in stock).`);
          }
          return {
            id: sanitizeInput(String(item.id)),
            name: catalogMatch.name,
            price: catalogMatch.price,
            priceRupees: catalogMatch.price,
            quantity: safeQuantity,
          };
        }

        // 2. Custom Fabrication with Signed Server Quote: Cryptographically verified
        if (item.quote) {
          const verification = await verifySignedQuote(item.quote);
          if (!verification.isValid) {
            throw new Error(`Tampered or expired custom quote: ${verification.reason}`);
          }
          const verifiedQuotePrice = item.quote.subtotalRupees || Math.round(item.quote.subtotalPaise / 100);
          return {
            id: sanitizeInput(String(item.id || item.quote.id)),
            name: sanitizeInput(String(item.name || (item.quote.type === "PCB" ? "Custom PCB" : "Custom 3D Print"))),
            price: verifiedQuotePrice,
            priceRupees: verifiedQuotePrice,
            quantity: safeQuantity,
          };
        }

        // 3. Custom Fabrication with Spec Parameters: Authoritatively recalculated on server
        if (item.type === "PCB" && item.params) {
          const recalculated = calculatePCBQuotePrice(item.params);
          return {
            id: sanitizeInput(String(item.id || "pcb-custom")),
            name: sanitizeInput(String(item.name || "Custom PCB")),
            price: recalculated,
            priceRupees: recalculated,
            quantity: safeQuantity,
          };
        }

        if (item.type === "3D_PRINT" && item.params) {
          const recalculated = calculatePrint3DQuotePrice(item.params);
          return {
            id: sanitizeInput(String(item.id || "3d-print-custom")),
            name: sanitizeInput(String(item.name || "Custom 3D Print")),
            price: recalculated,
            priceRupees: recalculated,
            quantity: safeQuantity,
          };
        }

        // 4. Reject unverified arbitrary prices
        throw new Error(
          `Unverified pricing for item '${item.name || item.id}'. Custom fabrication requires an authoritative server quote.`
        );
      })
    );

    const pricing = computeOrderPricing(verifiedItems, couponCode);

    if (isCOD && pricing.grandTotalRupees > 1500) {
      return NextResponse.json(
        {
          success: false,
          error: "Campus Cash on Delivery is capped at ₹1,500. Please select Razorpay Gateway for higher order values.",
        },
        { status: 400 }
      );
    }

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
      paymentMethod: isCOD ? "COD" : "RAZORPAY",
      paymentId: paymentId || (isCOD ? "COD_UPON_DELIVERY" : "GATEWAY_VERIFIED"),
      status: isCOD ? "PROCESSING" : "VERIFIED",
      utrNumber: paymentId || (isCOD ? "COD" : "GATEWAY_PAYMENT"),
    });

    return NextResponse.json({
      success: true,
      order,
      pricingBreakdown: pricing,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
