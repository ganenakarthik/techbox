import { NextResponse } from "next/server";
import crypto from "crypto";
import { createOrderInDB, getOrdersFromDB } from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { requireAuth, getSessionUser } from "@/lib/auth";
import { verifySignedQuote, isQuoteUsed, markQuoteAsUsed } from "@/lib/quotes";
import { calculatePCBQuotePrice, calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function GET(request: Request) {
  // SECURITY FIX: Requires active session token
  const { session, errorResponse } = await requireAuth(request);
  if (errorResponse) return errorResponse;

  // IDOR PROTECTION: Users can ONLY see their own orders bound to their user ID (or verified email)
  const orders = session.isAdmin
    ? await getOrdersFromDB() // Admins see all
    : await getOrdersFromDB(session.user.id, session.user.email);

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

    // Optional user session (supports guest checkout as well as authenticated users)
    const session = await getSessionUser(request);
    const userId = session?.user?.id || null;

    const body = await request.json();
    const rawCustomerName = body.customerName || (session?.user?.name ?? "");
    const rawEmail = body.email || (session?.user?.email ?? "");
    const rawPhone = body.phone || (session?.user?.phone ?? "");
    const rawAddress = body.address || "";
    const rawPaymentMethod = body.paymentMethod || "RAZORPAY";
    const rawCoupon = body.couponCode || body.promoCode || "";
    const rawItems = Array.isArray(body.items) ? body.items : [];

    const customerName = sanitizeInput(rawCustomerName.trim());
    const email = sanitizeInput(rawEmail.trim().toLowerCase());
    const phone = sanitizeInput(rawPhone.trim().replace(/\D/g, ""));
    const address = sanitizeInput(rawAddress.trim());
    const paymentMethod = sanitizeInput(rawPaymentMethod.trim().toUpperCase());
    const couponCode = sanitizeInput(rawCoupon.trim().toUpperCase());

    // Strict input validation
    if (!customerName || customerName.length < 2) {
      return NextResponse.json({ success: false, error: "Valid customer name is required." }, { status: 400 });
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json({ success: false, error: "Valid email address is required for invoices and tracking." }, { status: 400 });
    }
    if (rawPhone && phone.length < 10) {
      return NextResponse.json({ success: false, error: "Valid 10-digit mobile number is required for delivery updates." }, { status: 400 });
    }
    if (!address || address.length < 5) {
      return NextResponse.json({ success: false, error: "Complete street address with pincode is required." }, { status: 400 });
    }
    if (rawItems.length === 0) {
      return NextResponse.json({ success: false, error: "Cannot create an empty order. Cart is empty." }, { status: 400 });
    }

    const isCOD = paymentMethod === "COD" || paymentMethod === "CAMPUS_COD";

    // SERVER-SIDE AUTHORITY: Recalculate and verify every item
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
            productId: sanitizeInput(String(item.id)),
            name: catalogMatch.name,
            price: catalogMatch.price,
            priceRupees: catalogMatch.price,
            quantity: safeQuantity,
            sku: catalogMatch.sku || "SKU-GEN",
            hsnCode: "85423100",
          };
        }

        // 2. Custom Manufacturing: Cryptographically verified quote
        // CRITICAL FIX: Ignore client-supplied subtotalRupees; charge strictly verified price
        if (item.quote) {
          const verification = await verifySignedQuote(item.quote);
          if (!verification.isValid || !verification.verifiedGrandTotalPaise) {
            throw new Error(`Tampered or expired custom quote: ${verification.reason || 'Verification failed'}`);
          }
          // User binding validation
          if (item.quote.userId && userId && item.quote.userId !== userId) {
            throw new Error("Quote is bound to a different user account.");
          }
          // One-time use replay attack protection
          const alreadyUsed = await isQuoteUsed(item.quote.id);
          if (alreadyUsed) {
            throw new Error(`Quote '${item.quote.id}' has already been redeemed in an existing order (Replay attack blocked).`);
          }
          const verifiedQuotePrice = Math.round(verification.verifiedGrandTotalPaise / 100);
          return {
            id: sanitizeInput(String(item.id || item.quote.id)),
            productId: undefined, // Custom manufacturing has no static inventory SKU
            name: sanitizeInput(String(item.name || (item.quote.type === "PCB" ? "Custom PCB" : "Custom 3D Print"))),
            price: verifiedQuotePrice,
            priceRupees: verifiedQuotePrice,
            quantity: 1, // Custom quotes are 1 unit per quote signature
            sku: `CUST-${item.quote.type || "MFG"}`,
            hsnCode: item.quote.type === "PCB" ? "85340000" : "84779000",
            quoteId: item.quote.id,
          };
        }

        // 3. Custom Fabrication with Spec Parameters: Authoritatively recalculated on server
        if (item.type === "PCB" && item.params) {
          const recalculated = calculatePCBQuotePrice(item.params);
          return {
            id: sanitizeInput(String(item.id || "pcb-custom")),
            productId: undefined,
            name: sanitizeInput(String(item.name || "Custom PCB")),
            price: recalculated,
            priceRupees: recalculated,
            quantity: safeQuantity,
            sku: "CUST-PCB",
            hsnCode: "85340000",
          };
        }

        if (item.type === "3D_PRINT" && item.params) {
          const recalculated = calculatePrint3DQuotePrice(item.params);
          return {
            id: sanitizeInput(String(item.id || "3d-print-custom")),
            productId: undefined,
            name: sanitizeInput(String(item.name || "Custom 3D Print")),
            price: recalculated,
            priceRupees: recalculated,
            quantity: safeQuantity,
            sku: "CUST-3DP",
            hsnCode: "84779000",
          };
        }

        // 4. Reject unverified arbitrary prices
        throw new Error(`Unverified pricing for item '${item.name || item.id}'.`);
      })
    );

    const pricing = computeOrderPricing(verifiedItems, couponCode);

    if (isCOD && pricing.grandTotalRupees > 1500) {
      return NextResponse.json(
        { success: false, error: "Cash on Delivery is capped at ₹1,500. Please select Razorpay Gateway for higher order values." },
        { status: 400 }
      );
    }

    // Payment Flow Architecture:
    // Online orders: status = PENDING_PAYMENT, gatewayOrderId generated
    // COD orders: status = COD_PENDING
    const orderId = `ORD-${crypto.randomUUID()}`;
    const gatewayOrderId = isCOD ? null : (body.razorpayOrderId || body.gatewayOrderId || `rzp_order_${Date.now()}`);
    const initialStatus = isCOD ? "COD_PENDING" : "PENDING_PAYMENT";

    const order = await createOrderInDB({
      id: orderId,
      userId,
      customerName,
      email,
      phone,
      address,
      items: verifiedItems,
      subtotal: pricing.subtotalRupees,
      discountAmount: pricing.discountRupees,
      couponCode: couponCode || null,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      paymentMethod: isCOD ? "COD" : "RAZORPAY",
      gatewayOrderId,
      status: initialStatus,
    });

    // Enforce one-time quote redemption
    for (const item of verifiedItems) {
      if ((item as any).quoteId) {
        await markQuoteAsUsed((item as any).quoteId, order.id);
      }
    }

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
