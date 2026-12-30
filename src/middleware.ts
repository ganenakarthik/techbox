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
    ? `'self' 'unsafe-inline' 'unsafe-eval' https://checkout.razorpay.com https://accounts.google.com https://static.cloudflareinsights.com`
    : `'self' 'unsafe-inline' https://checkout.razorpay.com https://accounts.google.com https://static.cloudflareinsights.com`;

  const csp = `
    default-src 'self';
    script-src ${scriptSrc};
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    font-src 'self' https://fonts.gstatic.com data:;
    img-src 'self' data: blob: https://lh3.googleusercontent.com https://checkout.razorpay.com https://*.r2.cloudflarestorage.com https://cdn.shopify.com https://images.unsplash.com https://5.imimg.com;
    connect-src 'self' https://*.razorpay.com https://api.razorpay.com https://*.neon.tech https://*.google.com https://*.ingest.sentry.io https://*.sentry.io https://cloudflareinsights.com;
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

  // 0. Clean legacy maintenance / lock query parameters (?secret=..., ?dev=..., ?lock=..., ?logout=...)
  if (searchParams.has("secret") || searchParams.has("dev") || searchParams.has("lock") || searchParams.has("logout")) {
    const url = req.nextUrl.clone();
    url.searchParams.delete("secret");
    url.searchParams.delete("dev");
    url.searchParams.delete("lock");
    url.searchParams.delete("logout");
    return applyCsp(NextResponse.redirect(url, 301));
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
    pathname.startsWith("/shop/") ||
    pathname === "/store" ||
    pathname === "/store/" ||
    pathname === "/categories" ||
    pathname === "/categories/" ||
    pathname === "/category" ||
    pathname === "/category/"
  ) {
    return applyCsp(NextResponse.redirect(new URL("/catalog", req.url), 301));
  }
  if (pathname.startsWith("/projects/")) {
    return applyCsp(NextResponse.redirect(new URL("/projects", req.url), 301));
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
  if (
    pathname === "/products/towerpro-sg90-micro-servo-motor-9g" ||
    pathname === "/products/towerpro-sg90-micro-servo-motor-9g/"
  ) {
    return applyCsp(NextResponse.redirect(new URL("/catalog?q=SG90", req.url), 301));
  }
  if (pathname.startsWith("/products/") && !/\.(jpg|jpeg|png|webp|avif|svg|gif)$/i.test(pathname)) {
    const slug = pathname.replace(/^\/products\//, "");
    const cleanSlug = slug.trim().toLowerCase().replace(/-+/g, "-").replace(/^-+|-+$/g, "");
    return applyCsp(NextResponse.redirect(new URL(`/product/${cleanSlug || slug}`, req.url), 301));
  }

  // 1.7 Canonical trailing/leading/repeated hyphen 301 redirect for product and datasheet URLs
  if (pathname.startsWith("/product/") || pathname.startsWith("/datasheets/")) {
    const isDatasheet = pathname.startsWith("/datasheets/");
    const prefix = isDatasheet ? "/datasheets/" : "/product/";
    const rawSlug = pathname.slice(prefix.length);
    if (rawSlug && (rawSlug.startsWith("-") || rawSlug.endsWith("-") || rawSlug.includes("--"))) {
      const cleanSlug = rawSlug.replace(/-+/g, "-").replace(/^-+|-+$/g, "");
      if (cleanSlug && cleanSlug !== rawSlug) {
        const redirectUrl = req.nextUrl.clone();
        redirectUrl.pathname = `${prefix}${cleanSlug}`;
        return applyCsp(NextResponse.redirect(redirectUrl, 301));
      }
    }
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
    pathname === "/llms.txt" ||
    pathname === "/api/health" ||
    pathname.startsWith("/api/bypass") ||
    pathname.startsWith("/api/webhooks") ||
    pathname.startsWith("/api/cron") ||
    pathname === "/api/orders/expire-unpaid";

  if (isSystemAssetOrWebhook) {
    return createNext();
  }

  // 3. Maintenance Mode Permanently Deactivated:
  // The full Partsly store is completely open to the public without maintenance screens or passkeys.
  // Any legacy requests to /maintenance automatically redirect permanently to the homepage.
  if (pathname === "/maintenance" || pathname.startsWith("/maintenance/")) {
    const homeUrl = req.nextUrl.clone();
    homeUrl.pathname = "/";
    return applyCsp(NextResponse.redirect(homeUrl, 301));
  }

  // 4. Normal Public Store Mode: Pass through all legitimate traffic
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
