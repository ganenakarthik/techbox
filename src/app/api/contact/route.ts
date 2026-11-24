import { NextRequest, NextResponse } from "next/server";
import { createSupportTicketInDB, getSupportTicketsFromDB } from "@/lib/neon";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { orderId, name, email, phone, category, message } = body;

    if (!email || typeof email !== "string" || !email.includes("@") || email.length > 255) {
      return NextResponse.json(
        { success: false, error: "A valid email address is required for ticket tracking and updates." },
        { status: 400 }
      );
    }

    if (!category || typeof category !== "string" || category.trim().length === 0) {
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

    const result = await createSupportTicketInDB({
      orderId: typeof orderId === "string" ? orderId.trim() : null,
      name: typeof name === "string" ? name.trim() : null,
      email: email.trim().toLowerCase(),
      phone: typeof phone === "string" ? phone.trim() : null,
      category: category.trim(),
      message: message.trim(),
    });

    if (!result.success || !result.ticket) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to create support ticket." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        ticket: {
          id: result.ticket.id,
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
    console.error("Support ticket API error:", error);
    return NextResponse.json(
      { success: false, error: "An unexpected error occurred while processing your ticket." },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");
    const orderId = searchParams.get("orderId");

    if (!email && !orderId) {
      return NextResponse.json(
        { success: false, error: "Email or orderId query parameter is required." },
        { status: 400 }
      );
    }

    const tickets = await getSupportTicketsFromDB({
      email: email || undefined,
      orderId: orderId || undefined,
    });

    return NextResponse.json({ success: true, tickets });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: "Unable to retrieve support tickets." },
      { status: 500 }
    );
  }
}
