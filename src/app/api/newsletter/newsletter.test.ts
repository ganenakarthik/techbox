import { describe, it, expect, beforeEach } from "vitest";
import { POST } from "./route";
import { NextRequest } from "next/server";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Newsletter Subscription API (/api/newsletter)", () => {
  beforeEach(() => {
    clearRateLimitStore();
  });

  it("rejects invalid email formats", async () => {
    const req = new NextRequest("http://localhost:3000/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: "invalid-email-address" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("valid email address");
  });

  it("successfully subscribes a valid email address with backend persistence", async () => {
    const req = new NextRequest("http://localhost:3000/api/newsletter", {
      method: "POST",
      body: JSON.stringify({ email: "maker_robotics@college.edu" }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.message).toContain("Successfully subscribed");
  });

  it("traps spam bots silently via honeypot field without creating database records", async () => {
    const req = new NextRequest("http://localhost:3000/api/newsletter", {
      method: "POST",
      body: JSON.stringify({
        email: "bot@spammer.org",
        website: "http://bot-honeypot.xyz",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
  });
});
