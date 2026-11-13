import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./[id]/invoice/route";
import * as auth from "@/lib/auth";
import * as neon from "@/lib/neon";

describe("GET /api/orders/[id]/invoice", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("returns 401 if unauthenticated", async () => {
    vi.spyOn(auth, "requireAuth").mockResolvedValue({
      session: null as any,
      errorResponse: new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 }) as any,
    });

    const req = new Request("http://localhost/api/orders/ORD-98241/invoice");
    const res = await GET(req, { params: Promise.resolve({ id: "ORD-98241" }) });

    expect(res.status).toBe(401);
  });

  it("returns 404 if order does not exist", async () => {
    vi.spyOn(auth, "requireAuth").mockResolvedValue({
      session: { user: { id: "USR-0001", email: "admin@partsly.in" }, isAdmin: true } as any,
      errorResponse: null,
    });
    vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue(null);

    const req = new Request("http://localhost/api/orders/ORD-NONEXISTENT/invoice");
    const res = await GET(req, { params: Promise.resolve({ id: "ORD-NONEXISTENT" }) });

    expect(res.status).toBe(404);
  });

  it("blocks IDOR attempt if non-admin tries to view another user's invoice", async () => {
    vi.spyOn(auth, "requireAuth").mockResolvedValue({
      session: { user: { id: "USR-ATTACKER", email: "hacker@test.com" }, isAdmin: false } as any,
      errorResponse: null,
    });
    vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue({
      id: "ORD-98241",
      customerName: "Real Customer",
      email: "realcustomer@partsly.in",
      address: "Hyderabad",
      items: [],
      subtotal: 1000,
      gstAmount: 180,
      shippingFee: 0,
      grandTotal: 1180,
      utrNumber: "123456789012",
      status: "DISPATCHED",
      createdAt: new Date().toISOString(),
    });

    const req = new Request("http://localhost/api/orders/ORD-98241/invoice");
    const res = await GET(req, { params: Promise.resolve({ id: "ORD-98241" }) });

    expect(res.status).toBe(403);
    const data = await res.json();
    expect(data.message).toContain("Unauthorized");
  });

  it("returns structured JSON invoice for order owner", async () => {
    vi.spyOn(auth, "requireAuth").mockResolvedValue({
      session: { user: { id: "USR-0002", email: "engineer@partsly.com" }, isAdmin: false } as any,
      errorResponse: null,
    });
    vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue({
      id: "ORD-98241",
      customerName: "Karthik Engineer",
      email: "engineer@partsly.com",
      address: "HITEC City, Hyderabad",
      items: [{ id: "esp32", name: "ESP32", price: 399, quantity: 2 }],
      subtotal: 798,
      gstAmount: 143.64,
      shippingFee: 0,
      grandTotal: 941.64,
      utrNumber: "384792019482",
      status: "DISPATCHED",
      createdAt: new Date().toISOString(),
    });

    const req = new Request("http://localhost/api/orders/ORD-98241/invoice?format=json");
    const res = await GET(req, { params: Promise.resolve({ id: "ORD-98241" }) });

    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.invoice.invoiceNo).toBe("INV-2026-98241");
    expect(data.invoice.company.stateCode).toBe("36");
    expect(data.invoice.company.location).toContain("Hyderabad");
  });

  it("returns printable HTML invoice when format=html is requested", async () => {
    vi.spyOn(auth, "requireAuth").mockResolvedValue({
      session: { user: { id: "USR-0002", email: "engineer@partsly.com" }, isAdmin: false } as any,
      errorResponse: null,
    });
    vi.spyOn(neon, "getOrderByIdFromDB").mockResolvedValue({
      id: "ORD-98241",
      customerName: "Karthik Engineer",
      email: "engineer@partsly.com",
      address: "HITEC City, Hyderabad",
      items: [{ id: "esp32", name: "ESP32 Dev Board", price: 399, quantity: 1 }],
      subtotal: 338,
      gstAmount: 61,
      shippingFee: 0,
      grandTotal: 399,
      utrNumber: "384792019482",
      status: "DISPATCHED",
      createdAt: new Date().toISOString(),
    });

    const req = new Request("http://localhost/api/orders/ORD-98241/invoice?format=html");
    const res = await GET(req, { params: Promise.resolve({ id: "ORD-98241" }) });

    expect(res.status).toBe(200);
    const contentType = res.headers.get("content-type");
    expect(contentType).toContain("text/html");
    const htmlText = await res.text();
    expect(htmlText).toContain("INV-2026-98241");
    expect(htmlText).toContain("PARTSLY TECHNOLOGIES");
    expect(htmlText).toContain("Contracting Seller:</strong> Partsly Technologies");
    expect(htmlText).toContain("Telangana");
  });
});
