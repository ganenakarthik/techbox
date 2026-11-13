import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const clientId = (process.env.GOOGLE_CLIENT_ID || "").trim();
  const rawHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const cleanHost = rawHost.split(":")[0].toLowerCase();

  // Strict host validation to prevent Host header poisoning
  const isLocalHost = cleanHost === "localhost" || cleanHost === "127.0.0.1";
  const appUrl = isLocalHost
    ? `http://${rawHost}`
    : (process.env.NEXT_PUBLIC_APP_URL || "https://partsly.in");

  if (!clientId) {
    const errorUrl = new URL("/login", req.url);
    errorUrl.searchParams.set("error", "google_unconfigured");
    return NextResponse.redirect(errorUrl);
  }

  // Cryptographically sign state with HMAC so it survives cross-site cookie drops
  const hmacSecret = process.env.SESSION_SECRET || process.env.GOOGLE_CLIENT_SECRET || (process.env.NODE_ENV === "test" ? "test-oauth-hmac-secret-min16chars" : undefined);
  if (!hmacSecret || hmacSecret.length < 16) {
    console.error("SESSION_SECRET or GOOGLE_CLIENT_SECRET must be configured for OAuth state signing.");
    const errorUrl = new URL("/login", req.url);
    errorUrl.searchParams.set("error", "oauth_unconfigured");
    return NextResponse.redirect(errorUrl);
  }

  const redirectUri = `${appUrl}/api/auth/google/callback`;

  const nonce = crypto.randomBytes(16).toString("hex");
  const timestamp = Date.now().toString();
  const payload = `${nonce}_${timestamp}`;
  const sig = crypto.createHmac("sha256", hmacSecret).update(payload).digest("hex");
  const state = `${payload}_${sig}`;

  const googleAuthUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  googleAuthUrl.searchParams.set("client_id", clientId);
  googleAuthUrl.searchParams.set("redirect_uri", redirectUri);
  googleAuthUrl.searchParams.set("response_type", "code");
  googleAuthUrl.searchParams.set("scope", "openid email profile");
  googleAuthUrl.searchParams.set("state", state);
  googleAuthUrl.searchParams.set("prompt", "select_account");

  const response = NextResponse.redirect(googleAuthUrl.toString());
  // Set lax cookie as supplementary check
  response.cookies.set("partsly_google_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600, // 10 minutes
  });

  return response;
}
