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
  // Exclusively reads from MAINTENANCE_PASSKEY server-side environment variable.
  // Fails closed if the variable is absent or empty.
  const querySecret = searchParams.get("secret") || searchParams.get("dev");
  const envPasskeys = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  // If passkey matches authorized staff codes from environment ONLY
  if (
    !pathname.startsWith("/api") &&
    querySecret &&
    envPasskeys.length > 0 &&
    envPasskeys.includes(querySecret.toLowerCase().trim())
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
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
    return response;
  }

  // 1.5 Service legacy URL redirects (/services/pcb -> /pcb, /services/3d-printing -> /3d-printing)
  if (pathname === "/services/pcb" || pathname === "/services/pcb/") {
    return NextResponse.redirect(new URL("/pcb", req.url), 301);
  }
  if (
    pathname === "/services/3d-printing" ||
    pathname === "/services/3d-printing/" ||
    pathname === "/services/3dprinting" ||
    pathname === "/services/3dprinting/"
  ) {
    return NextResponse.redirect(new URL("/3d-printing", req.url), 301);
  }
  if (pathname === "/services/sourcing" || pathname === "/services/sourcing/") {
    return NextResponse.redirect(new URL("/sourcing", req.url), 301);
  }
  if (
    pathname === "/services/build" ||
    pathname === "/services/build/" ||
    pathname === "/services" ||
    pathname === "/services/"
  ) {
    return NextResponse.redirect(new URL("/build", req.url), 301);
  }

  // 2. Public legal, compliance, service, and asset paths that MUST ALWAYS remain publicly accessible
  // Essential so customers, payment gateway reviewers (Razorpay/PayU) and search engines can inspect services & disclosures
  const isPublicLegalOrAsset =
    pathname === "/build" ||
    pathname.startsWith("/build/") ||
    pathname === "/pcb" ||
    pathname.startsWith("/pcb/") ||
    pathname === "/3d-printing" ||
    pathname.startsWith("/3d-printing/") ||
    pathname === "/sourcing" ||
    pathname.startsWith("/sourcing/") ||
    pathname === "/catalog" ||
    pathname.startsWith("/catalog/") ||
    pathname.startsWith("/product/") ||
    pathname === "/orders" ||
    pathname.startsWith("/orders/") ||
    pathname === "/projects" ||
    pathname.startsWith("/projects/") ||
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
    pathname === "/api/health" ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/webhooks") ||
    pathname.startsWith("/api/cron") ||
    pathname === "/api/orders/expire-unpaid" ||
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

  // 3. Maintenance Mode Gate (Fail-safe enforcement)
  // In production, the site is closed (maintenance on) by default if MAINTENANCE_MODE is missing.
  // It opens to the public ONLY when MAINTENANCE_MODE is explicitly set to "false".
  // In development and test environments, it remains open unless MAINTENANCE_MODE is explicitly "true".
  const isMaintenanceActive =
    process.env.NODE_ENV === "production"
      ? process.env.MAINTENANCE_MODE !== "false"
      : process.env.MAINTENANCE_MODE === "true";

  if (!isMaintenanceActive) {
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
