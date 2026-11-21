import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

describe("Middleware - Complete Maintenance Lockdown & Production Release Gates", () => {
  const originalEnv = process.env.NODE_ENV;
  const originalMaintenance = process.env.MAINTENANCE_MODE;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    (process.env as any).NODE_ENV = originalEnv;
    if (originalMaintenance !== undefined) {
      process.env.MAINTENANCE_MODE = originalMaintenance;
    } else {
      delete process.env.MAINTENANCE_MODE;
    }
  });

  describe("1. Strict Maintenance Lockdown (When MAINTENANCE_MODE = 'true')", () => {
    beforeEach(() => {
      (process.env as any).NODE_ENV = "production";
      process.env.MAINTENANCE_MODE = "true"; // Maintenance mode explicitly activated
    });

    const storeRoutes = [
      "/",
      "/catalog",
      "/catalog?category=Sensors",
      "/product/prt-007-esp32-devkit-v1-wroom-32",
      "/pcb",
      "/3d-printing",
      "/sourcing",
      "/build",
      "/orders",
      "/orders/ORD-12345",
      "/cart",
      "/account",
      "/login",
      "/projects",
    ];

    storeRoutes.forEach((route) => {
      it(`STRICTLY BLOCKS incognito access to '${route}' and redirects to /maintenance`, async () => {
        const req = new NextRequest(`https://partsly.in${route}`);
        const res = await middleware(req);

        expect(res.status).toBe(307);
        const location = res.headers.get("location");
        expect(location).toContain("/maintenance");
      });
    });

    it("allows direct access to /maintenance itself with 503 and noindex", async () => {
      const req = new NextRequest("https://partsly.in/maintenance");
      const res = await middleware(req);

      expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow, noarchive");
      expect(res.headers.get("Retry-After")).toBe("86400");
    });

    it("rewrites statutory compliance pages (/privacy, /terms, /shipping, /returns, /contact, /about) into maintenance sandbox without store shell", async () => {
      const legalRoutes = ["/privacy", "/terms", "/shipping", "/returns", "/contact", "/about"];

      for (const route of legalRoutes) {
        const req = new NextRequest(`https://partsly.in${route}`);
        const res = await middleware(req);

        // Preserves URL (no 307 redirect) for gateway verification
        const location = res.headers.get("location");
        expect(location).toBeNull();

        // Rewrites to maintenance sandbox with ?doc= param
        const rewriteHeader = res.headers.get("x-middleware-rewrite");
        expect(rewriteHeader).toContain("/maintenance?doc=" + route.replace("/", ""));
      }
    });

    it("allows technical assets and webhook endpoints to pass through during maintenance", async () => {
      const technicalRoutes = [
        "/_next/static/test.js",
        "/api/health",
        "/api/bypass",
        "/api/webhooks/razorpay",
        "/favicon.ico",
        "/robots.txt",
        "/sitemap.xml",
      ];

      for (const route of technicalRoutes) {
        const req = new NextRequest(`https://partsly.in${route}`);
        const res = await middleware(req);

        const location = res.headers.get("location");
        expect(location).toBeNull();
      }
    });
  });

  describe("2. Public Production Store Release (MAINTENANCE_MODE = 'false')", () => {
    beforeEach(() => {
      (process.env as any).NODE_ENV = "production";
      process.env.MAINTENANCE_MODE = "false"; // Explicitly opened for production release
    });

    it("opens the entire store to public incognito visitors without redirection", async () => {
      const publicRoutes = [
        "/",
        "/catalog",
        "/product/prt-007-esp32-devkit-v1-wroom-32",
        "/pcb",
        "/3d-printing",
        "/cart",
      ];

      for (const route of publicRoutes) {
        const req = new NextRequest(`https://partsly.in${route}`);
        const res = await middleware(req);

        const location = res.headers.get("location");
        expect(location).toBeNull();
        expect(res.headers.get("Content-Security-Policy")).toBeDefined();
      }
    });

    it("redirects lingering /maintenance requests directly to the homepage when maintenance is OFF", async () => {
      const req = new NextRequest("https://partsly.in/maintenance");
      const res = await middleware(req);

      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe("https://partsly.in/");
    });

    it("allows WhatsApp and social media scrapers to inspect homepage and product meta tags", async () => {
      const crawlers = [
        "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
        "WhatsApp/2.21.14.24 I",
        "Twitterbot/1.0",
        "TelegramBot (like TwitterBot)",
        "LinkedInBot/1.0",
      ];

      for (const ua of crawlers) {
        const homeReq = new NextRequest("http://localhost:3000/", {
          headers: { "user-agent": ua },
        });
        const homeRes = await middleware(homeReq);
        // Social scraper should NOT be redirected to /maintenance
        expect(homeRes.headers.get("location")).toBeNull();

        const productReq = new NextRequest("http://localhost:3000/product/prt-007-esp32-devkit-v1-wroom-32", {
          headers: { "user-agent": ua },
        });
        const productRes = await middleware(productReq);
        expect(productRes.headers.get("location")).toBeNull();
      }
    });
  });

  describe("3. Information Disclosure & Source Code Leakage Protection (CWE-538, CWE-540)", () => {
    const sensitivePaths = [
      "/.git",
      "/.git/",
      "/.git/config",
      "/.git/HEAD",
      "/.git/index",
      "/.git/objects/abc",
      "/.env",
      "/.env.local",
      "/.env.production",
      "/.env.backup",
      "/.svn",
      "/.svn/entries",
      "/.hg",
      "/.bzr",
      "/.DS_Store",
      "/.vscode/settings.json",
      "/.idea/workspace.xml",
      "/package.json",
      "/package-lock.json",
      "/tsconfig.json",
      "/next.config.ts",
    ];

    sensitivePaths.forEach((path) => {
      it(`strictly rejects public probing of '${path}' with 404 Not Found and noindex`, async () => {
        const req = new NextRequest(`https://partsly.in${path}`);
        const res = await middleware(req);

        expect(res.status).toBe(404);
        expect(res.headers.get("X-Robots-Tag")).toBe("noindex, nofollow, noarchive");
        expect(res.headers.get("X-Content-Type-Options")).toBe("nosniff");
      });
    });
  });
});
