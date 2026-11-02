import { NextResponse } from "next/server";
import { getOrdersFromDB, updateOrderStatusInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  // SECURITY FIX: Enforce true verified admin session.
  // REMOVED: ?adminEmail= and x-admin-email spoofable checks.
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const orders = await getOrdersFromDB();
  return NextResponse.json({ success: true, orders });
}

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

    const updated = await updateOrderStatusInDB(orderId, newStatus, {
      trackingNumber: trackingNumber ? String(trackingNumber).trim() : undefined,
      courierPartner: courierPartner ? String(courierPartner).trim() : undefined,
    });
    if (updated) {
      const trackingInfo = trackingNumber ? ` with AWB [${trackingNumber}] via [${courierPartner || 'Courier'}]` : "";
      recordSecurityEvent(
        "ORDER_STATUS_MUTATION",
        session.user.email,
        `Order [${orderId}] status changed to [${newStatus}]${trackingInfo}`,
        "HIGH"
      );
      return NextResponse.json({
        success: true,
        message: `Order ${orderId} updated to ${newStatus}${trackingInfo}`,
      });
    }

    return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
