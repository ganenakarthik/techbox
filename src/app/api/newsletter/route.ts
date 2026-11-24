import { NextRequest, NextResponse } from "next/server";
import { createNewsletterSubscriberInDB } from "@/lib/neon";
import { getClientIp, checkRateLimit, createRateLimitResponse } from "@/lib/rateLimit";

export const dynamic = "force-dynamic";

const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export async function POST(req: NextRequest) {
  try {
    const clientIp = getClientIp(req);
    const rateLimitResult = await checkRateLimit({
      key: `newsletter:${clientIp}`,
      limit: 5,
      windowMs: 60000,
    });

    if (!rateLimitResult.allowed) {
      return createRateLimitResponse(
        rateLimitResult,
        "Too many subscription attempts from this network. Please wait a moment."
      );
    }

    const body = await req.json().catch(() => ({}));
    const { email, source, website, _hp } = body;

    // Honeypot check
    if (website || _hp) {
      return NextResponse.json({ success: true, message: "Subscribed successfully." });
    }

    if (!email || typeof email !== "string" || !EMAIL_REGEX.test(email.trim()) || email.length > 255) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const result = await createNewsletterSubscriberInDB({
      email: cleanEmail,
      source: typeof source === "string" ? source.slice(0, 50) : "FOOTER",
      ip: clientIp,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to complete subscription." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.alreadySubscribed
        ? "You're already subscribed to Partsly Component Dispatch!"
        : "Successfully subscribed to Partsly Component Dispatch!",
    });
  } catch (error: any) {
    console.error("Newsletter API error:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Unable to process subscription at this time." },
      { status: 500 }
    );
  }
}
