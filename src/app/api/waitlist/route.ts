import { NextResponse } from "next/server";
import { insertWaitlistSubscriberInDB, getWaitlistSubscribersFromDB } from "@/lib/db";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = await checkRateLimit({
      key: `waitlist:${clientIp}`,
      limit: 5,
      windowMs: 10 * 60 * 1000, // 5 requests per 10 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many waitlist submissions",
        severity: "MEDIUM",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(
        rateLimit.resetMs,
        "Too many waitlist requests from this network. Please wait a moment."
      );
    }

    const body = await req.json();
    const rawContact = body.contact || body.email || body.phone || "";
    const contact = sanitizeInput(rawContact.trim().toLowerCase());

    if (!contact || contact.length < 5) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address or 10-digit mobile number." },
        { status: 400 }
      );
    }

    // Basic email or phone validation
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact);
    const isPhone = /^[6-9]\d{9}$/.test(contact.replace(/\D/g, ""));

    if (!isEmail && !isPhone) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address or Indian phone number." },
        { status: 400 }
      );
    }

    const newEntry = await insertWaitlistSubscriberInDB(contact);
    await recordSecurityEvent({
      eventType: "AUTH_SIGNUP",
      actorEmail: contact.includes("@") ? contact : null,
      ip: clientIp,
      details: `User subscribed to VIP Early Access Waitlist [${newEntry.id}]`,
      severity: "LOW",
      metadata: { contact, waitlistId: newEntry.id },
    });

    return NextResponse.json({
      success: true,
      message: "You're on the early access VIP list! We will reach out with priority updates and pilot access.",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Network error joining waitlist. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  const waitlist = await getWaitlistSubscribersFromDB().catch(() => []);
  return NextResponse.json({ success: true, count: waitlist.length, waitlist });
}
