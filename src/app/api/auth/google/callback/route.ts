import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { getUserByEmailFromDB, createUserInDB, setUserRoleInDB, markUserVerifiedInDB, updateUserProfileInDB } from "@/lib/db";
import { createSessionToken, resolveOAuthAppUrl, getOAuthStateSecret } from "@/lib/auth";
import { getClientIp } from "@/lib/rateLimit";
import { recordSecurityEvent } from "@/lib/security";

export const dynamic = "force-dynamic";

function isStateValid(state: string | null, storedCookieState: string | undefined): boolean {
  if (!state) return false;

  // 1. Check if identical to cookie
  if (storedCookieState && state === storedCookieState) {
    return true;
  }

  // 2. Cryptographic HMAC verification (for cases where cross-site cookies were dropped)
  try {
    const parts = state.split("_");
    if (parts.length === 3) {
      const [nonce, timestampStr, sig] = parts;
      const timestamp = parseInt(timestampStr, 10);
      // Valid for 15 minutes
      if (!isNaN(timestamp) && Date.now() - timestamp < 15 * 60 * 1000) {
        const hmacSecret = getOAuthStateSecret();
        if (!hmacSecret || hmacSecret.length < 16) return false;
        const payload = `${nonce}_${timestampStr}`;
        const expectedSig = crypto.createHmac("sha256", hmacSecret).update(payload).digest("hex");
        const sigBuf = Buffer.from(sig);
        const expectedBuf = Buffer.from(expectedSig);
        if (sigBuf.length === expectedBuf.length && crypto.timingSafeEqual(sigBuf, expectedBuf)) {
          return true;
        }
      }
    }
  } catch {}

  return false;
}

export async function GET(req: NextRequest) {
  const clientIp = getClientIp(req);
  const { searchParams } = req.nextUrl;
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");
  const errorDescription = searchParams.get("error_description");

  const storedState = req.cookies.get("partsly_google_state")?.value;
  const appUrl = resolveOAuthAppUrl(req);

  if (error) {
    console.warn("Google OAuth callback returned error:", error, errorDescription);
    const loginUrl = new URL("/login", appUrl);
    loginUrl.searchParams.set("error", error === "access_denied" ? "access_denied" : "google_auth_failed");
    return NextResponse.redirect(loginUrl);
  }

  if (!code || !state || !isStateValid(state, storedState)) {
    console.warn("Google OAuth callback state or code invalid:", {
      hasCode: !!code,
      hasState: !!state,
      hasStoredCookie: !!storedState,
    });
    const loginUrl = new URL("/login", appUrl);
    loginUrl.searchParams.set("error", "google_state_invalid");
    return NextResponse.redirect(loginUrl);
  }

  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || "").trim();

  if (!clientId || !clientSecret) {
    const loginUrl = new URL("/login", appUrl);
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
      const errText = await tokenRes.text();
      console.error("Failed to exchange code with Google:", { status: tokenRes.status, redirectUri, errText });
      const loginUrl = new URL("/login", appUrl);
      loginUrl.searchParams.set("error", "google_token_exchange_failed");
      return NextResponse.redirect(loginUrl);
    }

    const tokenData = await tokenRes.json();
    const accessToken = tokenData.access_token;

    // 2. Fetch User Profile
    const userRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!userRes.ok) {
      console.error("Failed to fetch Google user profile:", userRes.status);
      const loginUrl = new URL("/login", appUrl);
      loginUrl.searchParams.set("error", "google_profile_failed");
      return NextResponse.redirect(loginUrl);
    }

    const googleUser = await userRes.json();
    const email = (googleUser.email || "").toLowerCase().trim();
    const name = googleUser.name || "Partsly Maker";
    const picture = typeof googleUser.picture === "string" ? googleUser.picture : "";

    if (!email) {
      throw new Error("No email provided by Google account");
    }

    // 3. Find or Create User in Neon DB with Admin Role Verification
    const configuredAdminEmails = (process.env.ADMIN_EMAILS || "admin@partsly.in,ganenakartiks7@gmail.com,reddybhanuprakash71@gmail.com")
      .split(",")
      .map((e) => e.trim().toLowerCase());
    const isDesignatedAdmin = configuredAdminEmails.includes(email);

    let user = await getUserByEmailFromDB(email);
    if (!user) {
      user = await createUserInDB({
        name,
        email,
        role: isDesignatedAdmin ? "admin" : "customer",
        passwordHash: "GOOGLE_OAUTH_ACCOUNT",
        isVerified: true,
        avatar: picture || "",
      });
      await recordSecurityEvent({
        eventType: "AUTH_SIGNUP",
        actorEmail: email,
        actorId: user.id,
        details: isDesignatedAdmin ? "Executive Admin created via Google OAuth" : "User created via Google OAuth",
        severity: "LOW",
        ip: clientIp,
      }).catch(() => {});
    } else {
      if (isDesignatedAdmin && user.role !== "admin") {
        await setUserRoleInDB(email, "admin").catch(() => {});
        user.role = "admin";
      }
      if (picture && user.avatar !== picture) {
        await updateUserProfileInDB({
          userId: user.id,
          userEmail: email,
          avatar: picture,
        }).catch(() => {});
        user.avatar = picture;
      }
      await recordSecurityEvent({
        eventType: "AUTH_LOGIN_SUCCESS",
        actorEmail: email,
        actorId: user.id,
        details: "User logged in via Google OAuth",
        severity: "LOW",
        ip: clientIp,
      }).catch(() => {});
    }

    if (user?.id && !user.isVerified) {
      await markUserVerifiedInDB(user.id).catch(() => {});
      user.isVerified = true;
    }

    // 4. Create 30-Day Session Token
    const sessionToken = await createSessionToken({
      id: user.id,
      email: user.email,
      role: user.role,
      updatedAt: user.updatedAt,
    });

    const response = NextResponse.redirect(new URL("/", appUrl));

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
    console.error("[GOOGLE OAUTH CALLBACK ERROR]", err?.message || err);
    await recordSecurityEvent({
      eventType: "AUTH_LOGIN_FAILED",
      actorEmail: null,
      details: `OAuth error: ${err?.message || String(err)}`,
      severity: "MEDIUM",
      ip: clientIp,
    }).catch(() => {});
    const loginUrl = new URL("/login", appUrl);
    loginUrl.searchParams.set("error", "google_auth_error");
    return NextResponse.redirect(loginUrl);
  }
}
