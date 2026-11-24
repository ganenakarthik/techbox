import { describe, it, expect } from "vitest";
import { POST, GET } from "./route";
import { NextRequest } from "next/server";

describe("Support Ticket API (/api/contact)", () => {
  it("rejects request when email is invalid", async () => {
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

  it("rejects request when message is less than 10 characters", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        email: "maker@test.com",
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

  it("successfully creates a support ticket and retrieves it", async () => {
    const createReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        orderId: "ORD-2026-99011",
        email: "embedded_lead@partsly.in",
        category: "Dead-On-Arrival (DOA) / 7-Day Replacement",
        message: "Received sensor module with damaged SMD package on arrival.",
      }),
    });

    const res = await POST(createReq);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.ticket.ticketCode).toMatch(/^TKT-2026-\d{6}$/);
    expect(data.ticket.orderId).toBe("ORD-2026-99011");

    // Test GET /api/contact?email=embedded_lead@partsly.in
    const getReq = new NextRequest(
      "http://localhost:3000/api/contact?email=embedded_lead@partsly.in",
      { method: "GET" }
    );
    const getRes = await GET(getReq);
    const getData = await getRes.json();

    expect(getRes.status).toBe(200);
    expect(getData.success).toBe(true);
    expect(Array.isArray(getData.tickets)).toBe(true);
    const found = getData.tickets.find((t: any) => t.ticketCode === data.ticket.ticketCode);
    expect(found).toBeDefined();
    expect(found.category).toBe("Dead-On-Arrival (DOA) / 7-Day Replacement");
  });
});
