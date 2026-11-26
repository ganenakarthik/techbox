import { NextRequest, NextResponse } from "next/server";
import { retryTicketNotificationInDB } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";
import { recordSecurityEvent } from "@/lib/security";

export const dynamic = "force-dynamic";

/**
 * POST /api/contact/retry-notification
 * Admin-only endpoint to safely and idempotently retry support ticket notifications.
 */
export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) {
    return errorResponse;
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { ticketId } = body;

    if (!ticketId || typeof ticketId !== "string" || !ticketId.trim()) {
      return NextResponse.json(
        { success: false, message: "ticketId is required" },
        { status: 400 }
      );
    }

    const result = await retryTicketNotificationInDB(ticketId.trim());

    if (result.error && !result.ticket) {
      return NextResponse.json(
        { success: false, message: result.error },
        { status: 404 }
      );
    }

    // Record audit event for notification retry attempt
    await recordSecurityEvent({
      eventType: "SUPPORT_TICKET_NOTIFICATION_RETRY",
      severity: "LOW",
      actorEmail: session.user.email,
      details: JSON.stringify({
        ticketId,
        outcome: result.reason,
        attempts: result.ticket?.notificationAttempts,
      }),
    });

    return NextResponse.json({
      success: result.success,
      reason: result.reason,
      notificationStatus: result.ticket?.notificationStatus,
      ticket: result.ticket,
    });
  } catch (error: any) {
    console.error("Support ticket notification retry error:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred while processing notification retry." },
      { status: 500 }
    );
  }
}
