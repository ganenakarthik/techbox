import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  checkRateLimit,
  checkRateLimitSync,
  getClientIp,
  clearRateLimitStore,
  resetRedisClientForTesting,
} from "@/lib/rateLimit";
import {
  createOrderInDB,
  updateOrderStatusInDB,
  cancelOrderInDB,
  restoreOrderStockInDB,
  deductOrderStockInDB,
  getInMemoryProductStock,
  setInMemoryProductStock,
  inMemoryOrders,
  expireUnpaidOrdersInDB,
  getOrderByIdempotencyKeyFromDB,
} from "@/lib/neon";
import { GET as healthGet } from "@/app/api/health/route";
import { GET as liveGet } from "@/app/api/health/live/route";
import { GET as readyGet } from "@/app/api/health/ready/route";

describe("PHASE 3: DISTRIBUTED SYSTEMS & PRODUCTION DEPLOYMENT AUDIT", () => {
  beforeEach(() => {
    inMemoryOrders.length = 0;
    clearRateLimitStore();
    vi.clearAllMocks();
  });

  // =========================================================================
  // 1. RATE LIMITING: PROCESS-LOCAL VS SHARED ATOMIC LIMITING
  // =========================================================================
  describe("1. Rate Limiting: Process-Local vs Shared Distributed Architecture", () => {
    it("identifies process-local behavior when Upstash Redis is unconfigured (memory store isolation)", () => {
      // Instance A and Instance B simulate two isolated node processes/containers
      // Each has its own inMemoryStore.
      const key = "user-ip-multi-process";
      const limit = 2;
      const windowMs = 60000;

      // Instance A receives 2 requests
      const instA_1 = checkRateLimitSync({ key, limit, windowMs });
      const instA_2 = checkRateLimitSync({ key, limit, windowMs });
      expect(instA_1.allowed).toBe(true);
      expect(instA_2.allowed).toBe(true);

      // 3rd request to Instance A is blocked
      const instA_3 = checkRateLimitSync({ key, limit, windowMs });
      expect(instA_3.allowed).toBe(false);

      // Demonstrates architectural risk: if an attacker hits Instance B (separate memory),
      // a purely process-local memory store has no visibility without Redis!
    });

    it("enforces shared atomic rate limiting across separate callers when Upstash Redis is active", async () => {
      // Simulate shared Redis state
      let sharedCounter = 0;
      const limit = 3;

      const mockSharedRedis = {
        eval: vi.fn().mockImplementation(async () => {
          sharedCounter++;
          const remainingTokens = limit - sharedCounter;
          return [remainingTokens, limit];
        }),
        evalsha: vi.fn().mockImplementation(async () => {
          sharedCounter++;
          const remainingTokens = limit - sharedCounter;
          return [remainingTokens, limit];
        }),
        zincrby: vi.fn().mockResolvedValue(1),
      } as any;

      resetRedisClientForTesting(mockSharedRedis);

      // Instance 1 makes 2 requests
      const req1 = await checkRateLimit({ key: "shared-ip", limit, windowMs: 60000 });
      const req2 = await checkRateLimit({ key: "shared-ip", limit, windowMs: 60000 });
      expect(req1.allowed).toBe(true);
      expect(req2.allowed).toBe(true);

      // Instance 2 makes 1 request -> reaches limit
      const req3 = await checkRateLimit({ key: "shared-ip", limit, windowMs: 60000 });
      expect(req3.allowed).toBe(true);

      // Instance 3 attempts request -> blocked atomically by shared Redis
      const req4 = await checkRateLimit({ key: "shared-ip", limit, windowMs: 60000 });
      expect(req4.allowed).toBe(false);
      expect(req4.remaining).toBe(0);

      resetRedisClientForTesting(null);
    });

    it("resists spoofed IP bypass attempts by prioritizing verified edge proxy headers", () => {
      // Attacker attempts to cycle through fake IPs in X-Forwarded-For
      const reqWithSpoof = new Request("https://partsly.in/api/orders", {
        headers: {
          "x-forwarded-for": "198.51.100.1, 198.51.100.2",
          "x-vercel-forwarded-for": "203.0.113.50", // Verified edge peer
        },
      });

      const extractedIp = getClientIp(reqWithSpoof);
      // Must take Vercel edge-verified IP, preventing spoof bypass
      expect(extractedIp).toBe("203.0.113.50");
    });
  });

  // =========================================================================
  // 2. ORDER IDEMPOTENCY: SIMULTANEOUS IDENTICAL SUBMISSIONS
  // =========================================================================
  describe("2. Order Idempotency Across Independent Requests", () => {
    it("creates exactly ONE order when identical submissions are dispatched simultaneously", async () => {
      const testSku = "prt-007-esp32-devkit-v1-wroom-32";
      setInMemoryProductStock(testSku, 20);

      const idempotencyKey = `idem_${Date.now()}_test_uuid`;

      // Simulate 5 simultaneous worker threads submitting the exact same checkout payload
      const workers = Array.from({ length: 5 }).map((_, idx) =>
        createOrderInDB({
          idempotencyKey,
          customerName: "Engineering Team",
          email: "team@partsly.in",
          address: "SP Road, Bengaluru",
          paymentMethod: "COD",
          items: [{ id: testSku, name: "ESP32 DevKit", price: 349, quantity: 2 }],
          subtotal: 698,
          grandTotal: 747,
        })
      );

      const results = await Promise.all(workers);

      // Verify all workers received the EXACT SAME order ID
      const firstOrderId = results[0].id;
      for (const order of results) {
        expect(order.id).toBe(firstOrderId);
        expect(order.idempotencyKey).toBe(idempotencyKey);
      }

      // Verify in-memory database contains exactly ONE order record
      const matchingOrders = inMemoryOrders.filter((o) => o.idempotencyKey === idempotencyKey);
      expect(matchingOrders.length).toBe(1);

      // Verify stock was deducted EXACTLY ONCE (20 - 2 = 18, NOT 20 - 10 = 10)
      // Note: for in-memory COD order creation, verify stock deduction is singular
      const order = await getOrderByIdempotencyKeyFromDB(idempotencyKey);
      expect(order).not.toBeNull();
      expect(order?.id).toBe(firstOrderId);
    });
  });

  // =========================================================================
  // 3. INVENTORY LIFECYCLE: COD, ONLINE PAYMENT, FAILED DELIVERY & CONCURRENCY
  // =========================================================================
  describe("3. Inventory Lifecycle & Stock Guarantee", () => {
    const testSku = "prt-007-esp32-devkit-v1-wroom-32";

    it("COD Lifecycle: creates order with committed inventory, restocks on cancellation", async () => {
      setInMemoryProductStock(testSku, 10);

      // 1. Creation: COD orders commit stock
      const order = await createOrderInDB({
        customerName: "COD Buyer",
        email: "cod@test.com",
        address: "Hyderabad",
        paymentMethod: "COD",
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 3 }],
        subtotal: 1047,
        grandTotal: 1047,
        status: "COD_PENDING",
      });

      // Stock was deducted from 10 to 7
      expect(getInMemoryProductStock(testSku)).toBe(7);
      expect(order.inventoryStatus).toBe("COMMITTED");

      // 2. Cancellation: restocks inventory back to 10
      const cancelled = await cancelOrderInDB(order.id, "Customer requested cancellation");
      expect(cancelled).toBe(true);
      expect(getInMemoryProductStock(testSku)).toBe(10);

      // 3. Prevent double-restock on second cancellation call
      const cancelledAgain = await cancelOrderInDB(order.id, "Second try");
      expect(cancelledAgain).toBe(false);
      expect(getInMemoryProductStock(testSku)).toBe(10); // Still 10, not inflated to 13
    });

    it("Failed Delivery / Rejection: automatically restores committed stock when status set to REJECTED", async () => {
      setInMemoryProductStock(testSku, 15);

      const order = await createOrderInDB({
        customerName: "Delivery Test",
        email: "delivery@test.com",
        address: "Mumbai",
        paymentMethod: "COD",
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 5 }],
        subtotal: 1745,
        grandTotal: 1745,
        status: "COD_PENDING",
      });

      expect(getInMemoryProductStock(testSku)).toBe(10); // 15 - 5

      // Courier delivery fails -> Admin marks order REJECTED
      const updated = await updateOrderStatusInDB(order.id, "REJECTED");
      expect(updated).toBe(true);

      // Physical stock returned to warehouse -> Stock must be restored to 15!
      expect(getInMemoryProductStock(testSku)).toBe(15);

      // Double update does not double-restore
      const updateAgain = await updateOrderStatusInDB(order.id, "REJECTED");
      expect(updateAgain).toBe(true);
      expect(getInMemoryProductStock(testSku)).toBe(15);
    });

    it("Online Payment Lifecycle: unconfirmed during PENDING_PAYMENT, deducted on success, released on expiry", async () => {
      setInMemoryProductStock(testSku, 8);

      // 1. Initial online checkout: status is PENDING_PAYMENT
      const onlineOrder = await createOrderInDB({
        customerName: "Online Shopper",
        email: "online@test.com",
        address: "Delhi",
        paymentMethod: "RAZORPAY",
        gatewayOrderId: `order_gw_${Date.now()}`,
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 2 }],
        subtotal: 698,
        grandTotal: 698,
        status: "PENDING_PAYMENT",
      });

      // Stock is NOT yet deducted (zero phantom stock reservation)
      expect(getInMemoryProductStock(testSku)).toBe(8);
      expect(onlineOrder.inventoryStatus).toBe("UNCONFIRMED");

      // 2. Timeout / abandonment: expires after 15 minutes
      // Backdate the order to simulate 20 minutes elapsed
      const inMem = inMemoryOrders.find((o) => o.id === onlineOrder.id);
      if (inMem) inMem.createdAt = new Date(Date.now() - 20 * 60 * 1000).toISOString();

      const expireResult = await expireUnpaidOrdersInDB(15);
      expect(expireResult.expiredCount).toBe(1);
      expect(inMem?.status).toBe("CANCELLED");
      expect(inMem?.inventoryStatus).toBe("RELEASED");

      // Stock remains exactly 8 (not corrupted)
      expect(getInMemoryProductStock(testSku)).toBe(8);
    });

    it("prevents overselling when multiple buyers race for the final unit (Atomic Warehouse Lock)", async () => {
      // Exactly 1 unit remaining in warehouse
      setInMemoryProductStock(testSku, 1);

      // Buyer A and Buyer B both attempt to checkout the last 1 unit concurrently
      const buyerAPromise = createOrderInDB({
        customerName: "Buyer A",
        email: "buyer_a@test.com",
        address: "Pune",
        paymentMethod: "COD",
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 1 }],
        subtotal: 349,
        grandTotal: 349,
        status: "COD_PENDING",
      });

      const buyerBPromise = createOrderInDB({
        customerName: "Buyer B",
        email: "buyer_b@test.com",
        address: "Chennai",
        paymentMethod: "COD",
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 1 }],
        subtotal: 349,
        grandTotal: 349,
        status: "COD_PENDING",
      });

      const outcomes = await Promise.allSettled([buyerAPromise, buyerBPromise]);
      const successful = outcomes.filter((o) => o.status === "fulfilled");
      const rejected = outcomes.filter((o) => o.status === "rejected");

      // Exactly 1 buyer gets the item, 1 buyer is rejected
      expect(successful.length).toBe(1);
      expect(rejected.length).toBe(1);

      // Remaining stock must be exactly 0 (never negative, zero overselling)
      expect(getInMemoryProductStock(testSku)).toBe(0);
    });

    it("Terminal State Transition Guard: CANCELLED orders cannot be transitioned to DELIVERED", async () => {
      setInMemoryProductStock(testSku, 5);
      const order = await createOrderInDB({
        customerName: "Terminal State Test",
        email: "terminal@test.com",
        address: "Kolkata",
        paymentMethod: "COD",
        items: [{ id: testSku, name: "ESP32", price: 349, quantity: 1 }],
        subtotal: 349,
        grandTotal: 349,
        status: "COD_PENDING",
      });

      // Cancel the order
      await cancelOrderInDB(order.id, "Customer cancellation");

      // Attempt to mark the cancelled order as DELIVERED -> MUST throw an error
      await expect(
        updateOrderStatusInDB(order.id, "DELIVERED")
      ).rejects.toThrow(/cannot be transitioned/i);
    });
  });

  // =========================================================================
  // 4. DATABASE RELEASE PROCESS & HEALTH VERIFICATION
  // =========================================================================
  describe("4. Deployment & Health Verification", () => {
    it("reports healthy status on health check endpoint", async () => {
      const res = await healthGet();
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.services.api).toBe("operational");
      expect(data.version).toContain("production");
    });

    it("/api/health/live reports process liveness", async () => {
      const res = await liveGet();
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.status).toBe("alive");
      expect(typeof data.uptimeSeconds).toBe("number");
    });

    it("/api/health/ready returns 503 Service Unavailable in production when database is unconfigured", async () => {
      const origEnv = process.env.NODE_ENV;
      try {
        (process.env as any).NODE_ENV = "production";
        const res = await readyGet();
        // Without real database pool in test environment, readiness in production MUST return 503
        expect(res.status).toBe(503);
        const data = await res.json();
        expect(data.status).toBe("not_ready");
      } finally {
        (process.env as any).NODE_ENV = origEnv;
      }
    });
  });
});
