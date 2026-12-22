import { NextResponse } from "next/server";
import { getUserByEmailFromDB } from "@/lib/neon";
import { verifyPassword, sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { createSessionToken } from "@/lib/auth";
import { checkAuthRateLimit, getClientIp, createRateLimitResponse, resetRateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  try {
    const rateLimit = await checkAuthRateLimit({
      key: `login:${clientIp}`,
      limit: 10,
      windowMs: 5 * 60 * 1000, // 10 attempts per 5 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many login attempts",
        severity: "HIGH",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(
        rateLimit.resetMs,
        "Too many login attempts from this network. Please wait a few minutes before trying again."
      );
    }

    const body = await req.json();
    const rawIdentifier = body.identifier || body.email || body.phone || "";
    const rawPassword = body.password || "";

    const identifier = sanitizeInput(rawIdentifier.trim().toLowerCase());

    if (!identifier || !rawPassword) {
      return NextResponse.json(
        { success: false, message: "Email or Mobile Phone Number and password are required." },
        { status: 400 }
      );
    }

    // Account-level Brute Force Rate Limiting (Stops targeted password attacks)
    const accountRateLimit = await checkAuthRateLimit({
      key: `login_account:${identifier}`,
      limit: 5,
      windowMs: 5 * 60 * 1000, // 5 attempts per account per 5 minutes
    });

    if (!accountRateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        actorEmail: identifier.includes("@") ? identifier : null,
        ip: clientIp,
        details: "Too many login attempts on account",
        severity: "HIGH",
        metadata: { identifier },
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(
        accountRateLimit.resetMs,
        "Too many failed login attempts on this account. Please wait 5 minutes before trying again."
      );
    }

    // Try finding user by email or phone identifier
    const user = await getUserByEmailFromDB(identifier);

    if (!user) {
      await recordSecurityEvent({
        eventType: "AUTH_LOGIN_FAILED",
        actorEmail: identifier.includes("@") ? identifier : null,
        ip: clientIp,
        details: "User account not found or invalid credentials",
        severity: "MEDIUM",
        metadata: { identifier },
      }).catch(() => {});
      return NextResponse.json(
        { success: false, message: "Incorrect password or unregistered account. Please try again." },
        { status: 401 }
      );
    }

    const isValidPassword = await verifyPassword(rawPassword, user.passwordHash);

    if (!isValidPassword) {
      await recordSecurityEvent({
        eventType: "AUTH_LOGIN_FAILED",
        actorEmail: user.email,
        actorId: user.id,
        ip: clientIp,
        details: "Invalid password attempt",
        severity: "HIGH",
      }).catch(() => {});
      return NextResponse.json(
        { success: false, message: "Incorrect password or unregistered account. Please try again." },
        { status: 401 }
      );
    }

    // Strict Role evaluation: database record role ONLY (No identifier guessing!)
    const verifiedRole: "admin" | "customer" = user.role === "admin" ? "admin" : "customer";

    await resetRateLimit(`login_account:${identifier}`).catch(() => {});

    await recordSecurityEvent({
      eventType: "AUTH_LOGIN_SUCCESS",
      actorEmail: user.email,
      actorId: user.id,
      ip: clientIp,
      details: `User authenticated with role [${verifiedRole}]`,
      severity: verifiedRole === "admin" ? "HIGH" : "LOW",
    }).catch(() => {});

    // Cryptographically signed HMAC session token
    const token = await createSessionToken({
      id: user.id,
      email: user.email,
      role: verifiedRole,
      updatedAt: user.updatedAt,
    });

    const response = NextResponse.json({
      success: true,
      message: verifiedRole === "admin"
        ? "Signed in as Administrator"
        : "Successfully signed in",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: verifiedRole,
        avatar: user.avatar && !user.avatar.startsWith("/avatars/") ? user.avatar : "",
      },
      token,
    });

    // Security Rule A5: Store session in secure, HTTP-only, SameSite cookie
    response.cookies.set("partsly_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days (Flipkart/Amazon persistence)
    });

    return response;
  } catch (err: any) {
    await recordSecurityEvent({
      eventType: "AUTH_LOGIN_FAILED",
      actorEmail: null,
      ip: clientIp,
      details: `Login exception: ${err.message}`,
      severity: "HIGH",
    }).catch(() => {});
    return NextResponse.json(
      { success: false, message: "Server error during authentication." },
      { status: 500 }
    );
  }
}
