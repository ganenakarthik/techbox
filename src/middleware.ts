import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken, verifySignedBypassToken } from "@/lib/bypass";

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // 1. Server-Side Secret query bypass for staff & early testers (?secret=...)
  // Strictly verified from server environment variable MAINTENANCE_PASSKEY (never hardcoded in bundle)
  const querySecret = searchParams.get("secret") || searchParams.get("dev");
  const envSecrets = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // If environment passkey is configured and matches
  if (
    !pathname.startsWith("/api") &&
    querySecret &&
    envSecrets.length > 0 &&
    envSecrets.includes(querySecret.toLowerCase().trim())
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
    pathname === "/login" ||
    pathname.startsWith("/login/") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/waitlist") ||
    pathname === "/favicon.ico" ||
    pathname === "/favicon.png" ||
    pathname === "/logo.png" ||
    pathname === "/icon.png" ||
    pathname === "/pa-logo.png" ||
    pathname === "/hero-team.jpg" ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/products") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml";

  if (isPublicLegalOrAsset) {
    return NextResponse.next();
  }

  // 3. Maintenance Mode Gate:
  // By default, the live store is ACTIVE and accessible to all visitors.
  // Maintenance mode only activates if MAINTENANCE_MODE is explicitly set to "true".
  const isMaintenanceModeActive = process.env.MAINTENANCE_MODE === "true";

  if (!isMaintenanceModeActive) {
    // Store is LIVE! Guest mode visitors and search engines access the full catalog normally.
    return NextResponse.next();
  }

  // 4. When MAINTENANCE_MODE is "true", allow staff with bypass cookie or verified session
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

  // Rewrite unauthenticated public visitors to /maintenance during active maintenance mode
  const maintenanceUrl = req.nextUrl.clone();
  maintenanceUrl.pathname = "/maintenance";
  const response = NextResponse.rewrite(maintenanceUrl, {
    status: 503,
    statusText: "Service Unavailable - Pre-Launch Maintenance",
  });
  response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
  response.headers.set("Retry-After", "86400");
  return response;
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static files, favicon, etc.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
