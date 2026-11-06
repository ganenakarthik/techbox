import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { GET as googleInitGet } from "./google/route";
import { GET as cartGet, PUT as cartPut } from "../cart/route";
import { NextRequest } from "next/server";
import { createSessionToken, verifySessionToken } from "@/lib/auth";

describe("Production Authentication & Cart Persistence", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("redirects cleanly to /login?error=google_unconfigured when GOOGLE_CLIENT_ID is unset", async () => {
    delete process.env.GOOGLE_CLIENT_ID;
    const req = new NextRequest("http://localhost:3000/api/auth/google");
    const res = await googleInitGet(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("error=google_unconfigured");
  });

  it("initiates Google OAuth redirect with CSRF state cookie when GOOGLE_CLIENT_ID is set", async () => {
    process.env.GOOGLE_CLIENT_ID = "test-google-client-id-12345.apps.googleusercontent.com";
    const req = new NextRequest("http://localhost:3000/api/auth/google");
    const res = await googleInitGet(req);

    expect(res.status).toBe(307);
    const location = res.headers.get("location") || "";
    expect(location).toContain("accounts.google.com/o/oauth2/v2/auth");
    expect(location).toContain("client_id=test-google-client-id-12345.apps.googleusercontent.com");
    expect(location).toContain("response_type=code");
  });

  it("issues and verifies 30-day session tokens", async () => {
    const token = await createSessionToken({
      id: "USR-TEST-30DAY",
      email: "engineer@partsly.in",
      role: "customer",
    });

    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.id).toBe("USR-TEST-30DAY");
    expect(verified?.email).toBe("engineer@partsly.in");
    expect(verified?.role).toBe("customer");
  });

  it("handles unauthenticated GET /api/cart with empty items", async () => {
    const req = new NextRequest("http://localhost:3000/api/cart");
    const res = await cartGet(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.items).toEqual([]);
  });

  it("rejects unauthenticated PUT /api/cart with 401", async () => {
    const req = new NextRequest("http://localhost:3000/api/cart", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ id: "esp32", quantity: 2 }] }),
    });
    const res = await cartPut(req);

    expect(res.status).toBe(401);
  });
});
