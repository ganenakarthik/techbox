import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken } from "@/lib/bypass";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { recordSecurityEvent } from "@/lib/security";

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function getValidSecrets(): string[] {
  return (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

async function handleBypass(secret: string | null, isLogout: boolean, reqUrl: string, clientIp: string) {
  if (isLogout) {
    const response = NextResponse.redirect(new URL("/maintenance", reqUrl));
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

  const cleanSecret = (secret || "").trim().toLowerCase();
  const validSecrets = getValidSecrets();

  // If no passkeys configured in environment, fail closed
  if (validSecrets.length === 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Maintenance passkey system is unconfigured. Please sign in via Staff Login.",
      },
      { status: 403 }
    );
  }

  const isMatch = cleanSecret
    ? validSecrets.some((validSec) => constantTimeEqual(cleanSecret, validSec))
    : false;

  if (isMatch) {
    const signedToken = await createSignedBypassToken();
    await recordSecurityEvent({
      eventType: "ADMIN_ACCESS_ATTEMPT",
      actorEmail: null,
      ip: clientIp,
      details: "Successful maintenance passkey authorization",
      severity: "LOW",
    }).catch(() => {});

    const response = NextResponse.json({
      success: true,
      token: signedToken,
      message: "Authorized. Access granted.",
    });
    // Set signed developer bypass cookie (24-hour lifetime)
    response.cookies.set("partsly_dev_bypass", signedToken, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 24 hours
    });
    return response;
  }

  await recordSecurityEvent({
    eventType: "ADMIN_ACCESS_ATTEMPT",
    actorEmail: null,
    ip: clientIp,
    details: "Failed maintenance passkey bypass attempt",
    severity: "HIGH",
  }).catch(() => {});

  return NextResponse.json(
    {
      success: false,
      message: "Invalid secret passkey. Access denied.",
    },
    { status: 403 }
  );
}

export async function POST(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimit = (process.env.NODE_ENV === "test" && !req.headers.get("x-test-ratelimit"))
    ? { success: true, limit: 10, remaining: 10, resetMs: 0 }
    : await checkRateLimit({
    key: `bypass:${clientIp}`,
    limit: 10,
    windowMs: 5 * 60 * 1000, // 10 attempts per 5 minutes per IP
  });

  if (!rateLimit.success) {
    await recordSecurityEvent({
      eventType: "RATE_LIMIT_EXCEEDED",
      ip: clientIp,
      actorEmail: null,
      details: "Excessive maintenance bypass attempts",
      severity: "HIGH",
    }).catch(() => {});
    return createRateLimitResponse(rateLimit.resetMs, "Too many passkey attempts. Please wait.");
  }

  try {
    const body = await req.json();
    return await handleBypass(body.secret, false, req.url, clientIp);
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  const clientIp = getClientIp(req);
  const rateLimit = await checkRateLimit({
    key: `bypass:${clientIp}`,
    limit: 10,
    windowMs: 5 * 60 * 1000,
  });

  if (!rateLimit.success) {
    return createRateLimitResponse(rateLimit.resetMs, "Too many passkey attempts. Please wait.");
  }

  const secret = req.nextUrl.searchParams.get("key") || req.nextUrl.searchParams.get("secret");
  const isLogout = req.nextUrl.searchParams.get("logout") === "true";

  if (isLogout) {
    return await handleBypass(null, true, req.url, clientIp);
  }

  const result = await handleBypass(secret, false, req.url, clientIp);

  // If accessed directly via browser URL bar and successful, redirect to home
  if (result.status === 200) {
    const res = NextResponse.redirect(new URL("/", req.url));
    const token = (await result.json()).token;
    res.cookies.set("partsly_dev_bypass", token, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  }

  return result;
}
