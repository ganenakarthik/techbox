import { describe, it, expect, beforeEach, vi } from "vitest";
import { POST, GET } from "./route";
import { NextRequest, NextResponse } from "next/server";
import * as auth from "@/lib/auth";
import { clearRateLimitStore } from "@/lib/rateLimit";

describe("Support Ticket Security & Integrity API (/api/contact)", () => {
  beforeEach(() => {
    clearRateLimitStore();
    vi.restoreAllMocks();
  });

  it("strictly rejects unauthenticated public GET requests with 401 to prevent customer PII exposure", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact?email=victim@partsly.in", {
      method: "GET",
    });

    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(401);
    expect(data.success).toBe(false);
    expect(data.message).toContain("Administrator authentication required");
  });

  it("rejects non-admin customer sessions with 403 Forbidden on GET", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue({
      session: {
        user: {
          id: "usr-normal-customer",
          name: "Test Customer",
          email: "customer@example.com",
          role: "customer",
          passwordHash: "hash",
          createdAt: new Date().toISOString(),
        },
        isAdmin: false,
      },
      errorResponse: NextResponse.json(
        { success: false, message: "403 Forbidden: Administrator permissions required." },
        { status: 403 }
      ),
    });

    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "GET",
    });

    const res = await GET(req);
    const data = await res.json();

    expect(res.status).toBe(403);
    expect(data.success).toBe(false);
    expect(data.message).toContain("Administrator permissions required");
  });

  it("rejects invalid email formats on POST", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        email: "notanemail",
        category: "Technical Query",
        message: "Need help with ESP32 pinout.",
      }),
    });

    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("valid email address");
  });

  it("rejects messages shorter than 10 characters", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        email: "maker@partsly.in",
        category: "Technical Query",
        message: "Short",
      }),
    });

    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("at least 10 characters");
  });

  it("rejects malformed order ID formats to prevent SQL/path traversal", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        orderId: "ORD-INVALID-ID!@#$%^&*()",
        email: "maker@partsly.in",
        category: "Order Tracking",
        message: "Need status on my order package shipment.",
      }),
    });

    const res = await POST(req);
    const data = await res.json();
    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.error).toContain("Invalid Order ID format");
  });

  it("traps spam bots silently via honeypot field without creating database records", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        email: "spambot@automated.net",
        category: "General Inquiry",
        message: "Buy cheap backlinks at our scam site now!",
        website: "https://scam-spammer.com", // Honeypot field filled by bot
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.ticket.ticketCode).toBe("TKT-2026-000000");
  });

  it("successfully creates a ticket, sanitizes HTML script tags, and allows admin to retrieve it", async () => {
    const createReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        orderId: "ORD-2026-11001",
        email: "lead_engineer@partsly.in",
        category: "Component Technical Query",
        message: "Need pinout clarification for <script>alert('xss')</script> BME280 sensor breakout.",
      }),
    });

    const res = await POST(createReq);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.ticket.ticketCode).toMatch(/^TKT-2026-\d{6}$/);
    expect(data.ticket.orderId).toBe("ORD-2026-11001");

    // Authenticate as Admin to verify retrieval
    vi.spyOn(auth, "requireAdmin").mockResolvedValue({
      session: {
        user: {
          id: "usr-admin-master",
          name: "Security Admin",
          email: "admin@partsly.in",
          role: "admin",
          passwordHash: "hash",
          createdAt: new Date().toISOString(),
        },
        isAdmin: true,
      },
      errorResponse: null,
    });

    const getReq = new NextRequest(
      "http://localhost:3000/api/contact?email=lead_engineer@partsly.in",
      { method: "GET" }
    );
    const getRes = await GET(getReq);
    const getData = await getRes.json();

    expect(getRes.status).toBe(200);
    expect(getData.success).toBe(true);
    expect(Array.isArray(getData.tickets)).toBe(true);
    const found = getData.tickets.find((t: any) => t.ticketCode === data.ticket.ticketCode);
    expect(found).toBeDefined();
    // Verify script tags were sanitized
    expect(found.message).not.toContain("<script>");
  });

  it("enforces rate limiting on repeated ticket submissions", async () => {
    const payload = {
      email: "flooder@test.com",
      category: "General Inquiry",
      message: "Testing rate limiting threshold on contact desk.",
    };

    // Submit 5 tickets (within limit)
    for (let i = 0; i < 5; i++) {
      const req = new NextRequest("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.195" },
        body: JSON.stringify(payload),
      });
      const res = await POST(req);
      expect([200, 201]).toContain(res.status);
    }

    // 6th ticket must be blocked with 429 Too Many Requests
    const blockedReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.195" },
      body: JSON.stringify(payload),
    });
    const blockedRes = await POST(blockedReq);
    expect(blockedRes.status).toBe(429);
    const data = await blockedRes.json();
    expect(data.message || data.error).toContain("Too many");
  });
});
