import { NextResponse } from "next/server";
import { getUserByEmailFromDB, createPasswordResetTokenInDB } from "@/lib/neon";
import { sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { sendPasswordResetEmail } from "@/lib/email";
import { checkAuthRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const clientIp = getClientIp(req);

  try {
    const rateLimit = await checkAuthRateLimit({
      key: `forgot-pw:${clientIp}`,
      limit: 5,
      windowMs: 15 * 60 * 1000, // 5 requests per 15 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many password reset requests from IP",
        severity: "HIGH",
      }).catch(() => {});

      return createRateLimitResponse(
        rateLimit.resetMs,
        "Too many password reset requests from this network. Please wait a few minutes."
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawEmail = body.email || body.identifier || "";
    const cleanEmail = sanitizeInput(String(rawEmail).trim().toLowerCase());

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "A valid email address is required." },
        { status: 400 }
      );
    }

    const user = await getUserByEmailFromDB(cleanEmail);

    if (user) {
      const { token } = await createPasswordResetTokenInDB(user.id);

      await sendPasswordResetEmail(user.email, token, user.name).catch((err) => {
        console.warn("[EMAIL DISPATCH WARNING] Password reset email failed:", err);
      });

      await recordSecurityEvent({
        eventType: "AUTH_PASSWORD_RESET_REQUESTED",
        actorEmail: user.email,
        actorId: user.id,
        ip: clientIp,
        details: "Password reset token generated (30-minute validity)",
        severity: "LOW",
      }).catch(() => {});
    }

    // Security best practice: Always return generic response to prevent email enumeration
    return NextResponse.json({
      success: true,
      message: "If an account exists with this email address, password reset instructions have been dispatched.",
    });
  } catch (err: any) {
    console.error("[FORGOT PASSWORD API ERROR]", err);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred. Please try again later." },
      { status: 500 }
    );
  }
}
