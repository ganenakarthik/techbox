import { NextResponse } from "next/server";
import { getUserByEmailFromDB } from "@/lib/neon";
import { verifyPassword, sanitizeInput, recordSecurityEvent, isSoleAdminIdentifier } from "@/lib/security";
import { createSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, createRateLimitResponse, resetRateLimit } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = checkRateLimit({
      key: `login:${clientIp}`,
      limit: 10,
      windowMs: 5 * 60 * 1000, // 10 attempts per 5 minutes per IP
    });

    if (!rateLimit.success) {
      recordSecurityEvent("RATE_LIMIT_EXCEEDED", clientIp, "Too many login attempts", "HIGH");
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
    const accountRateLimit = checkRateLimit({
      key: `login_account:${identifier}`,
      limit: 5,
      windowMs: 5 * 60 * 1000, // 5 attempts per account per 5 minutes
    });

    if (!accountRateLimit.success) {
      recordSecurityEvent("RATE_LIMIT_EXCEEDED", identifier, "Too many login attempts on account", "HIGH");
      return createRateLimitResponse(
        accountRateLimit.resetMs,
        "Too many failed login attempts on this account. Please wait 5 minutes before trying again."
      );
    }

    // Try finding user by email or phone identifier
    const user = await getUserByEmailFromDB(identifier);

    if (!user) {
      recordSecurityEvent("AUTH_LOGIN_FAILED", identifier, "User account not found", "MEDIUM");
      return NextResponse.json(
        { success: false, message: "No account found with this Email or Mobile Number. Please create an account." },
        { status: 401 }
      );
    }

    const isValidPassword = await verifyPassword(rawPassword, user.passwordHash);

    if (!isValidPassword) {
      recordSecurityEvent("AUTH_LOGIN_FAILED", user.email, "Invalid password attempt", "HIGH");
      return NextResponse.json(
        { success: false, message: "Incorrect password. Please try again." },
        { status: 401 }
      );
    }

    // Role evaluation from DB record & secure admin environment mapping
    const verifiedRole: "admin" | "customer" =
      user.role === "admin" || isSoleAdminIdentifier(user.email) || isSoleAdminIdentifier(user.phone) || isSoleAdminIdentifier(identifier)
        ? "admin"
        : "customer";

    recordSecurityEvent(
      "AUTH_LOGIN_SUCCESS",
      user.email,
      `User authenticated with role [${verifiedRole}]`,
      verifiedRole === "admin" ? "HIGH" : "LOW"
    );

    // Cryptographically signed HMAC session token
    const token = await createSessionToken({
      id: user.id,
      email: user.email,
      role: verifiedRole,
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
      },
      token,
    });

    // Security Rule A5: Store session in secure, HTTP-only, SameSite cookie
    response.cookies.set("partsly_session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    recordSecurityEvent("AUTH_LOGIN_FAILED", "unknown", `Login exception: ${err.message}`, "HIGH");
    return NextResponse.json(
      { success: false, message: "Server error during authentication." },
      { status: 500 }
    );
  }
}
