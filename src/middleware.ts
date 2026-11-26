import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken, verifySignedBypassToken } from "@/lib/bypass";

export function generateCspWithNonce(): { nonce: string; csp: string } {
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  const nonce = btoa(String.fromCharCode(...bytes));
  const isDev = process.env.NODE_ENV === "development";
  const scriptSrc = isDev
    ? `'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://accounts.google.com`
    : `'self' 'unsafe-inline' https://checkout.razorpay.com https://accounts.google.com`;

  const csp = `
    default-src 'self';
    script-src ${scriptSrc};
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com data:;
    img-src 'self' data: blob: https:;
    connect-src 'self' https://*.razorpay.com https://api.razorpay.com https://*.neon.tech https://*.google.com https://*.ingest.sentry.io https://*.sentry.io;
    frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com;
    frame-ancestors 'none';
    object-src 'none';
    base-uri 'self';
  `.replace(/\s{2,}/g, " ").trim();

  return { nonce, csp };
}

export async function middleware(req: NextRequest) {
  const { nonce, csp } = generateCspWithNonce();
  const requestHeaders = new Headers(req.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("content-security-policy", csp);

  const createNext = () => {
    const res = NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    });
    res.headers.set("Content-Security-Policy", csp);
    res.headers.set("x-nonce", nonce);
    return res;
  };

  const applyCsp = (res: NextResponse) => {
    res.headers.set("Content-Security-Policy", csp);
    res.headers.set("x-nonce", nonce);
    return res;
  };

  const { pathname, searchParams } = req.nextUrl;

  // 00. Source Code & Information Disclosure Defense (CWE-538, CWE-540, CWE-200)
  // Strictly blocks public probing of .git, .env, .svn, .hg, .vscode, credentials, and configuration files
  const lowercasePath = pathname.toLowerCase();
  const isSensitiveProbe =
    lowercasePath === "/.git" ||
    lowercasePath.startsWith("/.git/") ||
    lowercasePath.includes("/.git/") ||
    lowercasePath.endsWith("/.git") ||
    lowercasePath === "/.env" ||
    lowercasePath.startsWith("/.env") ||
    lowercasePath.includes("/.env") ||
    lowercasePath === "/.svn" ||
    lowercasePath.startsWith("/.svn/") ||
    lowercasePath === "/.hg" ||
    lowercasePath.startsWith("/.hg/") ||
    lowercasePath === "/.bzr" ||
    lowercasePath.startsWith("/.bzr/") ||
    lowercasePath === "/.ds_store" ||
    lowercasePath.endsWith("/.ds_store") ||
    lowercasePath.startsWith("/.vscode/") ||
    lowercasePath.startsWith("/.idea/") ||
    lowercasePath === "/package.json" ||
    lowercasePath === "/package-lock.json" ||
    lowercasePath === "/tsconfig.json" ||
    lowercasePath.startsWith("/next.config");

  if (isSensitiveProbe) {
    return new NextResponse("404 Not Found", {
      status: 404,
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "X-Robots-Tag": "noindex, nofollow, noarchive",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  // 0. Re-lock / Exit Preview (?lock=true or ?logout=true)
  const isLockRequested = searchParams.get("lock") === "true" || searchParams.get("logout") === "true";
  if (isLockRequested) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("lock");
    url.searchParams.delete("logout");
    url.pathname = "/maintenance";
    const response = applyCsp(NextResponse.redirect(url));
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

  // 1. Server-Side Secret query bypass for staff & early testers (?secret=...)
  // Exclusively reads from MAINTENANCE_PASSKEY server-side environment variable.
  // Fails closed if the variable is absent or empty.
  const querySecret = searchParams.get("secret") || searchParams.get("dev");
  const envPasskeys = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const cleanQuerySecret = querySecret ? querySecret.toLowerCase().trim() : "";
  const isQuerySecretMatch =
    cleanQuerySecret && envPasskeys.length > 0
      ? envPasskeys.some((k) => constantTimeEqual(cleanQuerySecret, k))
      : false;

  // If passkey matches authorized staff codes from environment ONLY
  if (!pathname.startsWith("/api") && isQuerySecretMatch) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("secret");
    url.searchParams.delete("dev");
    url.pathname = "/";
    const response = applyCsp(NextResponse.redirect(url));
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
    return applyCsp(NextResponse.redirect(new URL("/pcb", req.url), 301));
  }
  if (
    pathname === "/services/3d-printing" ||
    pathname === "/services/3d-printing/" ||
    pathname === "/services/3dprinting" ||
    pathname === "/services/3dprinting/"
  ) {
    return applyCsp(NextResponse.redirect(new URL("/3d-printing", req.url), 301));
  }
  if (pathname === "/services/sourcing" || pathname === "/services/sourcing/") {
    return applyCsp(NextResponse.redirect(new URL("/sourcing", req.url), 301));
  }
  if (
    pathname === "/services/build" ||
    pathname === "/services/build/" ||
    pathname === "/services" ||
    pathname === "/services/"
  ) {
    return applyCsp(NextResponse.redirect(new URL("/build", req.url), 301));
  }

  // 1.6 Catalog and legacy commerce redirects
  if (
    pathname === "/products" ||
    pathname === "/products/" ||
    pathname === "/shop" ||
    pathname === "/shop/" ||
    pathname === "/store" ||
    pathname === "/store/" ||
    pathname === "/categories" ||
    pathname === "/categories/" ||
    pathname === "/category" ||
    pathname === "/category/"
  ) {
    return applyCsp(NextResponse.redirect(new URL("/catalog", req.url), 301));
  }
  if (pathname === "/cancellation" || pathname === "/cancellation/") {
    return applyCsp(NextResponse.redirect(new URL("/returns", req.url), 301));
  }
  if (pathname === "/shipping-policy" || pathname === "/shipping-policy/") {
    return applyCsp(NextResponse.redirect(new URL("/shipping", req.url), 301));
  }
  if (pathname === "/payment-info" || pathname === "/payment-info/") {
    return applyCsp(NextResponse.redirect(new URL("/terms", req.url), 301));
  }
  if (pathname === "/account/orders" || pathname === "/account/orders/") {
    return applyCsp(NextResponse.redirect(new URL("/orders", req.url), 301));
  }
  if (pathname.startsWith("/products/") && !/\.(jpg|jpeg|png|webp|avif|svg|gif)$/i.test(pathname)) {
    const slug = pathname.replace(/^\/products\//, "");
    return applyCsp(NextResponse.redirect(new URL(`/product/${slug}`, req.url), 301));
  }

  // 2. Technical System Assets & Webhooks that must always pass through
  const isSystemAssetOrWebhook =
    pathname.startsWith("/_next") ||
    pathname.startsWith("/brand") ||
    (pathname.startsWith("/products/") && /\.(jpg|jpeg|png|webp|avif|svg|gif)$/i.test(pathname)) ||
    pathname === "/favicon.ico" ||
    pathname === "/favicon.png" ||
    pathname === "/apple-touch-icon.png" ||
    pathname === "/logo.png" ||
    pathname === "/icon.png" ||
    pathname === "/pa-logo.png" ||
    pathname === "/og-image.png" ||
    pathname === "/hero-team.jpg" ||
    pathname === "/robots.txt" ||
    pathname === "/sitemap.xml" ||
    pathname === "/api/health" ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/webhooks") ||
    pathname.startsWith("/api/cron") ||
    pathname === "/api/orders/expire-unpaid";

  if (isSystemAssetOrWebhook) {
    return createNext();
  }

  // 3. Maintenance Mode Gate
  // Maintenance mode is ACTIVE ONLY when explicitly enabled via MAINTENANCE_MODE="true".
  // By default, the full store is completely open to the public without maintenance screens.
  const isMaintenanceActive = process.env.MAINTENANCE_MODE === "true";

  // When maintenance mode is OFF, automatically redirect any /maintenance requests to homepage
  if (!isMaintenanceActive && (pathname === "/maintenance" || pathname.startsWith("/maintenance/"))) {
    const homeUrl = req.nextUrl.clone();
    homeUrl.pathname = "/";
    return applyCsp(NextResponse.redirect(homeUrl, 307));
  }

  if (isMaintenanceActive) {
    // 3a. Staff Bypass Verification (Cookie with cryptographic HMAC-SHA256 signature or authenticated session)
    const devBypassCookie = req.cookies.get("partsly_dev_bypass")?.value;
    const sessionCookie = req.cookies.get("partsly_session")?.value;
    const isBypassValid = devBypassCookie ? await verifySignedBypassToken(devBypassCookie) : false;

    if (isBypassValid || sessionCookie) {
      return createNext();
    }

    // 3b. Serve maintenance page itself with 503 + noindex
    if (pathname === "/maintenance" || pathname.startsWith("/maintenance/")) {
      const response = createNext();
      response.headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      response.headers.set("Retry-After", "86400");
      return response;
    }

    // 3c. Social Preview Crawler Passthrough (WhatsApp, Twitter/X, Telegram, LinkedIn, Slack)
    // Allows social crawlers to inspect <head> Open Graph meta tags so shared link previews render rich cards
    const userAgent = (req.headers.get("user-agent") || "").toLowerCase();
    const isSocialCrawler =
      userAgent.includes("facebookexternalhit") ||
      userAgent.includes("whatsapp") ||
      userAgent.includes("twitterbot") ||
      userAgent.includes("telegrambot") ||
      userAgent.includes("linkedinbot") ||
      userAgent.includes("slackbot");

    if (isSocialCrawler && (pathname === "/" || pathname.startsWith("/product/"))) {
      return createNext();
    }

    // 3d. Statutory Legal Disclosures & Support Desk (Strictly rendered within isolated maintenance sandbox)
    // Preserves requested URL for payment gateway reviewers (Razorpay/PayU) while preventing store shell leakage
    const isStatutoryLegalOnly =
      pathname === "/privacy" ||
      pathname === "/terms" ||
      pathname === "/returns" ||
      pathname === "/shipping" ||
      pathname === "/contact" ||
      pathname === "/about";

    if (isStatutoryLegalOnly) {
      const rewriteUrl = req.nextUrl.clone();
      rewriteUrl.pathname = "/maintenance";
      rewriteUrl.searchParams.set("doc", pathname.replace("/", ""));
      return applyCsp(NextResponse.rewrite(rewriteUrl));
    }

    // 3d. COMPLETE STORE LOCKDOWN: Redirect all unauthenticated public visitors
    // Covers /catalog, /product/*, /cart, /pcb, /3d-printing, /orders, /sourcing, /build, etc.
    const maintenanceUrl = req.nextUrl.clone();
    maintenanceUrl.pathname = "/maintenance";
    return applyCsp(NextResponse.redirect(maintenanceUrl));
  }

  // 4. Normal Public Store Mode (When MAINTENANCE_MODE === "false")
  return createNext();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except Next static chunks and favicon,
     * ensuring sensitive dotfile probes (.git, .env, etc.) are ALWAYS inspected and blocked.
     */
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
