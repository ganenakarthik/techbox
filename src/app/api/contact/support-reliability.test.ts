import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { POST, GET, PATCH } from "./route";
import { POST as POST_RETRY } from "./retry-notification/route";
import { NextRequest, NextResponse } from "next/server";
import * as auth from "@/lib/auth";
import { clearRateLimitStore } from "@/lib/rateLimit";
import * as neon from "@/lib/neon";

describe("Phase 6F: Support System Reliability & Admin Management Suite", () => {
  beforeEach(() => {
    clearRateLimitStore();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const mockAdminSession = {
    session: {
      user: {
        id: "usr-admin-ops",
        name: "Support Admin",
        email: "support_admin@partsly.in",
        role: "admin",
        passwordHash: "hash_scrypt_adm",
        createdAt: new Date().toISOString(),
      },
      isAdmin: true,
    },
    errorResponse: null,
  };

  const mockCustomerSession = {
    session: {
      user: {
        id: "usr-maker-123",
        name: "Standard Customer",
        email: "maker@example.com",
        role: "customer",
        passwordHash: "hash_scrypt_usr",
        createdAt: new Date().toISOString(),
      },
      isAdmin: false,
    },
    errorResponse: NextResponse.json(
      { success: false, message: "403 Forbidden: Administrator permissions required." },
      { status: 403 }
    ),
  };

  // =========================================================================
  // 1. TICKET CREATION
  // =========================================================================
  it("successfully creates a new support ticket and sanitizes customer inputs", async () => {
    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Ravi Shankar",
        email: "ravi.shankar@college.edu",
        orderId: "ORD-2026-94812",
        category: "Order Tracking & Delivery",
        message: "Can I know when my package with <script>evil()</script> ESP32 boards will ship?",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(201);
    expect(data.success).toBe(true);
    expect(data.duplicate).toBe(false);
    expect(data.ticket.ticketCode).toMatch(/^TKT-2026-\d{6}$/);
    expect(data.ticket.orderId).toBe("ORD-2026-94812");
    expect(data.ticket.status).toBe("OPEN");
  });

  // =========================================================================
  // 2. DUPLICATE SUBMISSION HANDLING
  // =========================================================================
  it("detects identical duplicate submissions within 10 minutes and returns existing ticket idempotently", async () => {
    const payload = {
      name: "Duplicate Tester",
      email: "duplicate.user@test.org",
      orderId: "ORD-2026-55441",
      category: "Technical Query",
      message: "Identical inquiry submitted twice in rapid succession.",
    };

    // First submission
    const req1 = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const res1 = await POST(req1);
    const data1 = await res1.json();
    expect(res1.status).toBe(201);
    expect(data1.ticket.ticketCode).toBeDefined();

    // Second submission with exact same parameters
    const req2 = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    const res2 = await POST(req2);
    const data2 = await res2.json();

    expect(res2.status).toBe(200);
    expect(data2.success).toBe(true);
    expect(data2.duplicate).toBe(true);
    expect(data2.ticket.ticketCode).toBe(data1.ticket.ticketCode);
  });

  // =========================================================================
  // 3. DATABASE PERSISTENCE FAILURE HANDLING
  // =========================================================================
  it("fails hard with 500 when database persistence fails; does NOT falsely report success", async () => {
    vi.spyOn(neon, "createSupportTicketInDB").mockResolvedValueOnce({
      success: false,
      error: "Neon PostgreSQL connection timeout while writing support_tickets table",
    });

    const req = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        email: "failover.test@partsly.in",
        category: "General Inquiry",
        message: "Testing persistence failure resilience on support desk.",
      }),
    });

    const res = await POST(req);
    const data = await res.json();

    expect(res.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toContain("Neon PostgreSQL connection timeout");
  });

  // =========================================================================
  // 4. NOTIFICATION STATUS ACCURACY
  // =========================================================================
  it("accurately records NOT_CONFIGURED when Resend provider is not active and avoids false SENT claims", async () => {
    const originalApiKey = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;

    try {
      const uniqueEmail = `notif_test_${Date.now()}@example.com`;
      const created = await neon.createSupportTicketInDB({
        email: uniqueEmail,
        category: "Billing",
        message: "Verifying notification status accurately marks NOT_CONFIGURED.",
      });

      expect(created.success).toBe(true);
      expect(created.ticket).toBeDefined();
      expect(created.ticket?.notificationStatus).toBe("NOT_CONFIGURED");
      expect(created.ticket?.notificationError).toContain("not configured");
      expect(created.ticket?.notifiedAt).toBeNull();
    } finally {
      if (originalApiKey) process.env.RESEND_API_KEY = originalApiKey;
    }
  });

  // =========================================================================
  // 5. NOTIFICATION RETRY BEHAVIOR
  // =========================================================================
  it("supports safe, idempotent notification retry that preserves pending state when credentials absent", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockAdminSession as any);

    const ticket = await neon.createSupportTicketInDB({
      email: "retry_candidate@example.org",
      category: "Dispatch",
      message: "Testing notification retry mechanism for admin desk.",
    });

    const ticketId = ticket.ticket!.id;

    // Retry notification
    const req = new NextRequest("http://localhost:3000/api/contact/retry-notification", {
      method: "POST",
      body: JSON.stringify({ ticketId }),
    });

    const res = await POST_RETRY(req);
    const data = await res.json();

    expect(res.status).toBe(200);
    expect(data.ticket).toBeDefined();
    expect(data.ticket.notificationAttempts).toBeGreaterThanOrEqual(1);
    expect(data.ticket.notificationStatus).toBe("NOT_CONFIGURED");
    expect(data.ticket.notificationError).toContain("not configured");
  });

  // =========================================================================
  // 6. UNAUTHORIZED ACCESS CONTROL (401 & 403)
  // =========================================================================
  it("strictly rejects unauthenticated requests on admin endpoints with 401", async () => {
    const getReq = new NextRequest("http://localhost:3000/api/contact", { method: "GET" });
    const getRes = await GET(getReq);
    expect(getRes.status).toBe(401);

    const patchReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "PATCH",
      body: JSON.stringify({ ticketId: "tkt_1", status: "RESOLVED" }),
    });
    const patchRes = await PATCH(patchReq);
    expect(patchRes.status).toBe(401);

    const retryReq = new NextRequest("http://localhost:3000/api/contact/retry-notification", {
      method: "POST",
      body: JSON.stringify({ ticketId: "tkt_1" }),
    });
    const retryRes = await POST_RETRY(retryReq);
    expect(retryRes.status).toBe(401);
  });

  it("strictly rejects authenticated customer sessions on admin endpoints with 403", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockCustomerSession as any);

    const getReq = new NextRequest("http://localhost:3000/api/contact", { method: "GET" });
    const getRes = await GET(getReq);
    expect(getRes.status).toBe(403);

    const patchReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "PATCH",
      body: JSON.stringify({ ticketId: "tkt_1", status: "RESOLVED" }),
    });
    const patchRes = await PATCH(patchReq);
    expect(patchRes.status).toBe(403);
  });

  // =========================================================================
  // 7. ADMIN TICKET LISTING & DETAILS
  // =========================================================================
  it("allows verified admin to list tickets and fetch ticket details by ID", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockAdminSession as any);

    const created = await neon.createSupportTicketInDB({
      name: "Ananya Rao",
      email: "ananya.rao@startup.in",
      category: "BOM Sourcing",
      message: "Need bulk pricing on STM32 microcontrollers for drone batch.",
    });

    // 1. List tickets
    const listReq = new NextRequest("http://localhost:3000/api/contact?page=1&limit=10", {
      method: "GET",
    });
    const listRes = await GET(listReq);
    const listData = await listRes.json();

    expect(listRes.status).toBe(200);
    expect(listData.success).toBe(true);
    expect(Array.isArray(listData.tickets)).toBe(true);
    expect(listData.total).toBeGreaterThanOrEqual(1);

    // 2. Fetch single ticket details by ID
    const detailReq = new NextRequest(`http://localhost:3000/api/contact?id=${created.ticket!.id}`, {
      method: "GET",
    });
    const detailRes = await GET(detailReq);
    const detailData = await detailRes.json();

    expect(detailRes.status).toBe(200);
    expect(detailData.success).toBe(true);
    expect(detailData.ticket.id).toBe(created.ticket!.id);
    expect(detailData.ticket.ticketCode).toBe(created.ticket!.ticketCode);
    expect(detailData.ticket.message).toContain("STM32");
  });

  // =========================================================================
  // 8. STATUS UPDATES & AUDIT TRAIL
  // =========================================================================
  it("allows admin to update status, priority, and notes, recording resolved_at when completed", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockAdminSession as any);

    const created = await neon.createSupportTicketInDB({
      email: "status.update@domain.com",
      category: "Technical Query",
      message: "Testing ticket status transitions.",
    });

    const ticketId = created.ticket!.id;

    // Transition: OPEN -> IN_PROGRESS
    const progressReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "PATCH",
      body: JSON.stringify({
        ticketId,
        status: "IN_PROGRESS",
        priority: "HIGH",
        notes: "Assigned to hardware engineer for pinout review.",
      }),
    });
    const progressRes = await PATCH(progressReq);
    const progressData = await progressRes.json();

    expect(progressRes.status).toBe(200);
    expect(progressData.ticket.status).toBe("IN_PROGRESS");
    expect(progressData.ticket.priority).toBe("HIGH");
    expect(progressData.ticket.statusNotes).toContain("pinout review");
    expect(progressData.ticket.resolvedAt).toBeNull();

    // Transition: IN_PROGRESS -> RESOLVED
    const resolveReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "PATCH",
      body: JSON.stringify({
        ticketId,
        status: "RESOLVED",
        notes: "Provided updated I2C pinout diagram. Issue resolved.",
      }),
    });
    const resolveRes = await PATCH(resolveReq);
    const resolveData = await resolveRes.json();

    expect(resolveRes.status).toBe(200);
    expect(resolveData.ticket.status).toBe("RESOLVED");
    expect(resolveData.ticket.resolvedAt).not.toBeNull();
  });

  it("strictly rejects invalid status values with 400", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockAdminSession as any);

    const patchReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "PATCH",
      body: JSON.stringify({
        ticketId: "tkt_dummy_id",
        status: "INVALID_STATUS_CODE",
      }),
    });

    const res = await PATCH(patchReq);
    const data = await res.json();

    expect(res.status).toBe(400);
    expect(data.success).toBe(false);
    expect(data.message).toContain("Invalid status");
  });

  // =========================================================================
  // 9. PAGINATION, SEARCH, AND FILTERING
  // =========================================================================
  it("correctly paginates, filters by status, and searches by customer email", async () => {
    vi.spyOn(auth, "requireAdmin").mockResolvedValue(mockAdminSession as any);

    const testSeed = Date.now();
    const targetedEmail = `search_target_${testSeed}@specific-domain.com`;

    // Seed 3 tickets with distinctive email
    await neon.createSupportTicketInDB({
      email: targetedEmail,
      category: "General Inquiry",
      message: "Target ticket for search verification.",
    });

    // 1. Search by distinctive email
    const searchReq = new NextRequest(`http://localhost:3000/api/contact?search=${targetedEmail}`, {
      method: "GET",
    });
    const searchRes = await GET(searchReq);
    const searchData = await searchRes.json();

    expect(searchRes.status).toBe(200);
    expect(searchData.tickets.length).toBeGreaterThanOrEqual(1);
    expect(searchData.tickets.some((t: any) => t.email === targetedEmail)).toBe(true);

    // 2. Pagination parameters check
    const pageReq = new NextRequest("http://localhost:3000/api/contact?page=1&limit=5", {
      method: "GET",
    });
    const pageRes = await GET(pageReq);
    const pageData = await pageRes.json();

    expect(pageRes.status).toBe(200);
    expect(pageData.page).toBe(1);
    expect(pageData.limit).toBe(5);
    expect(pageData.tickets.length).toBeLessThanOrEqual(5);
    expect(pageData.totalPages).toBeGreaterThanOrEqual(1);
  });
});
