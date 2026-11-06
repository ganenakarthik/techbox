import { NextRequest, NextResponse } from "next/server";
import { getUserByEmailFromDB, createUserInDB } from "@/lib/neon";
import { createSessionToken } from "@/lib/auth";
import { recordSecurityEvent } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const storedState = req.cookies.get("partsly_google_state")?.value;
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
  const isPartsly = host.includes("partsly.in");

  const appUrl = isPartsly
    ? "https://partsly.in"
    : isLocal
    ? `http://${host}`
    : (process.env.NEXT_PUBLIC_APP_URL || "https://partsly.in");

  if (error || !code || !state || state !== storedState) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("error", "google_auth_failed");
    return NextResponse.redirect(loginUrl);
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("error", "google_unconfigured");
    return NextResponse.redirect(loginUrl);
  }

  try {
    const redirectUri = `${appUrl}/api/auth/google/callback`;

    // 1. Exchange code for tokens
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      throw new Error("Failed to exchange code with Google");
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch User Profile
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      throw new Error("Failed to fetch Google user profile");
    }

    const googleUser = await userRes.json();
    const email = (googleUser.email || "").toLowerCase().trim();
    const name = googleUser.name || "Partsly Maker";

    if (!email) {
      throw new Error("No email provided by Google account");
    }

    // 3. Find or Create User in Neon DB
    let user = await getUserByEmailFromDB(email);
    if (!user) {
      user = await createUserInDB({
        name,
        email,
        role: "customer",
        passwordHash: "GOOGLE_OAUTH_ACCOUNT",
      });
      recordSecurityEvent("AUTH_SIGNUP", email, "User created via Google OAuth", "LOW");
    } else {
      recordSecurityEvent("AUTH_LOGIN_SUCCESS", email, "User logged in via Google OAuth", "LOW");
    }

    // 4. Create 30-Day Session Token
    const sessionToken = await createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });

    const response = NextResponse.redirect(new URL("/", req.url));

    // Clear state cookie & set 30-day session cookie
    response.cookies.delete("partsly_google_state");
    response.cookies.set("partsly_session", sessionToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });

    return response;
  } catch (err: any) {
    recordSecurityEvent("AUTH_LOGIN_FAILED", "google_oauth", `OAuth error: ${err.message}`, "MEDIUM");
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("error", "google_auth_error");
    return NextResponse.redirect(loginUrl);
  }
}
