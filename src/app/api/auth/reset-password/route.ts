import { NextResponse } from "next/server";
import { verifyAndConsumePasswordResetTokenInDB } from "@/lib/neon";
import { hashPassword, recordSecurityEvent } from "@/lib/security";
import { checkAuthRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const clientIp = getClientIp(req);

  try {
    const rateLimit = await checkAuthRateLimit({
      key: `reset-pw:${clientIp}`,
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });

    if (!rateLimit.success) {
      return createRateLimitResponse(
        rateLimit.resetMs,
        "Too many password reset attempts. Please wait a few minutes."
      );
    }

    const body = await req.json().catch(() => ({}));
    const rawToken = body.token || "";
    const rawPassword = body.password || "";

    if (!rawToken || typeof rawToken !== "string") {
      return NextResponse.json(
        { success: false, message: "A valid reset token is required." },
        { status: 400 }
      );
    }

    if (!rawPassword || typeof rawPassword !== "string" || rawPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters in length." },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(rawPassword);
    const result = await verifyAndConsumePasswordResetTokenInDB(rawToken, passwordHash);

    if (!result.success) {
      await recordSecurityEvent({
        eventType: "AUTH_PASSWORD_RESET_FAILED",
        actorId: result.userId || null,
        ip: clientIp,
        details: `Password reset attempt failed: ${result.error}`,
        severity: "MEDIUM",
      }).catch(() => {});

      return NextResponse.json(
        { success: false, message: result.error || "Invalid or expired reset token." },
        { status: 400 }
      );
    }

    await recordSecurityEvent({
      eventType: "AUTH_PASSWORD_RESET_SUCCESS",
      actorId: result.userId,
      ip: clientIp,
      details: "Password successfully updated via single-use reset token. Active sessions terminated.",
      severity: "LOW",
    }).catch(() => {});

    return NextResponse.json({
      success: true,
      message: "Your password has been reset successfully. Please log in with your new password.",
    });
  } catch (err: any) {
    console.error("[RESET PASSWORD API ERROR]", err);
    return NextResponse.json(
      { success: false, message: "An unexpected error occurred while resetting your password." },
      { status: 500 }
    );
  }
}
