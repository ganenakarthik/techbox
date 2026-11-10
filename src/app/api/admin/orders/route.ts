import { NextResponse } from "next/server";
import { getOrdersFromDB, getOrderByIdFromDB, updateOrderStatusInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  // SECURITY FIX: Enforce true verified admin session.
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const orders = await getOrdersFromDB();
  return NextResponse.json({ success: true, orders });
}

// Strict E-Commerce Order Lifecycle State Machine
const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  PENDING_PAYMENT: ["PAID", "CANCELLED", "UTR_PENDING", "VERIFIED"],
  UTR_PENDING: ["VERIFIED", "CANCELLED", "REJECTED"],
  VERIFIED: ["PROCESSING", "PACKING", "CANCELLED"],
  COD_PENDING: ["PROCESSING", "CANCELLED"],
  PAID: ["PROCESSING", "PACKING", "CANCELLED", "REFUNDED"],
  PROCESSING: ["PACKING", "DISPATCHED", "CANCELLED", "REFUNDED"],
  PACKING: ["DISPATCHED", "CANCELLED"],
  DISPATCHED: ["DELIVERED", "REJECTED", "CANCELLED"],
  DELIVERED: ["REFUNDED"],
  PAYMENT_FAILED: ["PENDING_PAYMENT", "CANCELLED"],
  CANCELLED: [], // Terminal state
  REFUNDED: [],  // Terminal state
  REJECTED: [],  // Terminal state
};

export async function PATCH(req: Request) {
  try {
    // SECURITY FIX: Enforce true verified admin session.
    const { session, errorResponse } = await requireAdmin(req);
    if (errorResponse) return errorResponse;

    const body = await req.json();
    const { orderId, newStatus, trackingNumber, courierPartner } = body;

    if (!orderId || !newStatus) {
      return NextResponse.json({ success: false, message: "orderId and newStatus are required" }, { status: 400 });
    }

    // 1. Fetch current order to check state machine transition
    const existingOrder = await getOrderByIdFromDB(orderId);
    if (!existingOrder) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    const currentStatus = existingOrder.status;
    const allowedTargets = ALLOWED_TRANSITIONS[currentStatus] || [];

    // Enforce state transition rules (e.g. CANCELLED -> DISPATCHED is strictly blocked)
    if (currentStatus !== newStatus && !allowedTargets.includes(newStatus)) {
      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: session.user.email,
        actorId: session.user.id,
        targetUserId: existingOrder.userId || null,
        details: `Blocked illegal order state transition for [${orderId}]: ${currentStatus} -> ${newStatus}`,
        severity: "HIGH",
        metadata: { orderId, currentStatus, newStatus },
      });
      return NextResponse.json(
        {
          success: false,
          message: `Illegal state transition: Order in status [${currentStatus}] cannot be moved to [${newStatus}]. Allowed targets: [${allowedTargets.join(", ") || "None (Terminal State)"}].`,
        },
        { status: 400 }
      );
    }

    const updated = await updateOrderStatusInDB(orderId, newStatus, {
      trackingNumber: trackingNumber ? String(trackingNumber).trim() : undefined,
      courierPartner: courierPartner ? String(courierPartner).trim() : undefined,
    });

    if (updated) {
      const trackingInfo = trackingNumber ? ` with AWB [${trackingNumber}] via [${courierPartner || 'Courier'}]` : "";
      await recordSecurityEvent({
        eventType: "ORDER_STATUS_MUTATION",
        actorEmail: session.user.email,
        actorId: session.user.id,
        targetUserId: existingOrder.userId || null,
        details: `Order [${orderId}] status transitioned from [${currentStatus}] to [${newStatus}]${trackingInfo}`,
        severity: "HIGH",
        metadata: { orderId, previousStatus: currentStatus, newStatus, trackingNumber, courierPartner },
      });
      return NextResponse.json({
        success: true,
        message: `Order ${orderId} updated to ${newStatus}${trackingInfo}`,
      });
    }

    return NextResponse.json({ success: false, message: "Order status update failed" }, { status: 500 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
