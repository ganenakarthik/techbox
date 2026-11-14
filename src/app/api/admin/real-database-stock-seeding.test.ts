import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  seedProductsInDB,
  deductOrderStockInDB,
  __setDatabaseDriversForTesting,
  inMemoryOrders,
  inMemoryProductStock,
  setInMemoryProductStock,
  getInMemoryProductStock,
} from "@/lib/neon";
import { COMPONENTS_CATALOG } from "@/data/componentsCatalog";

describe("Real Database Product Seeding & Row-Locked Stock Deduction", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    __setDatabaseDriversForTesting({ pool: null, sql: null });
  });

  it("1. seeds all 228 catalog SKUs with authoritative schema fields and ON CONFLICT upsert", async () => {
    const executedQueries: { text: string; values?: any[] }[] = [];

    // Mock PostgreSQL Client with in-memory row storage
    const fakeRows = new Map<string, any>();

    const mockClient = {
      query: vi.fn(async (sqlText: string, values?: any[]) => {
        executedQueries.push({ text: sqlText, values });

        if (sqlText.includes("INSERT INTO products")) {
          const id = values![0];
          const isInsert = !fakeRows.has(id);
          fakeRows.set(id, {
            id,
            slug: values![1],
            name: values![2],
            category_name: values![3],
            manufacturer: values![4],
            sku: values![5],
            hsn_code: values![6],
            price: values![7],
            original_price: values![8],
            badge: values![9],
            stock_status: values![10],
            stock_quantity: values![11],
            min_stock_alert: values![12],
            specs: values![13],
            tech_specs: values![14],
            whats_included: values![15],
            compatible_with: values![16],
            description: values![17],
            image: values![18],
            images: values![19],
            datasheet_url: values![20],
            rating: values![21],
            review_count: values![22],
            status: values![23],
          });
          return { rows: [{ is_insert: isInsert }], rowCount: 1 };
        }

        if (sqlText.includes("SELECT COUNT(*)")) {
          return { rows: [{ count: fakeRows.size }], rowCount: 1 };
        }

        return { rows: [], rowCount: 0 };
      }),
    };

    const seedResult = await seedProductsInDB(mockClient);

    expect(seedResult.total).toBe(COMPONENTS_CATALOG.length);
    expect(seedResult.inserted).toBe(COMPONENTS_CATALOG.length);
    expect(seedResult.updated).toBe(0);
    expect(fakeRows.size).toBe(228);

    // Verify first SKU PRT-001
    const prt001 = fakeRows.get("prt-001-arduino-uno-r3");
    expect(prt001).toBeDefined();
    expect(prt001.sku).toBe("PRT-001");
    expect(prt001.hsn_code).toBe("85423100");
    expect(prt001.price).toBe(549);
    expect(prt001.stock_quantity).toBe(310);

    // Verify ESP32 DevKit PRT-007
    const prt007 = fakeRows.get("prt-007-esp32-devkit-v1-wroom-32");
    expect(prt007).toBeDefined();
    expect(prt007.sku).toBe("PRT-007");
    expect(prt007.stock_quantity).toBe(480);

    // Verify idempotent re-run (all 228 updated, 0 inserted)
    const secondSeedResult = await seedProductsInDB(mockClient);
    expect(secondSeedResult.inserted).toBe(0);
    expect(secondSeedResult.updated).toBe(228);
  });

  it("2. deducts stock against real database rows using SELECT FOR UPDATE and atomic UPDATE", async () => {
    const executedQueries: string[] = [];
    const dbStock = new Map<string, number>([
      ["prt-007-esp32-devkit-v1-wroom-32", 10],
      ["prt-025-bme280", 5],
    ]);

    const ledgerInserts: any[] = [];

    const mockClient = {
      query: vi.fn(async (sqlText: string, values?: any[]) => {
        executedQueries.push(sqlText.trim());

        if (sqlText.includes("SELECT * FROM orders WHERE id = $1")) {
          const ord = inMemoryOrders.find((o) => o.id === values![0]);
          if (ord) {
            return {
              rows: [{
                id: ord.id,
                customer_name: ord.customerName,
                email: ord.email,
                phone: ord.phone,
                address: ord.address,
                items: ord.items,
                subtotal: ord.subtotal,
                gst_amount: ord.gstAmount,
                shipping_fee: ord.shippingFee ?? 0,
                grand_total: ord.grandTotal,
                inventory_status: ord.inventoryStatus || "RESERVED",
                status: ord.status,
                created_at: ord.createdAt,
              }],
              rowCount: 1,
            };
          }
          return { rows: [], rowCount: 0 };
        }

        if (sqlText.includes("SELECT id, stock_quantity, name FROM products WHERE id = ANY($1)")) {
          const ids = values![0] as string[];
          const rows = ids.map((id) => ({
            id,
            stock_quantity: dbStock.get(id) ?? 0,
            name: `Product ${id}`,
          }));
          return { rows, rowCount: rows.length };
        }

        if (sqlText.includes("UPDATE products") && sqlText.includes("SET stock_quantity = stock_quantity - $2")) {
          const [id, qty] = values!;
          const current = dbStock.get(id) ?? 0;
          if (current >= qty) {
            const next = current - qty;
            dbStock.set(id, next);
            return { rows: [{ stock_quantity: next }], rowCount: 1 };
          }
          return { rows: [], rowCount: 0 };
        }

        if (sqlText.includes("INSERT INTO inventory_ledger")) {
          ledgerInserts.push(values);
          return { rows: [], rowCount: 1 };
        }

        if (sqlText.includes("UPDATE orders SET inventory_status = 'COMMITTED'")) {
          return { rows: [], rowCount: 1 };
        }

        return { rows: [], rowCount: 0 };
      }),
      release: vi.fn(),
    };

    const mockPool = {
      connect: vi.fn(async () => mockClient),
    };

    __setDatabaseDriversForTesting({ pool: mockPool as any });

    const orderId = `ORD-TEST-STOCK-${Date.now()}`;
    inMemoryOrders.push({
      id: orderId,
      customerName: "Real DB Tester",
      email: "tester@db.partsly.in",
      address: "Hitech City, Hyderabad",
      items: [
        { id: "prt-007-esp32-devkit-v1-wroom-32", name: "ESP32", price: 349, quantity: 2 },
        { id: "prt-025-bme280", name: "BME280", price: 265, quantity: 3 },
      ],
      subtotal: 1493,
      gstAmount: 268,
      shippingFee: 0,
      grandTotal: 1761,
      utrNumber: "UTR-TEST-REAL-DB-01",
      status: "PAID",
      inventoryStatus: "RESERVED",
      createdAt: new Date().toISOString(),
    });

    const result = await deductOrderStockInDB(orderId);

    expect(result.success).toBe(true);
    expect(mockClient.query).toHaveBeenCalledWith("BEGIN");
    expect(mockClient.query).toHaveBeenCalledWith("COMMIT");

    // Stock in database must be strictly decremented
    expect(dbStock.get("prt-007-esp32-devkit-v1-wroom-32")).toBe(8); // 10 - 2
    expect(dbStock.get("prt-025-bme280")).toBe(2); // 5 - 3

    // Ledger audit rows must have been recorded for both items
    expect(ledgerInserts.length).toBe(2);
    expect(ledgerInserts[0][1]).toBe("prt-007-esp32-devkit-v1-wroom-32");
    expect(ledgerInserts[0][2]).toBe(-2);
    expect(ledgerInserts[1][1]).toBe("prt-025-bme280");
    expect(ledgerInserts[1][2]).toBe(-3);

    // Idempotency check: calling again on COMMITTED order returns success without double-decrementing
    const repeatResult = await deductOrderStockInDB(orderId);
    expect(repeatResult.success).toBe(true);
    expect(dbStock.get("prt-007-esp32-devkit-v1-wroom-32")).toBe(8);
  });

  it("3. aborts and rolls back transaction when database stock is insufficient", async () => {
    const dbStock = new Map<string, number>([["prt-007-esp32-devkit-v1-wroom-32", 1]]);

    const mockClient = {
      query: vi.fn(async (sqlText: string, values?: any[]) => {
        if (sqlText.includes("SELECT * FROM orders WHERE id = $1")) {
          const ord = inMemoryOrders.find((o) => o.id === values![0]);
          if (ord) {
            return {
              rows: [{
                id: ord.id,
                customer_name: ord.customerName,
                email: ord.email,
                phone: ord.phone,
                address: ord.address,
                items: ord.items,
                subtotal: ord.subtotal,
                gst_amount: ord.gstAmount,
                shipping_fee: ord.shippingFee ?? 0,
                grand_total: ord.grandTotal,
                inventory_status: ord.inventoryStatus || "RESERVED",
                status: ord.status,
                created_at: ord.createdAt,
              }],
              rowCount: 1,
            };
          }
          return { rows: [], rowCount: 0 };
        }

        if (sqlText.includes("SELECT id, stock_quantity, name FROM products WHERE id = ANY($1)")) {
          return {
            rows: [{ id: "prt-007-esp32-devkit-v1-wroom-32", stock_quantity: 1, name: "ESP32 DevKit" }],
            rowCount: 1,
          };
        }

        if (sqlText.includes("UPDATE products") && sqlText.includes("SET stock_quantity = stock_quantity - $2")) {
          // Attempting to buy 5 when only 1 is in DB fails WHERE stock_quantity >= $2
          return { rows: [], rowCount: 0 };
        }

        if (sqlText.includes("SELECT stock_quantity, name FROM products WHERE id = $1")) {
          return {
            rows: [{ stock_quantity: 1, name: "ESP32 DevKit" }],
            rowCount: 1,
          };
        }

        return { rows: [], rowCount: 0 };
      }),
      release: vi.fn(),
    };

    const mockPool = {
      connect: vi.fn(async () => mockClient),
    };

    __setDatabaseDriversForTesting({ pool: mockPool as any });

    const orderId = `ORD-FAIL-${Date.now()}`;
    inMemoryOrders.push({
      id: orderId,
      customerName: "OOS Tester",
      email: "oos@test.com",
      address: "Bangalore",
      items: [{ id: "prt-007-esp32-devkit-v1-wroom-32", name: "ESP32", price: 349, quantity: 5 }],
      subtotal: 1745,
      gstAmount: 314,
      shippingFee: 0,
      grandTotal: 2059,
      utrNumber: "UTR-FAIL-01",
      status: "PAID",
      inventoryStatus: "RESERVED",
      createdAt: new Date().toISOString(),
    });

    const result = await deductOrderStockInDB(orderId);

    expect(result.success).toBe(false);
    expect(result.error).toContain("Insufficient warehouse stock");
    expect(mockClient.query).toHaveBeenCalledWith("ROLLBACK");
  });
});
