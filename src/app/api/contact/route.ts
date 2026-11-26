import { NextRequest, NextResponse } from "next/server";
import {
  createSupportTicketInDB,
  getSupportTicketsFromDB,
  getSupportTicketByIdFromDB,
  updateSupportTicketStatusInDB,
} from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";
import { recordSecurityEvent } from "@/lib/security";
import { getClientIp, checkRateLimit, createRateLimitResponse } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const ORDER_ID_REGEX = /^[A-Za-z0-9-_]{3,32}$/;

// Sanitize string to prevent XSS / HTML injection in customer messages
function sanitizeInput(str: string): string {
  return str
    .replace(/<[^>]*>/g, "")
    .replace(/[<>'"&]/g, (char) => {
      switch (char) {
        case "<": return "&lt;";
        case ">": return "&gt;";
        case "'": return "&#39;";
        case '"': return "&quot;";
        case "&": return "&amp;";
        default: return char;
      }
    })
    .trim();
}

export async function POST(req: NextRequest) {
  try {
    // 1. IP Extraction & Distributed Rate Limiting (Max 5 ticket submissions per minute per IP)
    const clientIp = getClientIp(req);
    const rateLimitKey = `contact_submit:${clientIp}`;
    const rateLimitResult = await checkRateLimit({
      key: rateLimitKey,
      limit: 5,
      windowMs: 60000,
    });

    if (!rateLimitResult.allowed) {
      return createRateLimitResponse(
        rateLimitResult,
        "Too many support ticket submissions from this IP. Please wait before submitting another inquiry."
      );
    }

    const body = await req.json().catch(() => ({}));
    const { orderId, name, email, phone, category, message, website, _hp } = body;

    // 2. Anti-Spam Honeypot Trap
    if (website || _hp) {
      // Silently discard automated spam without executing DB writes
      return NextResponse.json(
        {
          success: true,
          ticket: {
            ticketCode: `TKT-${new Date().getFullYear()}-000000`,
            category: "General Inquiry",
            createdAt: new Date().toISOString(),
            status: "OPEN",
          },
        },
        { status: 200 }
      );
    }

    // 3. Strict Server-Side Validation
    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || email.length > 255) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required for ticket tracking and updates." },
        { status: 400 }
      );
    }

    if (!category || typeof category !== "string" || category.trim().length === 0 || category.length > 100) {
      return NextResponse.json(
        { success: false, error: "Please select a valid ticket category." },
        { status: 400 }
      );
    }

    if (!message || typeof message !== "string" || message.trim().length < 10) {
      return NextResponse.json(
        { success: false, error: "Please provide a detailed query of at least 10 characters." },
        { status: 400 }
      );
    }

    if (message.length > 3000) {
      return NextResponse.json(
        { success: false, error: "Message exceeds maximum permitted length of 3000 characters." },
        { status: 400 }
      );
    }

    // Order ID validation (optional field, but if provided, must match valid format)
    let sanitizedOrderId: string | null = null;
    if (orderId && typeof orderId === "string" && orderId.trim()) {
      const cleanOrder = orderId.trim();
      if (!ORDER_ID_REGEX.test(cleanOrder)) {
        return NextResponse.json(
          { success: false, error: "Invalid Order ID format. Expected format like ORD-2026-11001." },
          { status: 400 }
        );
      }
      sanitizedOrderId = cleanOrder;
    }

    const sanitizedName = name && typeof name === "string" ? sanitizeInput(name).slice(0, 100) : null;
    const sanitizedPhone = phone && typeof phone === "string" ? phone.trim().slice(0, 20) : null;
    const sanitizedCategory = sanitizeInput(category).slice(0, 100);
    const sanitizedMessage = sanitizeInput(message).slice(0, 3000);

    // 4. Persistence in Database (with Idempotency & Duplicate Check)
    const result = await createSupportTicketInDB({
      orderId: sanitizedOrderId,
      name: sanitizedName,
      email: email.trim().toLowerCase(),
      phone: sanitizedPhone,
      category: sanitizedCategory,
      message: sanitizedMessage,
    });

    if (!result.success || !result.ticket) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to create support ticket." },
        { status: 500 }
      );
    }

    // 5. Safe Response (Never leak internal DB IDs or PII)
    const statusCode = result.duplicate ? 200 : 201;
    return NextResponse.json(
      {
        success: true,
        duplicate: Boolean(result.duplicate),
        ticket: {
          ticketCode: result.ticket.ticketCode,
          orderId: result.ticket.orderId || "General Inquiry",
          category: result.ticket.category,
          createdAt: result.ticket.createdAt,
          status: result.ticket.status,
        },
      },
      { status: statusCode }
    );
  } catch (error: any) {
    console.error("Support ticket API error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while processing your ticket." },
      { status: 500 }
    );
  }
}

/**
 * GET /api/contact - Strictly restricted to verified administrators.
 * Supports pagination, single ticket lookup, search, and status filtering.
 */
export async function GET(req: NextRequest) {
  // 1. Mandatory Administrator Authentication Check
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) {
    return errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (id) {
      const ticket = await getSupportTicketByIdFromDB(id);
      if (!ticket) {
        return NextResponse.json({ success: false, message: "Ticket not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true, ticket });
    }

    const email = searchParams.get("email");
    const orderId = searchParams.get("orderId");
    const status = searchParams.get("status");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);

    const result = await getSupportTicketsFromDB({
      email: email || undefined,
      orderId: orderId || undefined,
      status: status || undefined,
      search: search || undefined,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      count: result.tickets.length,
      total: result.total,
      page: result.page,
      limit: result.limit,
      totalPages: result.totalPages,
      tickets: result.tickets,
    });
  } catch (error: any) {
    console.error("Admin support tickets retrieval error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Unable to retrieve support tickets." },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/contact - Strictly restricted to verified administrators.
 * Updates ticket status, priority, and internal notes with audit logging.
 */
export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) {
    return errorResponse;
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { ticketId, status, priority, notes } = body;

    if (!ticketId || typeof ticketId !== "string" || !ticketId.trim()) {
      return NextResponse.json(
        { success: false, message: "ticketId is required" },
        { status: 400 }
      );
    }

    if (!status || typeof status !== "string") {
      return NextResponse.json(
        { success: false, message: "status is required" },
        { status: 400 }
      );
    }

    const result = await updateSupportTicketStatusInDB({
      ticketId,
      status: status.toUpperCase() as any,
      priority: priority ? priority.toUpperCase() : undefined,
      notes: typeof notes === "string" ? sanitizeInput(notes) : undefined,
      actorEmail: session.user.email,
    });

    if (!result.success || !result.ticket) {
      return NextResponse.json(
        { success: false, message: result.error || "Failed to update support ticket" },
        { status: result.error?.includes("not found") ? 404 : 400 }
      );
    }

    // Record security audit trail
    await recordSecurityEvent({
      eventType: "SUPPORT_TICKET_STATUS_UPDATED",
      severity: "LOW",
      actorEmail: session.user.email,
      details: JSON.stringify({
        ticketId: result.ticket.id,
        ticketCode: result.ticket.ticketCode,
        newStatus: result.ticket.status,
        newPriority: result.ticket.priority,
      }),
    });

    return NextResponse.json({
      success: true,
      ticket: result.ticket,
    });
  } catch (error: any) {
    console.error("Support ticket status update error:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred while updating the ticket." },
      { status: 500 }
    );
  }
}
