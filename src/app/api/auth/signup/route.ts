import { NextResponse } from "next/server";
import { getUserByEmailFromDB, createUserInDB } from "@/lib/neon";
import { isSoleAdminIdentifier, hashPassword, sanitizeInput, recordSecurityEvent } from "@/lib/security";
import { createSessionToken } from "@/lib/auth";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = checkRateLimit({
      key: `signup:${clientIp}`,
      limit: 5,
      windowMs: 10 * 60 * 1000, // 5 signups per 10 minutes per IP
    });

    if (!rateLimit.success) {
      recordSecurityEvent("RATE_LIMIT_EXCEEDED", clientIp, "Too many signup attempts", "HIGH");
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
    const digitsOnly = rawClean.replace(/\D/g, "");
    const isPhoneNumber = digitsOnly.length >= 10 && !rawClean.includes("@");

    const email = isPhoneNumber ? `${digitsOnly}@customer.partsly.in` : sanitizeInput(rawClean);
    const phone = isPhoneNumber ? digitsOnly : body.phone ? sanitizeInput(String(body.phone)) : undefined;

    if (!name || !rawClean || !rawPassword) {
      return NextResponse.json(
        { success: false, message: "Name, Email or Mobile Number, and Password are required fields." },
        { status: 400 }
      );
    }

    if (rawPassword.length < 6) {
      return NextResponse.json(
        { success: false, message: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await getUserByEmailFromDB(rawClean);
    if (existingUser) {
      return NextResponse.json(
        { success: false, message: "An account with this Email or Mobile Number already exists. Please sign in." },
        { status: 409 }
      );
    }

    // Role assignment based on admin authorization rules
    const role: "admin" | "customer" =
      isSoleAdminIdentifier(email) || isSoleAdminIdentifier(phone) || isSoleAdminIdentifier(rawClean)
        ? "admin"
        : "customer";

    const passwordHash = await hashPassword(rawPassword);

    const newUser = await createUserInDB({
      name,
      email,
      phone,
      role,
      passwordHash,
    });

    recordSecurityEvent(
      "AUTH_SIGNUP",
      email,
      `User signed up with role [${role}]`,
      role === "admin" ? "HIGH" : "LOW"
    );

    // Cryptographically signed HMAC session token
    const token = await createSessionToken({
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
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
    recordSecurityEvent("AUTH_LOGIN_FAILED", "unknown", `Signup exception: ${err.message}`, "HIGH");
    return NextResponse.json(
      { success: false, message: "Server error during registration." },
      { status: 500 }
    );
  }
}
