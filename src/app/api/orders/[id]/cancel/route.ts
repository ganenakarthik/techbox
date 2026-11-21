import { NextResponse } from "next/server";
import { getOrderByIdFromDB, cancelOrderInDB, createRefundInDB, createOutboxEventInDB } from "@/lib/neon";
import { requireAuth, getSessionUser } from "@/lib/auth";
import { getClientIp, checkRateLimit, createRateLimitResponse } from "@/lib/rateLimit";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { verifyGuestTrackingToken, revokeGuestTrackingToken } from "@/lib/guestPrivacy";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const clientIp = getClientIp(request);
  const rateLimit = await checkRateLimit({
    key: `cancel_order:${clientIp}`,
    limit: 10,
    windowMs: 5 * 60 * 1000,
  });
  if (!rateLimit.allowed) {
    return createRateLimitResponse(rateLimit);
  }

  try {
    const params = await props.params;
    const orderId = sanitizeInput(params.id);

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Valid Order ID is required." },
        { status: 400 }
      );
    }

    // Read optional cancellation body first to check for guest email verification
    let body: any = {};
    try {
      body = await request.json();
    } catch {
      // Body may be empty
    }
    const guestEmail = body.email ? sanitizeInput(String(body.email).trim().toLowerCase()) : null;

    // 1. Fetch Order from DB
    const order = await getOrderByIdFromDB(orderId);
    if (!order) {
      if (!guestEmail) {
        const { session, errorResponse } = await requireAuth(request);
        if (errorResponse) return errorResponse;
      }
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    // 2. IDOR Prevention & Verification: Owner, Admin, or Matching Guest with Cryptographic Token
    let isOwner = false;
    let actorEmail: string | null = null;
    let actorId: string | null = null;
    let isAdmin = false;

    const guestToken =
      body.token ||
      new URL(request.url).searchParams.get("token") ||
      request.headers.get("x-guest-tracking-token");

    if (guestEmail && order.email && order.email.toLowerCase() === guestEmail) {
      if (guestToken && verifyGuestTrackingToken(guestToken, order.id, order.email).valid) {
        isOwner = true;
        actorEmail = order.email;
        actorId = "GUEST_VERIFIED";
      } else {
        await recordSecurityEvent({
          eventType: "INVALID_TRACKING_TOKEN",
          actorEmail: guestEmail,
          actorId: "GUEST_CANCELLATION_REJECTED",
          targetUserId: order.userId || null,
          ip: clientIp,
          details: "Guest cancellation rejected: Missing or invalid cryptographic tracking token",
          severity: "HIGH",
          metadata: { orderId },
        });
      }
    } else {
      const { session, errorResponse } = await requireAuth(request);
      if (errorResponse) return errorResponse;
      actorEmail = session.user.email;
      actorId = session.user.id;
      isAdmin = !!session.isAdmin;
      isOwner =
        (order.email && session.user.email && order.email.toLowerCase() === session.user.email.toLowerCase()) ||
        (order.userId && order.userId === session.user.id) ||
        session.isAdmin;
    }

    if (!isOwner) {
      await recordSecurityEvent({
        eventType: "IDOR_ATTEMPT_BLOCKED",
        actorEmail: actorEmail,
        actorId: actorId,
        targetUserId: order.userId || null,
        ip: clientIp,
        details: `Unauthorized order cancellation attempt for order ${orderId}`,
        severity: "HIGH",
        metadata: { orderId },
      });
      return NextResponse.json(
        { success: false, message: "Unauthorized. You cannot cancel an order that does not belong to you." },
        { status: 403 }
      );
    }

    // 4. Status Transition Check: Can only cancel if not already in transit or delivered
    if (order.status === "CANCELLED") {
      return NextResponse.json(
        { success: false, message: "This order is already cancelled." },
        { status: 400 }
      );
    }

    if (order.status === "DISPATCHED" || order.status === "DELIVERED") {
      return NextResponse.json(
        {
          success: false,
          message: `Order cannot be cancelled because it has already been ${order.status.toLowerCase()}. You may initiate a return after parcel arrival.`,
        },
        { status: 400 }
      );
    }

    // 5. Read and sanitize optional cancellation reason
    let reason = "Cancelled by customer before dispatch";
    if (body.reason && typeof body.reason === "string") {
      reason = sanitizeInput(body.reason.trim()).slice(0, 300);
    }

    // 6. Execute cancellation in DB ledger
    const cancelled = await cancelOrderInDB(orderId, reason);
    if (!cancelled) {
      return NextResponse.json(
        { success: false, message: "Failed to update order status in database." },
        { status: 500 }
      );
    }

    // 7. Dedicated Refund Lifecycle: If order was PAID, create refund record & enqueue outbox event
    let refundRecord: any = null;
    if (order.status === "PAID" && (order.gatewayPaymentId || order.utrNumber)) {
      const paymentId = (order.gatewayPaymentId || order.utrNumber)!;
      const amountPaise = order.grandTotalPaise || Math.round(Number(order.grandTotal) * 100);
      const idempotencyKey = `refund_${order.id}_${paymentId}`;

      refundRecord = await createRefundInDB({
        orderId: order.id,
        gatewayPaymentId: paymentId,
        amountPaise,
        reason,
        idempotencyKey,
      });

      await createOutboxEventInDB({
        eventType: "GATEWAY_REFUND",
        idempotencyKey: `outbox_refund_${order.id}_${paymentId}`,
        payload: {
          refundId: refundRecord.id,
          orderId: order.id,
          gatewayPaymentId: paymentId,
          amountPaise,
        },
      }).catch((err) => console.warn("Failed to enqueue gateway refund outbox event:", err));
    }

    await recordSecurityEvent({
      eventType: "ORDER_CANCELLED",
      actorEmail: actorEmail,
      actorId: actorId,
      targetUserId: order.userId || null,
      ip: clientIp,
      details: `Order ${orderId} cancelled by ${isAdmin ? "admin" : "customer"}. Reason: ${reason}`,
      severity: "LOW",
      metadata: { orderId, reason },
    });

    // Revoke guest tracking token upon cancellation to prevent post-cancellation replay
    revokeGuestTrackingToken(order.id, "Order cancelled");

    return NextResponse.json({
      success: true,
      message: "Order cancelled successfully.",
      orderId,
      status: "CANCELLED",
    });
  } catch (error) {
    console.error("Order cancellation error:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error while cancelling order." },
      { status: 500 }
    );
  }
}
