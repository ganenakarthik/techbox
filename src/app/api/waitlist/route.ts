import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

// In-memory fallback if Neon is offline
const memoryWaitlist: Array<{ id: string; contact: string; createdAt: string }> = [];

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

    const newEntry = {
      id: `VIP-${Math.floor(10000 + Math.random() * 90000)}`,
      contact,
      createdAt: new Date().toISOString(),
    };

    // Store in Neon DB if connected
    if (sql) {
      try {
        await sql`
          CREATE TABLE IF NOT EXISTS waitlist_subscribers (
            id VARCHAR(64) PRIMARY KEY,
            contact VARCHAR(255) NOT NULL,
            created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
          )
        `;
        await sql`
          INSERT INTO waitlist_subscribers (id, contact, created_at)
          VALUES (${newEntry.id}, ${newEntry.contact}, ${newEntry.createdAt})
        `;
      } catch (dbErr) {
        console.warn("Neon waitlist insert fallback:", dbErr);
      }
    }

    memoryWaitlist.unshift(newEntry);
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
      message: "You're on the VIP list! Your ₹200 launch discount code will be delivered before we open in January.",
    });
  } catch {
    return NextResponse.json(
      { success: false, message: "Network error joining waitlist. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  if (sql) {
    try {
      const rows = await sql`SELECT * FROM waitlist_subscribers ORDER BY created_at DESC LIMIT 100`;
      if (rows) return NextResponse.json({ success: true, count: rows.length, waitlist: rows });
    } catch {
      // ignore
    }
  }
  return NextResponse.json({ success: true, count: memoryWaitlist.length, waitlist: memoryWaitlist });
}
