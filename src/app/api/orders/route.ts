import { NextResponse } from "next/server";
import crypto from "crypto";
import { 
  createOrderInDB, 
  createOutboxEventInDB,
  getOrdersFromDB,
  getOrderByIdFromDB, 
  isPaymentIdRedeemed, 
  getOrderIntentFromDB, 
  updateOrderIntentStatusInDB,
  getUserByIdFromDB,
  getUserByEmailFromDB
} from "@/lib/neon";
import { computeOrderPricing } from "@/lib/money";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { requireAuth, getSessionUser, verifyCheckoutToken } from "@/lib/auth";
import { verifySignedQuote, isQuoteUsed, markQuoteAsUsed } from "@/lib/quotes";
import { calculatePCBQuotePrice, calculatePrint3DQuotePrice } from "@/lib/manufacturingCalculations";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { generateGuestTrackingToken, maskOrderForGuest } from "@/lib/guestPrivacy";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const orderId = searchParams.get("orderId");
  const email = searchParams.get("email");

  // GUEST LOOKUP PATH: Allows tracking with Order ID and matching billing email
  if (orderId && email) {
    const clientIp = getClientIp(request);
    const rateLimit = await checkRateLimit({
      key: `guest_order_lookup:${clientIp}`,
      limit: 15,
      windowMs: 5 * 60 * 1000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    const cleanId = sanitizeInput(orderId.trim());
    const cleanEmail = sanitizeInput(email.trim().toLowerCase());
    const order = await getOrderByIdFromDB(cleanId);
    if (!order || !order.email || order.email.toLowerCase() !== cleanEmail) {
      return NextResponse.json(
        { success: false, message: "No order found matching this Order ID and billing email combination." },
        { status: 404 }
      );
    }

    const session = await getSessionUser(request);
    const isOwnerOrAdmin =
      session?.isAdmin ||
      (session?.user?.id && order.userId && session.user.id === order.userId) ||
      (session?.user?.email && session.user.email.toLowerCase() === cleanEmail);

    if (isOwnerOrAdmin) {
      return NextResponse.json({ success: true, order, isGuestMasked: false });
    }

    // Guest response: mask PII and return signed tracking token
    const trackingToken = generateGuestTrackingToken(order.id, order.email);
    return NextResponse.json({
      success: true,
      order: maskOrderForGuest(order),
      trackingToken,
      isGuestMasked: true,
    });
  }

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
    const rateLimit = await checkRateLimit({
      key: `orders:${clientIp}`,
      limit: 15,
      windowMs: 10 * 60 * 1000, // 15 orders per 10 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many order creations",
        severity: "HIGH",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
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

    // Strict Rule: Allow browsing, require email verification before checkout
    let customerUser = null;
    if (userId) {
      customerUser = await getUserByIdFromDB(userId);
    } else if (email) {
      customerUser = await getUserByEmailFromDB(email);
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

    const isCOD = paymentMethod === "COD" || paymentMethod === "CAMPUS_COD";
    if (isCOD) {
      return NextResponse.json(
        { success: false, error: "Cash on Delivery is currently disabled. Please pay via Razorpay Gateway." },
        { status: 400 }
      );
    }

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
        if ((item.type === "PCB" || (typeof item.id === "string" && item.id.startsWith("pcb-custom"))) && item.params) {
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
            uploadFileId: item.uploadFileId ? sanitizeInput(String(item.uploadFileId)) : undefined,
            uploadFileName: item.uploadFileName ? sanitizeInput(String(item.uploadFileName)) : undefined,
          };
        }

        if ((item.type === "3D_PRINT" || (typeof item.id === "string" && item.id.startsWith("3d-print-custom"))) && item.params) {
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
            uploadFileId: item.uploadFileId ? sanitizeInput(String(item.uploadFileId)) : undefined,
            uploadFileName: item.uploadFileName ? sanitizeInput(String(item.uploadFileName)) : undefined,
          };
        }        // 4. Reject arbitrary client-supplied custom BOM prices
        if (item.type === "BOM_SOURCING" || (typeof item.id === "string" && (item.id.startsWith("bom-") || item.id.startsWith("bom_")))) {
          throw new Error(`Unverified pricing for custom item '${item.name || item.id}'. Custom procurement lines require official quotation review.`);
        }

        // 5. Reject unverified arbitrary prices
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

    // Authoritative Server-Side Payment Verification & State Assignment
    const razorpayKeySecret = process.env.RAZORPAY_KEY_SECRET;
    let initialStatus: "COD_PENDING" | "PAID" | "PENDING_PAYMENT" = "PENDING_PAYMENT";
    let gatewayPaymentId: string | null = null;
    let gatewayOrderId: string | null = null;

    const rawIdempotencyKey = body.idempotencyKey || request.headers.get("x-idempotency-key") || null;
    if (isCOD) {
      initialStatus = "COD_PENDING";
      gatewayOrderId = rawIdempotencyKey ? sanitizeInput(String(rawIdempotencyKey)) : (body.gatewayOrderId ? sanitizeInput(String(body.gatewayOrderId)) : null);
    } else {
      gatewayOrderId = body.razorpayOrderId || body.gatewayOrderId || null;
      const rawPaymentId = body.paymentId || body.razorpayPaymentId || null;
      const rawSignature = body.razorpaySignature || null;

      // Cryptographic Server-Side Signature Verification & Order Intent Binding
      if (gatewayOrderId && rawPaymentId && rawSignature && razorpayKeySecret) {
        try {
          const bodyToSign = `${gatewayOrderId}|${rawPaymentId}`;
          const expectedSig = crypto
            .createHmac("sha256", razorpayKeySecret)
            .update(bodyToSign)
            .digest("hex");

          const sigA = Buffer.from(String(rawSignature), "utf-8");
          const sigB = Buffer.from(expectedSig, "utf-8");

          if (sigA.length !== sigB.length || !crypto.timingSafeEqual(sigA, sigB)) {
            // Forged or tampered signature
            await recordSecurityEvent({
              eventType: "WEBHOOK_SIGNATURE_FORGERY",
              actorEmail: email,
              ip: clientIp,
              details: `Invalid Razorpay signature rejected for order ${gatewayOrderId}`,
              severity: "CRITICAL",
              correlationId: gatewayOrderId,
            });
            return NextResponse.json(
              { success: false, error: "Payment verification failed. Invalid gateway signature." },
              { status: 400 }
            );
          }

          // 1. Replay Protection: Check if this payment ID was already redeemed in an existing order
          const paymentIdStr = sanitizeInput(String(rawPaymentId));
          const alreadyRedeemed = await isPaymentIdRedeemed(paymentIdStr);
          if (alreadyRedeemed) {
            await recordSecurityEvent({
              eventType: "PRICE_TAMPERING_ATTEMPT",
              actorEmail: email,
              ip: clientIp,
              details: `Replay attack blocked: payment ID ${paymentIdStr} already redeemed`,
              severity: "CRITICAL",
              correlationId: paymentIdStr,
            });
            return NextResponse.json(
              { success: false, error: "Payment ID has already been redeemed in another order (Replay attack blocked)." },
              { status: 400 }
            );
          }

          // 2. Authoritative Order Intent Binding, Expiry & Guest Ownership Verification
          const intent = await getOrderIntentFromDB(gatewayOrderId);
          if (intent) {
            // Intent Expiry Defense (P2): Reject orders attempted on expired intents (>30 min)
            if (intent.expiresAt) {
              const expiryMs = new Date(intent.expiresAt).getTime();
              if (Date.now() > expiryMs) {
                await recordSecurityEvent({
                  eventType: "ORDER_INTENT_EXPIRED",
                  actorEmail: email,
                  ip: clientIp,
                  details: `Order attempt on expired intent: GatewayOrderID ${gatewayOrderId}, expired at ${intent.expiresAt}`,
                  severity: "MEDIUM",
                  correlationId: gatewayOrderId,
                });
                return NextResponse.json(
                  { success: false, error: "Order intent has expired. Please refresh your cart and re-initiate checkout." },
                  { status: 400 }
                );
              }
            }

            // User Ownership Verification: Ensure order cannot be hijacked by another authenticated user
            if (intent.userId) {
              if (intent.userId !== userId) {
                await recordSecurityEvent({
                  eventType: "IDOR_ATTEMPT_BLOCKED",
                  actorEmail: email,
                  actorId: userId || null,
                  targetUserId: intent.userId || null,
                  ip: clientIp,
                  details: `User hijack attempt: gateway order ${gatewayOrderId} owned by ${intent.userId} submitted by ${userId || "GUEST"}`,
                  severity: "CRITICAL",
                  correlationId: gatewayOrderId,
                });
                return NextResponse.json(
                  { success: false, error: "Payment authorization belongs to a different user account." },
                  { status: 403 }
                );
              }
            } else {
              // Guest Intent Ownership Defense: Validate cryptographically signed checkoutToken AND stored SHA-256 hash
              const guestToken = body.checkoutToken || request.headers.get("x-checkout-token");
              const isGuestAuthorized = verifyCheckoutToken(guestToken, {
                gatewayOrderId,
                userId: null,
                amountPaise: intent.grandTotalPaise,
              });

              if (!isGuestAuthorized) {
                await recordSecurityEvent({
                  eventType: "GUEST_CHECKOUT_HIJACK_ATTEMPT",
                  actorEmail: email,
                  ip: clientIp,
                  details: `Guest checkout token missing or invalid for gateway order ${gatewayOrderId}`,
                  severity: "CRITICAL",
                  correlationId: gatewayOrderId,
                });
                return NextResponse.json(
                  { success: false, error: "Guest checkout authorization token is missing or invalid." },
                  { status: 403 }
                );
              }

              // Verify stored SHA-256 token hash binding (Defense-in-Depth)
              if (!intent.checkoutTokenHash || typeof guestToken !== "string") {
                await recordSecurityEvent({
                  eventType: "GUEST_CHECKOUT_HIJACK_ATTEMPT",
                  actorEmail: email,
                  ip: clientIp,
                  details: `Missing stored checkout token hash or invalid token format for gateway order ${gatewayOrderId}`,
                  severity: "CRITICAL",
                  correlationId: gatewayOrderId,
                });
                return NextResponse.json(
                  { success: false, error: "Guest checkout authorization token verification failed." },
                  { status: 403 }
                );
              }

              const submittedHash = crypto.createHash("sha256").update(guestToken).digest("hex");
              const submittedBuf = Buffer.from(submittedHash, "utf-8");
              const storedBuf = Buffer.from(intent.checkoutTokenHash, "utf-8");

              const isHashMatch =
                submittedBuf.length === storedBuf.length &&
                crypto.timingSafeEqual(submittedBuf, storedBuf);

              if (!isHashMatch) {
                await recordSecurityEvent({
                  eventType: "GUEST_CHECKOUT_HIJACK_ATTEMPT",
                  actorEmail: email,
                  ip: clientIp,
                  details: `Checkout token hash mismatch for gateway order ${gatewayOrderId}`,
                  severity: "CRITICAL",
                  correlationId: gatewayOrderId,
                });
                return NextResponse.json(
                  { success: false, error: "Guest checkout authorization token verification failed." },
                  { status: 403 }
                );
              }
            }

            // Price Tampering Defense: Verify authorized amount matches current cart
            if (intent.grandTotalPaise !== pricing.grandTotalPaise) {
              await recordSecurityEvent({
                eventType: "PRICE_TAMPERING_ATTEMPT",
                actorEmail: email,
                ip: clientIp,
                details: `Cart amount tampering detected: Intent amount ${intent.grandTotalPaise} paise vs Cart amount ${pricing.grandTotalPaise} paise`,
                severity: "CRITICAL",
                correlationId: gatewayOrderId,
              });
              return NextResponse.json(
                { success: false, error: `Payment verification failed. Authorized gateway amount (₹${intent.grandTotalPaise / 100}) does not match cart total (₹${pricing.grandTotalPaise / 100}).` },
                { status: 400 }
              );
            }

            // Currency Verification
            if (intent.currency && intent.currency !== "INR") {
              return NextResponse.json(
                { success: false, error: "Payment currency mismatch. Partsly only accepts INR." },
                { status: 400 }
              );
            }
          }

          // 3. Fail-Closed Gateway Capture Verification (P0 Fix)
          // Default to FALSE. Only set to TRUE after confirmed server-side REST capture verification.
          let isCaptured = false;

          const isAuthOnly = 
            body.isAuthorizedOnly === true || 
            body.paymentStatus === "authorized" || 
            paymentIdStr.includes("auth_only");

          const keyId = process.env.RAZORPAY_KEY_ID;

          // Missing or placeholder gateway credentials must NEVER result in PAID
          if (
            !isAuthOnly && 
            keyId && 
            razorpayKeySecret && 
            !keyId.includes("placeholder") && 
            !razorpayKeySecret.includes("placeholder")
          ) {
            try {
              const basicAuth = Buffer.from(`${keyId}:${razorpayKeySecret}`).toString("base64");
              const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${paymentIdStr}`, {
                headers: { Authorization: `Basic ${basicAuth}` },
                signal: AbortSignal.timeout(5000),
              });

              if (rzpRes.ok) {
                let payData: any = null;
                try {
                  payData = await rzpRes.json();
                } catch {
                  // Malformed JSON from gateway must never result in PAID
                  payData = null;
                }

                if (payData) {
                  if (payData.order_id !== gatewayOrderId) {
                    return NextResponse.json(
                      { success: false, error: "Payment ID does not belong to this gateway order." },
                      { status: 400 }
                    );
                  }
                  if (payData.amount !== pricing.grandTotalPaise) {
                    return NextResponse.json(
                      { success: false, error: "Payment amount recorded by gateway does not match order grand total." },
                      { status: 400 }
                    );
                  }
                  if (payData.currency !== "INR") {
                    return NextResponse.json(
                      { success: false, error: "Payment currency is not INR." },
                      { status: 400 }
                    );
                  }
                  if (payData.status === "captured" && payData.id === paymentIdStr) {
                    isCaptured = true;
                  }
                }
              } else {
                // Non-200 responses (e.g. HTTP 401 Unauthorized, HTTP 500) must NEVER result in PAID
                await recordSecurityEvent({
                  eventType: "GATEWAY_VERIFICATION_NON_200",
                  actorEmail: email,
                  ip: clientIp,
                  details: `Razorpay API returned HTTP ${rzpRes.status} for payment ${paymentIdStr}`,
                  severity: "HIGH",
                  correlationId: paymentIdStr,
                });
              }
            } catch (apiErr) {
              // Network timeouts, connection resets, and exceptions must NEVER result in PAID
              console.warn("Razorpay API payment verification network/timeout error:", apiErr);
              await recordSecurityEvent({
                eventType: "GATEWAY_VERIFICATION_NETWORK_ERROR",
                actorEmail: email,
                ip: clientIp,
                details: `Razorpay payment verification exception: ${(apiErr as any)?.message}`,
                severity: "MEDIUM",
                correlationId: paymentIdStr,
              });
            }
          }

          if (isCaptured) {
            initialStatus = "PAID";
            gatewayPaymentId = paymentIdStr;
            await updateOrderIntentStatusInDB(gatewayOrderId, "PAID", gatewayPaymentId);
            await recordSecurityEvent({
              eventType: "WEBHOOK_PAYMENT_CAPTURED",
              actorEmail: email,
              ip: clientIp,
              details: `Order verified via Razorpay signature & server capture (${paymentIdStr})`,
              severity: "LOW",
              correlationId: paymentIdStr,
            });
          } else {
            // Uncertain, pending, authorization-only, or failed capture: strictly PENDING_PAYMENT
            initialStatus = "PENDING_PAYMENT";
            gatewayPaymentId = null; // Unverified payments must not store an authoritative payment ID
            await recordSecurityEvent({
              eventType: "ORDER_STATUS_MUTATION",
              actorEmail: email,
              ip: clientIp,
              details: `Order ${gatewayOrderId} unverified or pending capture; held in PENDING_PAYMENT`,
              severity: "MEDIUM",
              correlationId: gatewayOrderId,
            });
          }
        } catch (err: any) {
          await recordSecurityEvent({
            eventType: "PRICE_TAMPERING_ATTEMPT",
            actorEmail: email,
            ip: clientIp,
            details: `Signature check error: ${err.message}`,
            severity: "HIGH",
            correlationId: gatewayOrderId,
          });
          return NextResponse.json(
            { success: false, error: "Payment verification processing error." },
            { status: 400 }
          );
        }
      } else {
        // Without verified server signature, online orders are strictly PENDING_PAYMENT.
        // Client-supplied paymentId is untrusted and cannot mark an order PAID.
        initialStatus = "PENDING_PAYMENT";
        gatewayPaymentId = null;
        if (!gatewayOrderId) {
          gatewayOrderId = `rzp_order_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
        }
      }
    }

    const orderId = `ORD-${crypto.randomUUID()}`;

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
      gatewayPaymentId,
      idempotencyKey: rawIdempotencyKey ? sanitizeInput(String(rawIdempotencyKey)) : null,
      status: initialStatus,
    });

    // Enforce one-time quote redemption
    for (const item of verifiedItems) {
      if ((item as any).quoteId) {
        await markQuoteAsUsed((item as any).quoteId, order.id);
      }
    }

    // Transactional Outbox: Enqueue order confirmation receipt
    await createOutboxEventInDB({
      eventType: "ORDER_CONFIRMED_EMAIL",
      idempotencyKey: `email_confirmed_${order.id}`,
      payload: { orderId: order.id },
    }).catch((err) => console.warn("Failed to enqueue order confirmation outbox event:", err));

    if (order.status === "PAID") {
      await createOutboxEventInDB({
        eventType: "ORDER_PAID_RECEIPT",
        idempotencyKey: `email_paid_${order.id}`,
        payload: { orderId: order.id },
      }).catch((err) => console.warn("Failed to enqueue payment receipt outbox event:", err));
    }

    const trackingToken = generateGuestTrackingToken(order.id, order.email);

    return NextResponse.json({
      success: true,
      order,
      trackingToken,
      pricingBreakdown: pricing,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Internal Server Error";
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
