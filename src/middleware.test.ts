import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "./middleware";

describe("Middleware - Complete Public Storefront & Maintenance Deactivation", () => {
  const originalEnv = process.env.NODE_ENV;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    (process.env as any).NODE_ENV = originalEnv;
  });

  describe("1. Open Storefront Access (All visitors access live store directly)", () => {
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
      "/privacy",
      "/terms",
      "/shipping",
      "/returns",
      "/contact",
      "/about",
    ];

    storeRoutes.forEach((route) => {
      it(`ALLOWS direct public access to '${route}' without maintenance redirects`, async () => {
        const req = new NextRequest(`https://partsly.in${route}`);
        const res = await middleware(req);

        // No redirection to /maintenance
        const location = res.headers.get("location");
        expect(location).toBeNull();
        expect(res.headers.get("Content-Security-Policy")).toBeDefined();
      });
    });

    it("permanently redirects lingering /maintenance requests directly to the homepage with 301", async () => {
      const req = new NextRequest("https://partsly.in/maintenance");
      const res = await middleware(req);

      expect(res.status).toBe(301);
      expect(res.headers.get("location")).toBe("https://partsly.in/");
    });

    it("permanently redirects /maintenance/subpath directly to the homepage with 301", async () => {
      const req = new NextRequest("https://partsly.in/maintenance/details");
      const res = await middleware(req);

      expect(res.status).toBe(301);
      expect(res.headers.get("location")).toBe("https://partsly.in/");
    });

    it("cleans legacy passkey or lock query parameters and redirects to clean URL with 301", async () => {
      const req = new NextRequest("https://partsly.in/catalog?secret=partsly2026");
      const res = await middleware(req);

      expect(res.status).toBe(301);
      expect(res.headers.get("location")).toBe("https://partsly.in/catalog");
    });
  });

  describe("2. Technical System Assets & Webhook Passthrough", () => {
    it("allows technical assets and webhook endpoints to pass through normally", async () => {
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
