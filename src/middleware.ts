import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken, verifySignedBypassToken } from "@/lib/security";

export async function middleware(req: NextRequest) {
  const { pathname, searchParams } = req.nextUrl;

  // 1. Secret query bypass for page navigations: e.g. /?secret=... or /maintenance?secret=...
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

  // Do not redirect API routes - they must process parameters directly
  if (!pathname.startsWith("/api") && querySecret && validSecrets.includes(querySecret.toLowerCase().trim())) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("secret");
    url.searchParams.delete("dev");
    url.pathname = "/";
    const response = NextResponse.redirect(url);
    const signedToken = await createSignedBypassToken();
    response.cookies.set("partsly_dev_bypass", signedToken, {
      path: "/",
      sameSite: "lax",
    });
    return response;
  }

  // 2. Public bypass paths that should never be blocked
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/api/waitlist") ||
    pathname.startsWith("/login") ||
    pathname.startsWith("/admin") ||
    pathname === "/maintenance" ||
    pathname === "/favicon.ico" ||
    pathname === "/favicon.png" ||
    pathname === "/logo.png" ||
    pathname === "/icon.png" ||
    pathname === "/pa-logo.png" ||
    pathname === "/hero-team.jpg" ||
    pathname.startsWith("/brand") ||
    pathname.startsWith("/maintenance") ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml"
  ) {
    return NextResponse.next();
  }

  // 3. Cryptographically verify Developer Bypass Cookie or Active Session
  const devBypassCookie = req.cookies.get("partsly_dev_bypass")?.value;
  const sessionCookie = req.cookies.get("partsly_session")?.value;

  const isBypassValid = devBypassCookie ? await verifySignedBypassToken(devBypassCookie) : false;

  if (isBypassValid || sessionCookie) {
    return NextResponse.next();
  }

  // 4. Default: Redirect all public visitors to /maintenance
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
