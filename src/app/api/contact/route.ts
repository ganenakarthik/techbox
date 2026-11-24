import { NextRequest, NextResponse } from "next/server";
import { createSupportTicketInDB, getSupportTicketsFromDB } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";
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

    // 4. Persistence in Database (with Production Fail-Hard)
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
    return NextResponse.json(
      {
        success: true,
        ticket: {
          ticketCode: result.ticket.ticketCode,
          orderId: result.ticket.orderId || "General Inquiry",
          category: result.ticket.category,
          createdAt: result.ticket.createdAt,
          status: result.ticket.status,
        },
      },
      { status: 201 }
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
 * Prevents unauthenticated scraping or PII exposure of customer support inquiries.
 */
export async function GET(req: NextRequest) {
  // 1. Mandatory Administrator Authentication Check
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) {
    return errorResponse;
  }

  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");
    const orderId = searchParams.get("orderId");

    const tickets = await getSupportTicketsFromDB({
      email: email || undefined,
      orderId: orderId || undefined,
    });

    return NextResponse.json({
      success: true,
      count: tickets.length,
      tickets,
    });
  } catch (error: any) {
    console.error("Admin support tickets retrieval error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Unable to retrieve support tickets." },
      { status: 500 }
    );
  }
}
