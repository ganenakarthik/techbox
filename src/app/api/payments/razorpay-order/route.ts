import crypto from "crypto";
import { NextResponse } from "next/server";
import { computeOrderPricing } from "@/lib/money";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { verifySignedQuote } from "@/lib/quotes";
import { calculatePCBQuotePrice, calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";
import {
  createOrderIntentInDB,
  getOrderProductPaymentUnlockAtFromDB,
  getProductsByIdsInDB,
  getUserByIdFromDB,
  getUserByEmailFromDB,
} from "@/lib/db";
import { getSessionUser, generateCheckoutToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const session = await getSessionUser(req);
    const userId = session?.user?.id || null;

    const body = await req.json();
    const rawItems = Array.isArray(body.items) ? body.items : [];
    const requestedProductIds = rawItems.map((i: any) => String(i?.id || "")).filter(Boolean);
    const fetchedProducts = await getProductsByIdsInDB(requestedProductIds);
    const catalogProductMap = new Map(fetchedProducts.map((p) => [p.id, p]));
    const couponCode = body.couponCode ? sanitizeInput(String(body.couponCode).trim().toUpperCase()) : null;
    const paymentPhase = body.paymentPhase === "DELIVERY" || body.paymentPhase === "PRODUCT" ? body.paymentPhase : "FULL";
    const orderId = body.orderId ? sanitizeInput(String(body.orderId).trim()) : null;

    if (paymentPhase === "PRODUCT" && orderId) {
      const unlockAt = await getOrderProductPaymentUnlockAtFromDB(orderId).catch(() => null);
      if (unlockAt && Date.now() < new Date(unlockAt).getTime()) {
        const remainingSec = Math.ceil((new Date(unlockAt).getTime() - Date.now()) / 1000);
        return NextResponse.json(
          {
            success: false,
            error: `Dispatch verification in progress. Final payment unlocks in ${remainingSec}s.`,
            remainingSeconds: remainingSec,
          },
          { status: 403 }
        );
      }
    }

    if (rawItems.length === 0) {
      return NextResponse.json(
        { success: false, message: "Cannot initiate payment for empty cart." },
        { status: 400 }
      );
    }

    // Strict Rule: Allow browsing, require email verification before checkout
    let customerUser = null;

    if (userId) {
      customerUser = await getUserByIdFromDB(userId);
    } else if (body.email) {
      customerUser = await getUserByEmailFromDB(String(body.email));
    }

    if (customerUser && customerUser.isVerified === false) {
      return NextResponse.json(
        {
          success: false,
          error: "Email verification required before checkout. Please check your inbox or verify your email to proceed.",
          code: "EMAIL_VERIFICATION_REQUIRED",
        },
        { status: 403 }
      );
    }

    // 1. Authoritative Server-Side Price & Product Verification (Complete Immutable Snapshot)
    const verifiedItems: Array<{
      id: string;
      name: string;
      sku: string;
      priceRupees: number;
      quantity: number;
      hsnCode: string;
      type?: string;
    }> = [];

    for (const item of rawItems) {
      const qty = Math.min(99, Math.max(1, Math.floor(Number(item.quantity) || 1)));

      if (item.quote) {
        const verification = await verifySignedQuote(item.quote);
        if (!verification.isValid) {
          await recordSecurityEvent({
            eventType: "PRICE_TAMPERING_ATTEMPT",
            ip: clientIp,
            actorEmail: null,
            details: `Invalid quote signature for ${item.name}`,
            severity: "HIGH",
            metadata: { itemName: item.name },
          });
          return NextResponse.json(
            { success: false, message: "Custom fabrication quote signature verification failed." },
            { status: 400 }
          );
        }
        const verifiedQuotePrice = item.quote.subtotalRupees || Math.round(item.quote.subtotalPaise / 100);
        verifiedItems.push({
          id: item.id || `quote_${item.quote.quoteId}`,
          name: item.name || "Custom Fabrication Item",
          sku: `SKU-QUOTE-${item.quote.quoteId || "CUSTOM"}`,
          priceRupees: verifiedQuotePrice,
          quantity: qty,
          hsnCode: "85423100",
          type: "CUSTOM_FABRICATION",
        });
      } else if (item.type === "PCB" && item.params) {
        const price = calculatePCBQuotePrice(item.params);
        verifiedItems.push({
          id: item.id || `pcb_${Date.now()}`,
          name: item.name || "Custom PCB Fabrication",
          sku: "SKU-SVC-PCB",
          priceRupees: price,
          quantity: qty,
          hsnCode: "85340000",
          type: "PCB",
        });
      } else if (item.type === "3D_PRINT" && item.params) {
        const price = calculatePrint3DQuotePrice(item.params);
        verifiedItems.push({
          id: item.id || `print3d_${Date.now()}`,
          name: item.name || "Custom 3D Print Part",
          sku: "SKU-SVC-3DPRINT",
          priceRupees: price,
          quantity: qty,
          hsnCode: "84779000",
          type: "3D_PRINT",
        });
      } else if (item.type === "BOM_SOURCING" || (typeof item.id === "string" && (item.id.startsWith("bom-") || item.id.startsWith("bom_")))) {
        return NextResponse.json(
          { success: false, message: `Custom BOM line '${item.name || item.id}' requires official RFQ quotation review before ordering.` },
          { status: 400 }
        );
      } else {
        const catalogProduct = catalogProductMap.get(String(item.id || ""));
        if (!catalogProduct) {
          return NextResponse.json(
            { success: false, message: `Product ID '${item.id}' is invalid or no longer exists in catalog.` },
            { status: 400 }
          );
        }
        if (catalogProduct.inStockCount !== undefined && catalogProduct.inStockCount <= 0) {
          return NextResponse.json(
            { success: false, message: `Item '${catalogProduct.name}' is currently out of stock.` },
            { status: 400 }
          );
        }
        if (catalogProduct.inStockCount !== undefined && qty > catalogProduct.inStockCount) {
          return NextResponse.json(
            { success: false, message: `Requested quantity for '${catalogProduct.name}' exceeds available warehouse stock.` },
            { status: 400 }
          );
        }

        verifiedItems.push({
          id: catalogProduct.id,
          name: catalogProduct.name,
          sku: catalogProduct.sku,
          priceRupees: catalogProduct.price,
          quantity: qty,
          hsnCode: (catalogProduct as any).hsnCode || "85423100",
          type: "STANDARD",
        });
      }
    }

    // 2. Authoritative integer paise computation
    const pricing = computeOrderPricing(verifiedItems, couponCode);

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    // 3. Connect to Razorpay Live/Test API if credentials are provided in env
    if (keyId && keySecret && !keyId.includes("placeholder")) {
      const shippingPaise = Math.round((pricing.shippingRupees || 0) * 100);
      const chargeAmountPaise =
        paymentPhase === "DELIVERY"
          ? Math.max(100, shippingPaise)
          : paymentPhase === "PRODUCT"
          ? Math.max(100, pricing.grandTotalPaise - shippingPaise)
          : pricing.grandTotalPaise;

      const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
      const rzpResponse = await fetch("https://api.razorpay.com/v1/orders", {
        method: "POST",
        headers: {
          Authorization: `Basic ${basicAuth}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: chargeAmountPaise,
          currency: "INR",
          receipt: `RCP-${Date.now()}`,
          notes: {
            itemCount: verifiedItems.length.toString(),
            paymentPhase,
            clientIp,
          },
        }),
      });

      if (!rzpResponse.ok) {
        const errorData = await rzpResponse.json();
        console.error("Razorpay order creation error:", errorData);
        return NextResponse.json(
          { success: false, message: errorData.error?.description || "Failed to create Razorpay order." },
          { status: 502 }
        );
      }

      const rzpOrder = await rzpResponse.json();

      const checkoutToken = generateCheckoutToken({
        gatewayOrderId: rzpOrder.id,
        userId,
        amountPaise: chargeAmountPaise,
      });
      const checkoutTokenHash = crypto.createHash("sha256").update(checkoutToken).digest("hex");
      const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

      await createOrderIntentInDB({
        gatewayOrderId: rzpOrder.id,
        userId,
        items: verifiedItems,
        subtotal: pricing.subtotalRupees,
        discountAmount: pricing.discountRupees,
        couponCode: couponCode || null,
        gstAmount: pricing.gstRupees,
        shippingFee: pricing.shippingRupees,
        grandTotal: pricing.grandTotalRupees,
        grandTotalPaise: pricing.grandTotalPaise,
        currency: "INR",
        status: "CREATED",
        checkoutTokenHash,
        expiresAt,
      });

      return NextResponse.json({
        success: true,
        orderId: rzpOrder.id,
        amount: pricing.grandTotalPaise,
        currency: "INR",
        keyId,
        checkoutToken,
        expiresAt,
        pricing,
      });
    }

    // 4. Pre-Launch / Test Mode Fallback (Strictly prohibited in production)
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { 
          success: false, 
          message: "Payment gateway credentials unconfigured. Simulation mode is strictly disabled in production." 
        },
        { status: 503 }
      );
    }

    const simulatedOrderId = `order_test_${Math.floor(100000 + Math.random() * 900000)}`;

    const checkoutToken = generateCheckoutToken({
      gatewayOrderId: simulatedOrderId,
      userId,
      amountPaise: pricing.grandTotalPaise,
    });
    const checkoutTokenHash = crypto.createHash("sha256").update(checkoutToken).digest("hex");
    const expiresAt = new Date(Date.now() + 30 * 60 * 1000).toISOString();

    await createOrderIntentInDB({
      gatewayOrderId: simulatedOrderId,
      userId,
      items: verifiedItems,
      subtotal: pricing.subtotalRupees,
      discountAmount: pricing.discountRupees,
      couponCode: couponCode || null,
      gstAmount: pricing.gstRupees,
      shippingFee: pricing.shippingRupees,
      grandTotal: pricing.grandTotalRupees,
      grandTotalPaise: pricing.grandTotalPaise,
      currency: "INR",
      status: "CREATED",
      checkoutTokenHash,
      expiresAt,
    });

    return NextResponse.json({
      success: true,
      orderId: simulatedOrderId,
      amount: pricing.grandTotalPaise,
      currency: "INR",
      keyId: "rzp_test_placeholder",
      isSimulation: true,
      checkoutToken,
      expiresAt,
      pricing,
    });
  } catch (error) {
    console.error("Payment order generation error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error generating payment order." },
      { status: 500 }
    );
  }
}
