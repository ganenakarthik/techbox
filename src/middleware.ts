import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken, verifySignedBypassToken } from "@/lib/bypass";

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // 0. Re-lock / Exit Preview (?lock=true or ?logout=true)
  const isLockRequested = searchParams.get("lock") === "true" || searchParams.get("logout") === "true";
  if (isLockRequested) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("lock");
    url.searchParams.delete("logout");
    url.pathname = "/maintenance";
    const response = NextResponse.redirect(url);
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

  // 1. Server-Side Secret query bypass for staff & early testers (?secret=...)
  const querySecret = searchParams.get("secret") || searchParams.get("dev");
  const defaultSecrets = [
    "partsly",
    "partsly2026",
    "hardwaredev2026",
    "ganen",
    "ganen2026",
    "admin123",
    "9014808515",
  ];
  const envSecrets = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const validSecrets = Array.from(new Set([...defaultSecrets, ...envSecrets]));

  // If passkey matches authorized staff codes
  if (
    !pathname.startsWith("/api") &&
    querySecret &&
    validSecrets.includes(querySecret.toLowerCase().trim())
  ) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("secret");
    url.searchParams.delete("dev");
    url.pathname = "/";
    const response = NextResponse.redirect(url);
    const signedToken = await createSignedBypassToken();
    response.cookies.set("partsly_dev_bypass", signedToken, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  }

  // 2. Public legal, compliance, and asset paths that MUST ALWAYS remain publicly accessible
  // Essential so Payment Gateway reviewers (Razorpay/PayU) and search engines can inspect legal & policy disclosures
  const isPublicLegalOrAsset =
    pathname === "/privacy" ||
    pathname.startsWith("/privacy/") ||
    pathname === "/terms" ||
    pathname.startsWith("/terms/") ||
    pathname === "/returns" ||
    pathname.startsWith("/returns/") ||
    pathname === "/shipping" ||
    pathname.startsWith("/shipping/") ||
    pathname === "/contact" ||
    pathname.startsWith("/contact/") ||
    pathname === "/about" ||
    pathname.startsWith("/about/") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/waitlist") ||
    pathname === "/favicon.ico" ||
    pathname === "/favicon.png" ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/logo.png" ||
    pathname === "/icon.png" ||
    pathname === "/pa-logo.png" ||
    pathname === "/og-image.png" ||
    pathname === "/hero-team.jpg" ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/products") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml";

  if (isPublicLegalOrAsset) {
    return NextResponse.next();
  }

  // 3. Maintenance Mode Gate:
  // Pre-launch site is IN MAINTENANCE MODE by default for all public visitors.
  // Only explicitly passing MAINTENANCE_MODE="false" will make the site open to the public.
  const isMaintenanceDisabled = process.env.MAINTENANCE_MODE === "false";

  if (isMaintenanceDisabled) {
    return NextResponse.next();
  }

  // 4. When maintenance mode is active, allow staff with valid bypass cookie or verified session
  const devBypassCookie = req.cookies.get("partsly_dev_bypass")?.value;
  const sessionCookie = req.cookies.get("partsly_session")?.value;

  const isBypassValid = devBypassCookie ? await verifySignedBypassToken(devBypassCookie) : false;

  if (isBypassValid || sessionCookie) {
    return NextResponse.next();
  }

  // If already navigating to /maintenance explicitly, serve with 503 + noindex
  if (pathname === "/maintenance" || pathname.startsWith("/maintenance/")) {
    const response = NextResponse.next();
    response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
    response.headers.set("Retry-After", "86400");
    return response;
  }

  // 4. Default: Redirect all unauthenticated public visitors to /maintenance
  const maintenanceUrl = req.nextUrl.clone();
  maintenanceUrl.pathname = "/maintenance";
  return NextResponse.redirect(maintenanceUrl);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files, favicon, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
