import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { Pool } from "pg";
import {
  mapDBRowToOrder,
  getOrderByIdFromDB,
  getOrdersFromDB,
  getOrderByGatewayOrderIdFromDB,
  updateOrderStatusInDB,
  VALID_ORDER_STATUSES,
  DBOrder,
  pool as neonPool,
  sql as neonSql,
  __setDatabaseDriversForTesting,
} from "@/lib/neon";

describe("Phase 4.1C-A: Strict Typed PostgreSQL Order-Row Mapper (mapDBRowToOrder)", () => {
  it("correctly maps a full PostgreSQL snake_case row to camelCase DBOrder", () => {
    const rawPostgresRow = {
      id: "ORD-98241",
      user_id: "USR-001",
      customer_name: "Karthik Engineer",
      email: "engineer@partsly.com",
      phone: "+919876543210",
      address: "Lab 4B, Electronic City, Bangalore - 560100",
      items: JSON.stringify([
        { id: "esp32-wroom-32d", name: "ESP32 Module", price: 249, quantity: 2, sku: "ESP32-WR", hsn_code: "85423100" },
      ]),
      subtotal: "498.00",
      discount_amount: "50.00",
      coupon_code: "SAVE50",
      gst_amount: "80.64",
      shipping_fee: "50.00",
      grand_total: "578.64",
      grand_total_paise: "57864",
      gateway_order_id: "order_K7x8Y9z",
      gateway_payment_id: "pay_P1q2R3s",
      utr_number: "UTR38479201",
      payment_method: "RAZORPAY",
      status: "PAID",
      tracking_number: "AWB-8837192",
      courier_partner: "BlueDart",
      cancellation_reason: null,
      created_at: "2026-11-10T12:00:00.000Z",
      updated_at: "2026-11-10T12:05:00.000Z",
    };

    const order = mapDBRowToOrder(rawPostgresRow);

    expect(order.id).toBe("ORD-98241");
    expect(order.userId).toBe("USR-001");
    expect(order.customerName).toBe("Karthik Engineer");
    expect(order.email).toBe("engineer@partsly.com");
    expect(order.phone).toBe("+919876543210");
    expect(order.address).toBe("Lab 4B, Electronic City, Bangalore - 560100");
    expect(order.items).toEqual([
      { id: "esp32-wroom-32d", name: "ESP32 Module", price: 249, quantity: 2, sku: "ESP32-WR", hsnCode: "85423100" },
    ]);
    expect(order.subtotal).toBe(498);
    expect(order.discountAmount).toBe(50);
    expect(order.couponCode).toBe("SAVE50");
    expect(order.gstAmount).toBe(80.64);
    expect(order.shippingFee).toBe(50);
    expect(order.grandTotal).toBe(578.64);
    expect(order.grandTotalPaise).toBe(57864);
    expect(order.gatewayOrderId).toBe("order_K7x8Y9z");
    expect(order.gatewayPaymentId).toBe("pay_P1q2R3s");
    expect(order.utrNumber).toBe("UTR38479201");
    expect(order.paymentMethod).toBe("RAZORPAY");
    expect(order.status).toBe("PAID");
    expect(order.trackingNumber).toBe("AWB-8837192");
    expect(order.courierPartner).toBe("BlueDart");
    expect(order.cancellationReason).toBeUndefined();
    expect(order.createdAt).toBe("2026-11-10T12:00:00.000Z");
    expect(order.updatedAt).toBe("2026-11-10T12:05:00.000Z");
  });

  it("distinguishes legitimate zero numeric values from missing or null", () => {
    const rowWithZeros = {
      id: "ORD-ZERO-1",
      customer_name: "Zero Tester",
      email: "zero@example.com",
      address: "123 Free Street",
      items: [{ id: "free-sticker", name: "Sample Sticker", price: 0, quantity: 1 }],
      subtotal: "0.00",
      discount_amount: "0",
      gst_amount: 0,
      shipping_fee: "0",
      grand_total: 0,
      status: "PAID",
      created_at: new Date("2026-11-01T00:00:00Z"),
    };

    const order = mapDBRowToOrder(rowWithZeros);
    expect(order.subtotal).toBe(0);
    expect(order.discountAmount).toBe(0);
    expect(order.gstAmount).toBe(0);
    expect(order.shippingFee).toBe(0);
    expect(order.grandTotal).toBe(0);
    expect(order.items[0].price).toBe(0);
  });

  it("preserves legitimate null values for optional/nullable fields", () => {
    const rowWithNulls = {
      id: "ORD-NULL-1",
      user_id: null,
      customer_name: "Guest Checkout",
      email: "guest@example.com",
      phone: null,
      address: "456 Market St",
      items: [{ id: "item-1", name: "Resistor", price: 10, quantity: 5 }],
      subtotal: 50,
      gst_amount: 9,
      shipping_fee: 40,
      grand_total: 99,
      coupon_code: null,
      gateway_order_id: null,
      gateway_payment_id: null,
      status: "UTR_PENDING",
      created_at: "2026-11-01T10:00:00Z",
    };

    const order = mapDBRowToOrder(rowWithNulls);
    expect(order.userId).toBeNull();
    expect(order.phone).toBeNull();
    expect(order.couponCode).toBeNull();
    expect(order.gatewayOrderId).toBeNull();
    expect(order.gatewayPaymentId).toBeNull();
    expect(order.trackingNumber).toBeUndefined();
    expect(order.courierPartner).toBeUndefined();
  });

  it("handles parsed array items as well as JSON string items", () => {
    const rawWithArray = {
      id: "ORD-ARR-1",
      customer_name: "Array Customer",
      email: "array@example.com",
      address: "Some address",
      items: [
        { id: "item-10", name: "Capacitor 100uF", price: 5, quantity: 10, sku: "CAP-100" },
      ],
      subtotal: 50,
      gst_amount: 9,
      shipping_fee: 0,
      grand_total: 59,
      status: "PROCESSING",
      created_at: "2026-11-05T08:00:00Z",
    };

    const order = mapDBRowToOrder(rawWithArray);
    expect(order.items).toHaveLength(1);
    expect(order.items[0].id).toBe("item-10");
    expect(order.items[0].sku).toBe("CAP-100");
  });

  it("rejects non-object raw row inputs", () => {
    expect(() => mapDBRowToOrder(null)).toThrow("Invalid database order row: expected an object");
    expect(() => mapDBRowToOrder(undefined)).toThrow("Invalid database order row: expected an object");
    expect(() => mapDBRowToOrder("invalid string")).toThrow("Invalid database order row: expected an object");
    expect(() => mapDBRowToOrder(123)).toThrow("Invalid database order row: expected an object");
    expect(() => mapDBRowToOrder([])).toThrow("Invalid database order row: expected an object");
  });

  it("rejects missing or empty id", () => {
    expect(() => mapDBRowToOrder({ customer_name: "Alice" })).toThrow("Missing or invalid 'id'");
    expect(() => mapDBRowToOrder({ id: "   ", customer_name: "Alice" })).toThrow("Missing or invalid 'id'");
  });

  it("rejects missing customerName, email, and address", () => {
    const base = {
      id: "ORD-TEST-FAIL",
      customer_name: "Bob",
      email: "bob@example.com",
      address: "Bangalore",
      items: [{ id: "i1", name: "Item", price: 10, quantity: 1 }],
      subtotal: 10,
      gst_amount: 1,
      shipping_fee: 0,
      grand_total: 11,
      status: "PAID",
      created_at: "2026-11-01T00:00:00Z",
    };

    expect(() => mapDBRowToOrder({ ...base, customer_name: "" })).toThrow("Missing or invalid 'customerName'");
    expect(() => mapDBRowToOrder({ ...base, email: "  " })).toThrow("Missing or invalid 'email'");
    expect(() => mapDBRowToOrder({ ...base, address: null })).toThrow("Missing required 'address'");
  });

  it("rejects malformed items JSON or invalid items format", () => {
    const base = {
      id: "ORD-TEST-ITEMS",
      customer_name: "Bob",
      email: "bob@example.com",
      address: "Bangalore",
      subtotal: 10,
      gst_amount: 1,
      shipping_fee: 0,
      grand_total: 11,
      status: "PAID",
      created_at: "2026-11-01T00:00:00Z",
    };

    expect(() => mapDBRowToOrder({ ...base, items: "{invalid-json" })).toThrow("Malformed JSON in 'items'");
    expect(() => mapDBRowToOrder({ ...base, items: "not an array" })).toThrow("Malformed JSON in 'items'");
    expect(() => mapDBRowToOrder({ ...base, items: 42 })).toThrow("Invalid 'items'");
    expect(() => mapDBRowToOrder({ ...base, items: [{ id: "i1", name: "", price: 10, quantity: 1 }] })).toThrow("missing 'id' or 'name'");
    expect(() => mapDBRowToOrder({ ...base, items: [{ id: "i1", name: "Good", price: "malformed", quantity: 1 }] })).toThrow("invalid price");
    expect(() => mapDBRowToOrder({ ...base, items: [{ id: "i1", name: "Good", price: 10, quantity: 0 }] })).toThrow("invalid quantity");
    expect(() => mapDBRowToOrder({ ...base, items: [{ id: "i1", name: "Good", price: 10, quantity: -2 }] })).toThrow("invalid quantity");
  });

  it("rejects malformed required numerics, NaN, and missing numerics", () => {
    const base = {
      id: "ORD-TEST-NUM",
      customer_name: "Bob",
      email: "bob@example.com",
      address: "Bangalore",
      items: [{ id: "i1", name: "Item", price: 10, quantity: 1 }],
      subtotal: 10,
      gst_amount: 1,
      shipping_fee: 0,
      grand_total: 11,
      status: "PAID",
      created_at: "2026-11-01T00:00:00Z",
    };

    expect(() => mapDBRowToOrder({ ...base, subtotal: "not-a-number" })).toThrow("Malformed numeric value for 'subtotal'");
    expect(() => mapDBRowToOrder({ ...base, subtotal: null })).toThrow("Missing required numeric field 'subtotal'");
    expect(() => mapDBRowToOrder({ ...base, gst_amount: undefined })).toThrow("Missing required numeric field 'gstAmount'");
    expect(() => mapDBRowToOrder({ ...base, shipping_fee: "" })).toThrow("Missing required numeric field 'shippingFee'");
    expect(() => mapDBRowToOrder({ ...base, grand_total: NaN })).toThrow("Malformed numeric value for 'grandTotal'");
  });

  it("rejects invalid or unknown order status values", () => {
    const base = {
      id: "ORD-TEST-STATUS",
      customer_name: "Bob",
      email: "bob@example.com",
      address: "Bangalore",
      items: [{ id: "i1", name: "Item", price: 10, quantity: 1 }],
      subtotal: 10,
      gst_amount: 1,
      shipping_fee: 0,
      grand_total: 11,
      status: "INVENTED_STATUS",
      created_at: "2026-11-01T00:00:00Z",
    };

    expect(() => mapDBRowToOrder(base)).toThrow("Invalid or unknown order status 'INVENTED_STATUS'");
  });

  it("rejects missing or malformed timestamp", () => {
    const base = {
      id: "ORD-TEST-DATE",
      customer_name: "Bob",
      email: "bob@example.com",
      address: "Bangalore",
      items: [{ id: "i1", name: "Item", price: 10, quantity: 1 }],
      subtotal: 10,
      gst_amount: 1,
      shipping_fee: 0,
      grand_total: 11,
      status: "PAID",
      created_at: "invalid-date-string",
    };

    expect(() => mapDBRowToOrder(base)).toThrow("Malformed timestamp for 'createdAt'");
    expect(() => mapDBRowToOrder({ ...base, created_at: null })).toThrow("Missing required timestamp 'createdAt'");
  });
});


// =========================================================================
// TEST DATABASE SAFETY ENGINE (EXACT ALLOWLIST & LIVE VERIFICATION)
// =========================================================================

export const ALLOWED_TEST_DATABASES: ReadonlySet<string> = new Set<string>([
  "partsly_test_db",
  ...(process.env.TEST_ALLOWED_DATABASE_NAME ? [process.env.TEST_ALLOWED_DATABASE_NAME.toLowerCase().trim()] : []),
]);

export function validateTestDatabaseName(dbName: string | undefined | null): boolean {
  if (!dbName || typeof dbName !== "string" || dbName.trim() === "") {
    throw new Error("SAFETY VIOLATION: Database name cannot be empty.");
  }
  const normalized = dbName.toLowerCase().trim();

  // 1. Explicit production and staging rejection
  if (
    normalized.includes("prod") ||
    normalized.includes("production") ||
    normalized.includes("stage") ||
    normalized.includes("staging")
  ) {
    throw new Error(
      `SAFETY VIOLATION: Refusing to target production or staging database '${dbName}'.`
    );
  }

  // 2. Exact allowlist check (rejects any arbitrary database even if it contains "test")
  if (!ALLOWED_TEST_DATABASES.has(normalized)) {
    throw new Error(
      `SAFETY VIOLATION: Database '${dbName}' is not in the explicit test database allowlist: [${Array.from(ALLOWED_TEST_DATABASES).join(", ")}]. Substring match is rejected.`
    );
  }

  return true;
}

export async function verifyConnectedDatabase(clientOrPool: {
  query: (q: string) => Promise<{ rows: Array<{ current_database: string }> }>;
}): Promise<string> {
  const res = await clientOrPool.query("SELECT current_database();");
  const actualDb = res.rows[0]?.current_database;
  validateTestDatabaseName(actualDb);
  return actualDb;
}

describe("Phase 4.1C-A: Test Database Safety Engine Validation", () => {
  it("accepts 'partsly_test_db'", () => {
    expect(validateTestDatabaseName("partsly_test_db")).toBe(true);
    expect(validateTestDatabaseName("PARTSLY_TEST_DB")).toBe(true);
  });

  it("rejects database names containing 'test' that are not in the explicit allowlist", () => {
    expect(() => validateTestDatabaseName("other_test_db")).toThrow(
      "SAFETY VIOLATION: Database 'other_test_db' is not in the explicit test database allowlist"
    );
    expect(() => validateTestDatabaseName("test")).toThrow(
      "SAFETY VIOLATION: Database 'test' is not in the explicit test database allowlist"
    );
    expect(() => validateTestDatabaseName("my_test_orders")).toThrow(
      "SAFETY VIOLATION: Database 'my_test_orders' is not in the explicit test database allowlist"
    );
    expect(() => validateTestDatabaseName("partsly_test")).toThrow(
      "SAFETY VIOLATION: Database 'partsly_test' is not in the explicit test database allowlist"
    );
  });

  it("rejects production and staging database names", () => {
    expect(() => validateTestDatabaseName("partsly_prod")).toThrow("Refusing to target production or staging");
    expect(() => validateTestDatabaseName("partsly_production")).toThrow("Refusing to target production or staging");
    expect(() => validateTestDatabaseName("partsly_stage")).toThrow("Refusing to target production or staging");
    expect(() => validateTestDatabaseName("staging_db")).toThrow("Refusing to target production or staging");
    expect(() => validateTestDatabaseName("test_prod_db")).toThrow("Refusing to target production or staging");
  });

  it("rejects empty, null, or undefined database names", () => {
    expect(() => validateTestDatabaseName("")).toThrow("Database name cannot be empty");
    expect(() => validateTestDatabaseName(null)).toThrow("Database name cannot be empty");
    expect(() => validateTestDatabaseName(undefined)).toThrow("Database name cannot be empty");
  });

  it("aborts operations without writes or cleanup when live database verification fails", async () => {
    let writeExecuted = false;
    let cleanupExecuted = false;

    const mockUnauthorizedClient = {
      query: async (sqlText: string) => {
        if (sqlText.includes("current_database")) {
          return { rows: [{ current_database: "unauthorized_test_database" }] };
        }
        if (sqlText.includes("INSERT") || sqlText.includes("UPDATE")) {
          writeExecuted = true;
          return { rows: [] };
        }
        if (sqlText.includes("DELETE")) {
          cleanupExecuted = true;
          return { rows: [] };
        }
        return { rows: [] };
      },
    };

    // Verify error thrown before write
    await expect(
      (async () => {
        await verifyConnectedDatabase(mockUnauthorizedClient);
        await mockUnauthorizedClient.query("INSERT INTO orders ...");
      })()
    ).rejects.toThrow("SAFETY VIOLATION");

    expect(writeExecuted).toBe(false);

    // Verify error thrown before cleanup
    await expect(
      (async () => {
        await verifyConnectedDatabase(mockUnauthorizedClient);
        await mockUnauthorizedClient.query("DELETE FROM orders ...");
      })()
    ).rejects.toThrow("SAFETY VIOLATION");

    expect(cleanupExecuted).toBe(false);
  });
});

// =========================================================================
// POSTGRESQL INTEGRATION TEST SUITE (Gated by TEST_DATABASE_URL)
// =========================================================================

const testDbUrl = process.env.TEST_DATABASE_URL;
const isIntegration = Boolean(testDbUrl);

describe.skipIf(!isIntegration)("Phase 4.1C-A: PostgreSQL Order Persistence & Status Updates Integration", () => {
  let pool: Pool;
  const testBatchId = `ORD-INT-41C-${Date.now()}`;
  const testOrderId = `${testBatchId}-001`;
  const testGatewayOrderId = `gw_order_${testBatchId}`;

  beforeAll(async () => {
    if (!testDbUrl) {
      throw new Error("TEST_DATABASE_URL must be set to run integration tests.");
    }

    // Safety check: Database name must match explicit allowlist
    const parsedUrl = new URL(testDbUrl);
    const urlDbName = parsedUrl.pathname.replace(/^\//, "").toLowerCase();
    validateTestDatabaseName(urlDbName);

    pool = new Pool({
      connectionString: testDbUrl,
      max: 10,
      idleTimeoutMillis: 5000,
      connectionTimeoutMillis: 5000,
    });

    const client = await pool.connect();
    try {
      // Live verification of actual connected database
      const verifiedDb = await verifyConnectedDatabase(client);
      expect(verifiedDb).toBe("partsly_test_db");

      // Ensure columns tracking_number and courier_partner exist on test database
      await client.query(`
        ALTER TABLE orders 
          ADD COLUMN IF NOT EXISTS tracking_number VARCHAR(64),
          ADD COLUMN IF NOT EXISTS courier_partner VARCHAR(64);
      `);
    } finally {
      client.release();
    }
  });

  afterAll(async () => {
    if (pool) {
      const client = await pool.connect();
      try {
        // Abort cleanup if connected database does not match exact allowlist
        await verifyConnectedDatabase(client);
        await client.query("DELETE FROM orders WHERE id LIKE $1", [`${testBatchId}%`]);
      } finally {
        client.release();
        await pool.end();
      }
    }
  });

  it("retrieves a database order via getOrderByIdFromDB with full camelCase mapping", async () => {
    const client = await pool.connect();
    try {
      await client.query(
        `INSERT INTO orders (
          id, user_id, customer_name, email, phone, address, items,
          subtotal, discount_amount, coupon_code, gst_amount, shipping_fee,
          grand_total, grand_total_paise, gateway_order_id, utr_number, payment_method, status,
          created_at, updated_at
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8, $9, $10, $11, $12,
          $13, $14, $15, $16, $17, $18,
          now(), now()
        )`,
        [
          testOrderId,
          "USR-INT-41C",
          "Integration Tester",
          "int-tester@partsly.in",
          "+919876500000",
          "Test Lab, Sector 5",
          JSON.stringify([{ id: "part-1", name: "Resistor Pack", price: 100, quantity: 2, sku: "RES-100" }]),
          200.0,
          20.0,
          "PROMO20",
          32.4,
          50.0,
          262.4,
          26240,
          testGatewayOrderId,
          "UTR-INT-41C",
          "ONLINE_PREPAID",
          "PAID",
        ]
      );
    } finally {
      client.release();
    }

    const fetched = await getOrderByIdFromDB(testOrderId);
    expect(fetched).not.toBeNull();
    expect(fetched!.id).toBe(testOrderId);
    expect(fetched!.customerName).toBe("Integration Tester");
    expect(fetched!.email).toBe("int-tester@partsly.in");
    expect(fetched!.phone).toBe("+919876500000");
    expect(fetched!.subtotal).toBe(200);
    expect(fetched!.discountAmount).toBe(20);
    expect(fetched!.couponCode).toBe("PROMO20");
    expect(fetched!.gstAmount).toBe(32.4);
    expect(fetched!.shippingFee).toBe(50);
    expect(fetched!.grandTotal).toBe(262.4);
    expect(fetched!.status).toBe("PAID");
    expect(fetched!.items).toHaveLength(1);
    expect(fetched!.items[0].sku).toBe("RES-100");
  });

  it("retrieves the order via getOrdersFromDB filtered by userId and email", async () => {
    const ordersByUser = await getOrdersFromDB("USR-INT-41C");
    const foundUserOrder = ordersByUser.find((o) => o.id === testOrderId);
    expect(foundUserOrder).toBeDefined();
    expect(foundUserOrder!.customerName).toBe("Integration Tester");

    const ordersByEmail = await getOrdersFromDB(undefined, "int-tester@partsly.in");
    const foundEmailOrder = ordersByEmail.find((o) => o.id === testOrderId);
    expect(foundEmailOrder).toBeDefined();
  });

  it("retrieves the order via getOrderByGatewayOrderIdFromDB", async () => {
    const fetched = await getOrderByGatewayOrderIdFromDB(testGatewayOrderId);
    expect(fetched).not.toBeNull();
    expect(fetched!.id).toBe(testOrderId);
    expect(fetched!.gatewayOrderId).toBe(testGatewayOrderId);
  });

  it("updates order status and tracking info directly in PostgreSQL", async () => {
    const updated = await updateOrderStatusInDB(testOrderId, "DISPATCHED", {
      trackingNumber: "AWB-INTEGRATION-1234",
      courierPartner: "Delhivery",
    });

    expect(updated).toBe(true);

    // Verify directly in PostgreSQL
    const client = await pool.connect();
    try {
      const res = await client.query("SELECT status, tracking_number, courier_partner FROM orders WHERE id = $1", [
        testOrderId,
      ]);
      expect(res.rowCount).toBe(1);
      expect(res.rows[0].status).toBe("DISPATCHED");
      expect(res.rows[0].tracking_number).toBe("AWB-INTEGRATION-1234");
      expect(res.rows[0].courier_partner).toBe("Delhivery");
    } finally {
      client.release();
    }
  });

  it("preserves tracking information when fulfillment is omitted", async () => {
    const updated = await updateOrderStatusInDB(testOrderId, "DELIVERED");
    expect(updated).toBe(true);

    // Verify tracking information is preserved
    const client = await pool.connect();
    try {
      const res = await client.query("SELECT status, tracking_number, courier_partner FROM orders WHERE id = $1", [
        testOrderId,
      ]);
      expect(res.rowCount).toBe(1);
      expect(res.rows[0].status).toBe("DELIVERED");
      expect(res.rows[0].tracking_number).toBe("AWB-INTEGRATION-1234");
      expect(res.rows[0].courier_partner).toBe("Delhivery");
    } finally {
      client.release();
    }
  });

  it("explicitly clears tracking information when passed as empty string or null", async () => {
    const updated = await updateOrderStatusInDB(testOrderId, "CANCELLED", {
      trackingNumber: "",
      courierPartner: null,
    });
    expect(updated).toBe(true);

    const client = await pool.connect();
    try {
      const res = await client.query("SELECT status, tracking_number, courier_partner FROM orders WHERE id = $1", [
        testOrderId,
      ]);
      expect(res.rowCount).toBe(1);
      expect(res.rows[0].status).toBe("CANCELLED");
      expect(res.rows[0].tracking_number).toBeNull();
      expect(res.rows[0].courier_partner).toBeNull();
    } finally {
      client.release();
    }
  });

  it("returns false for nonexistent order ID without false positives", async () => {
    const nonexistentId = `ORD-NONEXISTENT-${Date.now()}`;
    const result = await updateOrderStatusInDB(nonexistentId, "DISPATCHED");
    expect(result).toBe(false);
  });

  it("rejects invalid status mutations without hitting the database", async () => {
    await expect(
      updateOrderStatusInDB(testOrderId, "INVALID_STATUS" as any)
    ).rejects.toThrow("invalid order status 'INVALID_STATUS'");
  });

  it("propagates database errors without swallowing or returning false", async () => {
    if (!neonPool) return;
    const originalConnect = neonPool.connect.bind(neonPool);
    // Simulate a database connection failure on neonPool
    neonPool.connect = (async () => {
      throw new Error("DATABASE_SIMULATED_CONNECTION_FAILURE");
    }) as any;

    try {
      await expect(
        updateOrderStatusInDB(testOrderId, "PROCESSING")
      ).rejects.toThrow("DATABASE_SIMULATED_CONNECTION_FAILURE");
    } finally {
      neonPool.connect = originalConnect;
    }
  });
});


// =========================================================================
// NEON TAGGED-TEMPLATE SQL DRIVER VERIFICATION (CONTROLLED MOCK)
// =========================================================================

describe("Phase 4.1C-A: Neon Tagged-Template SQL Driver Verification (Controlled Mock)", () => {
  let originalPool: any;
  let originalSql: any;
  const mockOrderId = `ORD-NEON-SQL-${Date.now()}`;

  beforeAll(() => {
    originalPool = neonPool;
    originalSql = neonSql;
  });

  afterAll(() => {
    __setDatabaseDriversForTesting({ pool: originalPool, sql: originalSql });
  });

  it("0. Throws a SECURITY VIOLATION error if called in production environment", () => {
    const originalEnv = process.env.NODE_ENV;
    try {
      (process.env as any).NODE_ENV = "production";
      expect(() => __setDatabaseDriversForTesting({ pool: null })).toThrow(
        "SECURITY VIOLATION: __setDatabaseDriversForTesting cannot be called in production."
      );
    } finally {
      (process.env as any).NODE_ENV = originalEnv;
    }
  });

  it("1. Successfully updates order status using actual Neon return structure [ { id, status } ]", async () => {
    let capturedQuery = "";
    let capturedParams: any[] = [];

    const mockNeonSql = {
      query: async (queryText: string, params: any[]) => {
        capturedQuery = queryText;
        capturedParams = params;
        // Exact Neon tagged-template return structure: Array of mutated row objects
        return [{ id: mockOrderId, status: "DISPATCHED" }];
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    const result = await updateOrderStatusInDB(mockOrderId, "DISPATCHED");

    expect(result).toBe(true);
    expect(capturedQuery).toContain("UPDATE orders SET status = $1, updated_at = now() WHERE id = $2 RETURNING id, status");
    expect(capturedParams).toEqual(["DISPATCHED", mockOrderId]);
  });

  it("2. Returns false when Neon returns an empty array [ ] (zero rows updated)", async () => {
    const mockNeonSql = {
      query: async () => {
        // Neon return structure when WHERE id matches 0 rows: empty array
        return [];
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    const result = await updateOrderStatusInDB("ORD-NONEXISTENT", "DISPATCHED");
    expect(result).toBe(false);
  });

  it("3. Driver rejection propagates immediately without falling back to memory", async () => {
    const mockNeonSql = {
      query: async () => {
        throw new Error("NEON_HTTP_ENDPOINT_UNAVAILABLE_503");
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    await expect(
      updateOrderStatusInDB(mockOrderId, "PROCESSING")
    ).rejects.toThrow("NEON_HTTP_ENDPOINT_UNAVAILABLE_503");
  });

  it("4. Correctly preserves tracking fields when fulfillment is omitted", async () => {
    let capturedQuery = "";
    let capturedParams: any[] = [];

    const mockNeonSql = {
      query: async (queryText: string, params: any[]) => {
        capturedQuery = queryText;
        capturedParams = params;
        return [{ id: mockOrderId, status: "DELIVERED" }];
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    const result = await updateOrderStatusInDB(mockOrderId, "DELIVERED");

    expect(result).toBe(true);
    expect(capturedQuery).not.toContain("tracking_number");
    expect(capturedQuery).not.toContain("courier_partner");
    expect(capturedParams).toEqual(["DELIVERED", mockOrderId]);
  });

  it("5. Correctly updates tracking fields when fulfillment info is provided", async () => {
    let capturedQuery = "";
    let capturedParams: any[] = [];

    const mockNeonSql = {
      query: async (queryText: string, params: any[]) => {
        capturedQuery = queryText;
        capturedParams = params;
        return [{ id: mockOrderId, status: "DISPATCHED" }];
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    const result = await updateOrderStatusInDB(mockOrderId, "DISPATCHED", {
      trackingNumber: "NEON-AWB-9876",
      courierPartner: "BlueDart Express",
    });

    expect(result).toBe(true);
    expect(capturedQuery).toContain("tracking_number = $2");
    expect(capturedQuery).toContain("courier_partner = $3");
    expect(capturedParams).toEqual(["DISPATCHED", "NEON-AWB-9876", "BlueDart Express", mockOrderId]);
  });

  it("6. Correctly clears tracking fields (sets NULL) when passed empty string or null", async () => {
    let capturedQuery = "";
    let capturedParams: any[] = [];

    const mockNeonSql = {
      query: async (queryText: string, params: any[]) => {
        if (queryText.startsWith("UPDATE orders")) {
          capturedQuery = queryText;
          capturedParams = params;
        }
        return [{ id: mockOrderId, status: "CANCELLED" }];
      },
    };

    __setDatabaseDriversForTesting({ pool: null, sql: mockNeonSql });

    const result = await updateOrderStatusInDB(mockOrderId, "CANCELLED", {
      trackingNumber: "",
      courierPartner: null,
    });

    expect(result).toBe(true);
    expect(capturedQuery).toContain("tracking_number = $2");
    expect(capturedQuery).toContain("courier_partner = $3");
    expect(capturedParams).toEqual(["CANCELLED", null, null, mockOrderId]);
  });
});
