import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { POST as loginPost } from "./login/route";
import { POST as signupPost } from "./signup/route";
import { GET as meGet } from "./me/route";
import { GET as googleGet } from "./google/route";
import { GET as googleCallbackGet } from "./google/callback/route";
import { requireAuth, requireAdmin } from "@/lib/auth";
import { resetRateLimit, clearRateLimitStore, resetRedisClientForTesting } from "@/lib/rateLimit";
import { NextRequest } from "next/server";

describe("Phase 4.1A: Authentication Security Containment", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("1. Arbitrary six-digit values cannot authenticate a user", async () => {
    // Reset rate limits to ensure clean test
    resetRateLimit("login:127.0.0.1");
    resetRateLimit("login_account:engineer@partsly.in");

    // Attempt login with arbitrary 6-digit OTP codes as password
    const sixDigitCodes = ["123456", "000000", "999999", "654321"];
    for (const code of sixDigitCodes) {
      const req = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: "engineer@partsly.in",
          password: code,
        }),
      });

      const res = await loginPost(req);
      const data = await res.json();

      expect(res.status).toBe(401);
      expect(data.success).toBe(false);
      // Ensure no session cookie was created
      expect(res.headers.get("set-cookie") || "").not.toContain("partsly_session=");
    }
  });

  it("2. The old hardcoded passwords are not accepted as OTP fallbacks for legitimate accounts", async () => {
    const testEmail = `legit_maker_${Date.now()}@partsly.in`;
    const strongPassword = "StrongUserPassword@2026!";

    // Create legitimate user account
    const signupReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Legitimate Maker",
        identifier: testEmail,
        password: strongPassword,
      }),
    });
    const signupRes = await signupPost(signupReq);
    expect(signupRes.status).toBe(200);

    // Attempt login using the legacy hardcoded passwords
    const legacyHardcodedPasswords = ["Partsly@2026", "otp-verified-login"];
    for (const legacyPass of legacyHardcodedPasswords) {
      const loginReq = new NextRequest("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          identifier: testEmail,
          password: legacyPass,
        }),
      });

      const loginRes = await loginPost(loginReq);
      const loginData = await loginRes.json();

      expect(loginRes.status).toBe(401);
      expect(loginData.success).toBe(false);
      expect(loginData.message).toContain("Incorrect password");
      expect(loginRes.headers.get("set-cookie") || "").not.toContain("partsly_session=");
    }
  });

  it("3. Unverified phone numbers cannot create accounts without a full password (minimum 8 chars)", async () => {
    const randomPhone = `98${Math.floor(10000000 + Math.random() * 90000000)}`;

    // Attempt signup with short password
    const shortPassReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Maker",
        identifier: randomPhone,
        password: "123",
      }),
    });

    const res1 = await signupPost(shortPassReq);
    const data1 = await res1.json();
    expect(res1.status).toBe(400);
    expect(data1.success).toBe(false);
    expect(data1.message).toContain("at least 8 characters");

    // Attempt signup with missing name
    const missingNameReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "",
        identifier: randomPhone,
        password: "ValidSecurePassword123!",
      }),
    });

    const res2 = await signupPost(missingNameReq);
    const data2 = await res2.json();
    expect(res2.status).toBe(400);
    expect(data2.success).toBe(false);
  });

  it("4. Invalid login attempts do not create sessions", async () => {
    const req = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: "nonexistent_maker_999@partsly.in",
        password: "AnyPassword123!",
      }),
    });

    const res = await loginPost(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(res.headers.get("set-cookie") || "").not.toContain("partsly_session=");
  });

  it("5. Legitimate email/password authentication works end-to-end", async () => {
    const testEmail = `verified_user_${Date.now()}@partsly.in`;
    const password = "AuthenticMakerSecret#2026";

    // 1. Sign up
    const signupReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Authentic Hardware Maker",
        identifier: testEmail,
        password,
      }),
    });

    const signupRes = await signupPost(signupReq);
    const signupData = await signupRes.json();
    expect(signupRes.status).toBe(200);
    expect(signupData.success).toBe(true);
    expect(signupData.user.email).toBe(testEmail);
    expect(signupData.user.role).toBe("customer");

    // 2. Sign in with the valid credentials
    const loginReq = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: testEmail,
        password,
      }),
    });

    const loginRes = await loginPost(loginReq);
    const loginData = await loginRes.json();
    expect(loginRes.status).toBe(200);
    expect(loginData.success).toBe(true);
    expect(loginData.user.email).toBe(testEmail);

    // Verify session token is present in cookie header
    const cookieHeader = loginRes.headers.get("set-cookie") || "";
    expect(cookieHeader).toContain("partsly_session=");

    // Extract token for authenticated me request
    const tokenMatch = cookieHeader.match(/partsly_session=([^;]+)/);
    expect(tokenMatch).not.toBeNull();
    const token = tokenMatch![1];

    // 3. Verify session via GET /api/auth/me
    const meReq = new NextRequest("http://localhost:3000/api/auth/me", {
      headers: {
        cookie: `partsly_session=${token}`,
      },
    });
    const meRes = await meGet(meReq);
    const meData = await meRes.json();
    expect(meRes.status).toBe(200);
    expect(meData.success).toBe(true);
    expect(meData.user.email).toBe(testEmail);
    expect(meData.user.role).toBe("customer");
  });

  it("6. Google OAuth authentication remains functional", async () => {
    // Unconfigured state redirects cleanly
    delete process.env.GOOGLE_CLIENT_ID;
    const req1 = new NextRequest("http://localhost:3000/api/auth/google");
    const res1 = await googleGet(req1);
    expect(res1.status).toBe(307);
    expect(res1.headers.get("location")).toContain("error=google_unconfigured");

    // Configured state redirects to accounts.google.com with CSRF state
    process.env.GOOGLE_CLIENT_ID = "google-client-test-id.apps.googleusercontent.com";
    const req2 = new NextRequest("http://localhost:3000/api/auth/google");
    const res2 = await googleGet(req2);
    expect(res2.status).toBe(307);
    const location = res2.headers.get("location") || "";
    expect(location).toContain("accounts.google.com/o/oauth2/v2/auth");
    expect(location).toContain("client_id=google-client-test-id.apps.googleusercontent.com");
    expect(res2.headers.get("set-cookie") || "").toContain("partsly_google_state=");
  });

  it("7. Role and ownership authorization checks remain intact", async () => {
    const testEmail = `customer_auth_check_${Date.now()}@partsly.in`;
    const password = "ValidPassword2026!";

    // Create standard customer
    const signupReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Security Check Customer",
        identifier: testEmail,
        password,
      }),
    });
    const signupRes = await signupPost(signupReq);
    const cookieHeader = signupRes.headers.get("set-cookie") || "";
    const tokenMatch = cookieHeader.match(/partsly_session=([^;]+)/);
    const token = tokenMatch![1];

    const customerReq = new NextRequest("http://localhost:3000/api/test", {
      headers: { cookie: `partsly_session=${token}` },
    });

    // Customer calling requireAuth -> passes
    const authCheck = await requireAuth(customerReq);
    expect(authCheck.errorResponse).toBeNull();
    expect(authCheck.session?.user.email).toBe(testEmail);

    // Customer calling requireAdmin -> strictly blocked with 403 Forbidden
    const adminCheck = await requireAdmin(customerReq);
    expect(adminCheck.errorResponse).not.toBeNull();
    expect(adminCheck.errorResponse?.status).toBe(403);

    // Unauthenticated request calling requireAuth -> strictly blocked with 401
    const anonReq = new NextRequest("http://localhost:3000/api/test");
    const anonCheck = await requireAuth(anonReq);
    expect(anonCheck.errorResponse).not.toBeNull();
    expect(anonCheck.errorResponse?.status).toBe(401);
  });

  it("8. Production signup and login work when Upstash Redis is unconfigured (local fallback)", async () => {
    (process.env as any).NODE_ENV = "production";
    process.env.SESSION_SECRET = "PARTSLY_PROD_TEST_SESSION_SECRET_32_CHARS_LONG";
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    delete process.env.KV_REST_API_URL;
    delete process.env.KV_REST_API_TOKEN;
    resetRedisClientForTesting(null);
    clearRateLimitStore();

    const testEmail = `prod_fallback_${Date.now()}@partsly.in`;
    const password = "ProdFallbackPassword@2026";

    const signupReq = new NextRequest("https://partsly.in/api/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-real-ip": "203.0.113.10",
      },
      body: JSON.stringify({
        name: "Prod Fallback Maker",
        identifier: testEmail,
        password,
      }),
    });
    const signupRes = await signupPost(signupReq);
    const signupData = await signupRes.json();
    expect(signupRes.status).toBe(200);
    expect(signupData.success).toBe(true);

    const loginReq = new NextRequest("https://partsly.in/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-real-ip": "203.0.113.10",
      },
      body: JSON.stringify({
        identifier: testEmail,
        password,
      }),
    });
    const loginRes = await loginPost(loginReq);
    const loginData = await loginRes.json();
    expect(loginRes.status).toBe(200);
    expect(loginData.success).toBe(true);
  });

  it("9. Phone signup with +91 prefix allows login with 10-digit mobile number", async () => {
    clearRateLimitStore();
    const tenDigit = `97${Math.floor(10000000 + Math.random() * 90000000)}`;
    const password = "PhoneLoginSecret@2026";

    const signupReq = new NextRequest("http://localhost:3000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Phone Maker",
        identifier: `+91 ${tenDigit}`,
        password,
      }),
    });
    const signupRes = await signupPost(signupReq);
    const signupData = await signupRes.json();
    expect(signupRes.status).toBe(200);
    expect(signupData.user.phone).toBe(tenDigit);

    const loginReq = new NextRequest("http://localhost:3000/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        identifier: tenDigit,
        password,
      }),
    });
    const loginRes = await loginPost(loginReq);
    const loginData = await loginRes.json();
    expect(loginRes.status).toBe(200);
    expect(loginData.success).toBe(true);
    expect(loginData.user.phone).toBe(tenDigit);
  });

  it("10. Google OAuth full flow succeeds in production even with trailing-slash APP_URL or short SESSION_SECRET", async () => {
    const origFetch = global.fetch;
    try {
      (process.env as any).NODE_ENV = "production";
      delete (process.env as Record<string, string | undefined>).SESSION_SECRET;
      process.env.GOOGLE_CLIENT_ID = "test-google-client-id.apps.googleusercontent.com";
      process.env.GOOGLE_CLIENT_SECRET = "GOCSPX-test-google-client-secret-2026";
      process.env.NEXT_PUBLIC_APP_URL = "https://partsly.in/";

      const initReq = new NextRequest("https://partsly.in/api/auth/google", {
        headers: { host: "partsly.in" },
      });
      const initRes = await googleGet(initReq);
      expect(initRes.status).toBe(307);

      const authLocation = new URL(initRes.headers.get("location")!);
      expect(authLocation.searchParams.get("redirect_uri")).toBe("https://partsly.in/api/auth/google/callback");
      const state = authLocation.searchParams.get("state")!;
      expect(state).toBeTruthy();

      const oauthEmail = `google_maker_${Date.now()}@gmail.com`;
      global.fetch = vi.fn().mockImplementation(async (url: string) => {
        if (String(url).includes("oauth2.googleapis.com/token")) {
          return new Response(JSON.stringify({ access_token: "mock-access-token" }), { status: 200 });
        }
        if (String(url).includes("googleapis.com/oauth2/v3/userinfo")) {
          return new Response(JSON.stringify({ email: oauthEmail, name: "Google Maker" }), { status: 200 });
        }
        return new Response("Not Found", { status: 404 });
      }) as any;

      const cbReq = new NextRequest(
        `https://partsly.in/api/auth/google/callback?code=mock-auth-code&state=${encodeURIComponent(state)}`,
        { headers: { host: "partsly.in" } }
      );
      const cbRes = await googleCallbackGet(cbReq);
      expect(cbRes.status).toBe(307);
      expect(cbRes.headers.get("location")).toBe("https://partsly.in/");

      const cookieHeader = cbRes.headers.get("set-cookie") || "";
      const tokenMatch = cookieHeader.match(/partsly_session=([^;]+)/);
      expect(tokenMatch).not.toBeNull();

      const meReq = new NextRequest("https://partsly.in/api/auth/me", {
        headers: { cookie: `partsly_session=${tokenMatch![1]}` },
      });
      const meRes = await meGet(meReq);
      const meData = await meRes.json();
      expect(meRes.status).toBe(200);
      expect(meData.success).toBe(true);
      expect(meData.user.email).toBe(oauthEmail);
    } finally {
      global.fetch = origFetch;
    }
  });
});
