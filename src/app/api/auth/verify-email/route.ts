import { NextResponse } from "next/server";
import { verifyEmailVerificationTokenInDB } from "@/lib/neon";
import { recordSecurityEvent } from "@/lib/security";
import { checkAuthRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

async function handleVerification(req: Request, token: string) {
  const clientIp = getClientIp(req);

  const rateLimit = await checkAuthRateLimit({
    key: `verify-email:${clientIp}`,
    limit: 15,
    windowMs: 15 * 60 * 1000,
  });

  if (!rateLimit.success) {
    return createRateLimitResponse(
      rateLimit.resetMs,
      "Too many email verification attempts. Please wait a few minutes."
    );
  }

  if (!token || typeof token !== "string" || token.trim().length === 0) {
    return NextResponse.json(
      { success: false, message: "A valid email verification token is required." },
      { status: 400 }
    );
  }

  const result = await verifyEmailVerificationTokenInDB(token.trim());

  if (!result.success) {
    await recordSecurityEvent({
      eventType: "AUTH_EMAIL_VERIFY_FAILED",
      actorId: result.userId || null,
      ip: clientIp,
      details: `Email verification failed: ${result.error}`,
      severity: "LOW",
    }).catch(() => {});

    return NextResponse.json(
      { success: false, message: result.error || "Invalid or expired verification token." },
      { status: 400 }
    );
  }

  await recordSecurityEvent({
    eventType: "AUTH_EMAIL_VERIFIED",
    actorId: result.userId,
    ip: clientIp,
    details: "Customer email verified successfully.",
    severity: "LOW",
  }).catch(() => {});

  return NextResponse.json({
    success: true,
    message: "Email address verified successfully. Welcome to Partsly!",
  });
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const token = searchParams.get("token") || "";
  return handleVerification(req, token);
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const token = body.token || "";
  return handleVerification(req, token);
}
