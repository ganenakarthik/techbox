import { NextResponse } from "next/server";
import { getOrderByIdFromDB, cancelOrderInDB } from "@/lib/neon";
import { requireAuth } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";

export async function POST(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  const clientIp = getClientIp(request);
  try {
    const params = await props.params;
    const orderId = sanitizeInput(params.id);

    if (!orderId) {
      return NextResponse.json(
        { success: false, message: "Valid Order ID is required." },
        { status: 400 }
      );
    }

    // 1. Session Authentication Check
    const { session, errorResponse } = await requireAuth(request);
    if (errorResponse) return errorResponse;

    // 2. Fetch Order from DB
    const order = await getOrderByIdFromDB(orderId);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    // 3. IDOR Prevention: Only the owner or an admin can cancel the order
    const isOwner =
      order.email &&
      session.user.email &&
      order.email.toLowerCase() === session.user.email.toLowerCase();

    if (!isOwner && !session.isAdmin) {
      await recordSecurityEvent({
        eventType: "IDOR_ATTEMPT_BLOCKED",
        actorEmail: session.user.email,
        actorId: session.user.id,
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
    try {
      const body = await request.json();
      if (body.reason && typeof body.reason === "string") {
        reason = sanitizeInput(body.reason.trim()).slice(0, 300);
      }
    } catch {
      // JSON body is optional
    }

    // 6. Execute cancellation in DB ledger
    const cancelled = await cancelOrderInDB(orderId, reason);
    if (!cancelled) {
      return NextResponse.json(
        { success: false, message: "Failed to update order status in database." },
        { status: 500 }
      );
    }

    await recordSecurityEvent({
      eventType: "ORDER_CANCELLED",
      actorEmail: session.user.email,
      actorId: session.user.id,
      targetUserId: order.userId || null,
      ip: clientIp,
      details: `Order ${orderId} cancelled by ${session.isAdmin ? "admin" : "customer"}. Reason: ${reason}`,
      severity: "LOW",
      metadata: { orderId, reason },
    });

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
