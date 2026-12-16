import { NextResponse } from "next/server";
import { getUserByEmailFromDB, createUserInDB, createEmailVerificationTokenInDB, normalizePhoneIdentifier } from "@/lib/neon";
import { hashPassword, sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { createSessionToken } from "@/lib/auth";
import { checkAuthRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";
import { sendEmailVerificationEmail } from "@/lib/email";

export async function POST(req: Request) {
  const clientIp = getClientIp(req);
  try {
    const rateLimit = await checkAuthRateLimit({
      key: `signup:${clientIp}`,
      limit: 5,
      windowMs: 10 * 60 * 1000, // 5 signups per 10 minutes per IP
    });

    if (!rateLimit.success) {
      await recordSecurityEvent({
        eventType: "RATE_LIMIT_EXCEEDED",
        ip: clientIp,
        actorEmail: null,
        details: "Too many signup attempts",
        severity: "HIGH",
      }).catch((err) => {
        console.warn("[SECURITY AUDIT TELEMETRY FAILED]", err?.message || err);
      });
      return createRateLimitResponse(
        rateLimit.resetMs,
        "Too many accounts created from this network. Please wait a while before trying again."
      );
    }

    const body = await req.json();
    const rawName = body.name || "";
    const rawIdentifier = body.identifier || body.email || body.phone || "";
    const rawPassword = body.password || "";

    const name = sanitizeInput(rawName.trim());
    const rawClean = rawIdentifier.trim().toLowerCase();
    const normalizedPhone = normalizePhoneIdentifier(rawClean);
    const isPhoneNumber = normalizedPhone.length >= 10 && !rawClean.includes("@");

    const email = isPhoneNumber ? `${normalizedPhone}@customer.partsly.in` : sanitizeInput(rawClean);
    const phone = isPhoneNumber
      ? normalizedPhone
      : body.phone
      ? sanitizeInput(normalizePhoneIdentifier(String(body.phone)))
      : undefined;

    if (!name || !rawClean || !rawPassword) {
      return NextResponse.json(
        { success: false, message: "Name, Email or Mobile Number, and Password are required fields." },
        { status: 400 }
      );
    }

    if (!isPhoneNumber && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawClean)) {
      return NextResponse.json(
        { success: false, message: "Please enter a valid email address or 10-digit mobile phone number." },
        { status: 400 }
      );
    }

    if (rawPassword.length < 8) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 8 characters long." },
        { status: 400 }
      );
    }

    // Check if user already exists (by raw identifier or normalized email)
    const existingUser =
      (await getUserByEmailFromDB(rawClean)) ||
      (email !== rawClean ? await getUserByEmailFromDB(email) : null);
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "An account with this Email or Mobile Number already exists. Please sign in." },
        { status: 409 }
      );
    }

    // SECURITY ENFORCEMENT: Open signups are strictly granted "customer" role.
    // Admin roles can NEVER be assigned via signup. Only direct DB initialization can grant admin.
    const role: "customer" = "customer";

    const passwordHash = await hashPassword(rawPassword);

    const newUser = await createUserInDB({
      name,
      email,
      phone,
      role,
      passwordHash,
    });

    // Dispatch Email Verification Token on Signup
    if (email && email.includes("@") && !email.endsWith("@customer.partsly.in")) {
      try {
        const { token: verifyToken } = await createEmailVerificationTokenInDB(newUser.id);
        await sendEmailVerificationEmail(email, verifyToken, name).catch((err) => {
          console.warn("[SIGNUP EMAIL VERIFY WARNING]", err);
        });
      } catch (err) {
        console.warn("[SIGNUP VERIFICATION TOKEN GENERATION FAILED]", err);
      }
    }

    await recordSecurityEvent({
      eventType: "AUTH_SIGNUP",
      actorEmail: email,
      actorId: newUser.id,
      ip: clientIp,
      details: "User signed up with role [customer]",
      severity: "LOW",
    }).catch(() => {});

    // Cryptographically signed HMAC session token
    const token = await createSessionToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      updatedAt: newUser.updatedAt,
    });

    const response = NextResponse.json({
      success: true,
      message: "Account created successfully!",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role,
        avatar: "/avatars/avatar-maker-default.jpg",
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
    if (err?.code === "23505") {
      return NextResponse.json(
        { success: false, message: "An account with this Email or Mobile Number already exists. Please sign in." },
        { status: 409 }
      );
    }
    await recordSecurityEvent({
      eventType: "AUTH_LOGIN_FAILED",
      actorEmail: null,
      ip: clientIp,
      details: `Signup exception: ${err.message}`,
      severity: "HIGH",
    }).catch(() => {});
    return NextResponse.json(
      { success: false, message: "Server error during registration." },
      { status: 500 }
    );
  }
}
