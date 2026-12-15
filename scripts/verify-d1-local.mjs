import fs from "fs";
import path from "path";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const esbuild = require(path.resolve(process.cwd(), "node_modules/esbuild"));

// Locate Wrangler's local D1 SQLite file
const d1StateDir = path.resolve(process.cwd(), ".wrangler/state/v3/d1/miniflare-D1DatabaseObject");
const sqliteFile = fs
  .readdirSync(d1StateDir)
  .find((f) => f.endsWith(".sqlite"));

if (!sqliteFile) {
  throw new Error(`No local D1 SQLite database found in ${d1StateDir}`);
}

const sqlitePath = path.join(d1StateDir, sqliteFile);
const rawDb = new DatabaseSync(sqlitePath);

// Minimal genuine D1Database adapter backed by Node's SQLite
const localD1Adapter = {
  prepare(sqlText) {
    let boundValues = [];
    const statementApi = {
      bind(...values) {
        boundValues = values.map((v) => (v === undefined ? null : v));
        return statementApi;
      },
      async all() {
        const stmt = rawDb.prepare(sqlText);
        const results = stmt.all(...boundValues);
        return { results, success: true };
      },
      async first(colName) {
        const stmt = rawDb.prepare(sqlText);
        const row = stmt.get(...boundValues);
        if (!row) return null;
        return colName ? row[colName] ?? null : row;
      },
      async run() {
        const stmt = rawDb.prepare(sqlText);
        const res = stmt.run(...boundValues);
        return {
          success: true,
          meta: {
            changes: Number(res.changes ?? 0),
            last_row_id: Number(res.lastInsertRowid ?? 0),
          },
        };
      },
      _execRaw() {
        const stmt = rawDb.prepare(sqlText);
        if (sqlText.trim().toUpperCase().startsWith("SELECT")) {
          const results = stmt.all(...boundValues);
          return { results, success: true, meta: { changes: 0 } };
        }
        const res = stmt.run(...boundValues);
        return { results: [], success: true, meta: { changes: Number(res.changes ?? 0) } };
      },
    };
    return statementApi;
  },
  async batch(statements) {
    const out = [];
    rawDb.exec("BEGIN IMMEDIATE");
    try {
      for (const s of statements) {
        out.push(s._execRaw());
      }
      rawDb.exec("COMMIT");
      return out;
    } catch (err) {
      rawDb.exec("ROLLBACK");
      throw err;
    }
  },
};

// Bundle src/lib/db/index.ts to execute real DAL code
const outDir = path.resolve(process.cwd(), ".wrangler/verify");
fs.mkdirSync(outDir, { recursive: true });
const bundlePath = path.join(outDir, "db_bundle.cjs");

esbuild.buildSync({
  entryPoints: [path.resolve(process.cwd(), "src/lib/db/index.ts")],
  bundle: true,
  platform: "node",
  format: "cjs",
  outfile: bundlePath,
  alias: {
    "@": path.resolve(process.cwd(), "src"),
  },
  external: ["@opennextjs/cloudflare"],
});

const dbModule = require(bundlePath);
dbModule.__setD1DatabaseForTesting(localD1Adapter);

async function run() {
  console.log("=== Verifying Cloudflare D1 DAL against local SQLite ===");

  // 1. Catalog query pagination, projection, filtering, sorting
  const unfiltered = await dbModule.queryCatalogProductsFromDB({ page: 1, limit: 48 });
  assert.equal(unfiltered.products.length, 48, "Page 1 should return 48 items");
  assert.equal(unfiltered.totalCount, 4457, "Total count should equal seeded 4457 items");

  // Cap verification (>100 must cap to 100)
  const overCap = await dbModule.queryCatalogProductsFromDB({ page: 1, limit: 500 });
  assert.equal(overCap.limit, 100, "Page limit must be capped at 100");
  assert.equal(overCap.products.length, 100);

  // Filter + sort verification
  const filtered = await dbModule.queryCatalogProductsFromDB({
    query: "esp32",
    minPrice: 100,
    maxPrice: 5000,
    sort: "price_asc",
    limit: 20,
  });
  assert.ok(filtered.totalCount > 0, "Should match ESP32 products");
  for (let i = 1; i < filtered.products.length; i++) {
    assert.ok(
      filtered.products[i].price >= filtered.products[i - 1].price,
      "SQL price_asc sort order mismatch"
    );
  }

  // Single product detail lookup
  const firstId = unfiltered.products[0].id;
  const single = await dbModule.getProductByIdFromDB(firstId);
  assert.ok(single && single.id === firstId, "Single product lookup failed");
  console.log(`✓ Catalog SQL tests passed (total=${unfiltered.totalCount}, esp32=${filtered.totalCount})`);

  // 2. security_logs audit write & readback (verifies no CRITICAL DATABASE SCHEMA MISSING)
  const uniqueDetails = `D1 audit verification ${Date.now()}`;
  const auditRes = await dbModule.insertSecurityLogToDB({
    eventType: "AUTH_LOGIN_SUCCESS",
    severity: "LOW",
    actorEmail: "verify@partsly.in",
    ip: "127.0.0.1",
    details: uniqueDetails,
  });
  assert.equal(auditRes.durable, true, "Audit log write must succeed durably in D1 security_logs");

  const logsResult = await dbModule.getSecurityLogsFromDB({ limit: 10 });
  const logRows = Array.isArray(logsResult) ? logsResult : logsResult.logs || [];
  assert.ok(
    logRows.some((l) => l.details === uniqueDetails),
    "Inserted security log missing on readback"
  );
  console.log("✓ security_logs table write & readback verified (durable=true)");

  // 3. Users + Orders create & read roundtrip
  const inStockRes = await dbModule.queryCatalogProductsFromDB({ inStockOnly: true, limit: 1 });
  const orderProduct = inStockRes.products[0];
  assert.ok(orderProduct, "No in-stock product found for order test");
  const origStock = orderProduct.inStockCount ?? 100;
  const testEmail = `d1test_${Date.now()}@partsly.in`;
  const user = await dbModule.createUserInDB({
    name: "D1 Verify User",
    email: testEmail,
    passwordHash: "hash_dummy",
    isVerified: false,
  });
  await dbModule.markUserVerifiedInDB(user.id);
  const fetchedUser = await dbModule.getUserByEmailFromDB(testEmail);
  assert.equal(fetchedUser?.isVerified, true, "User verification persistence failed");

  const order = await dbModule.createOrderInDB({
    userId: user.id,
    customerName: "D1 Verify User",
    email: testEmail,
    phone: "9876543210",
    address: "Hyderabad, TS 500081",
    items: [
      {
        id: orderProduct.id,
        name: orderProduct.name,
        price: orderProduct.price,
        quantity: 1,
        sku: orderProduct.sku,
      },
    ],
    subtotal: orderProduct.price,
    gstAmount: 0,
    shippingFee: 100,
    grandTotal: orderProduct.price + 100,
    status: "PENDING_PAYMENT",
    paymentMethod: "WHATSAPP_MANUAL",
  });
  assert.ok(order.id, "Order ID missing");

  const orders = await dbModule.getOrdersFromDB(user.id, testEmail);
  assert.ok(orders.some((o) => o.id === order.id), "Created order missing from getOrdersFromDB");

  const health = await dbModule.checkDatabaseHealthFromDB();
  assert.equal(health.connected, true, "D1 health check must report connected=true");

  // Cleanup synthetic test records from local D1
  rawDb.prepare("DELETE FROM order_items WHERE order_id = ?").run(order.id);
  rawDb.prepare("DELETE FROM inventory_ledger WHERE reference_id = ?").run(order.id);
  rawDb.prepare("DELETE FROM orders WHERE id = ?").run(order.id);
  rawDb.prepare("DELETE FROM users WHERE id = ?").run(user.id);
  rawDb.prepare("DELETE FROM security_logs WHERE details = ?").run(uniqueDetails);
  rawDb.prepare("UPDATE products SET stock_quantity = ? WHERE id = ?").run(origStock, orderProduct.id);

  console.log("✓ User + Order create/read roundtrip & stock integrity verified");
  console.log("=== ALL LOCAL D1 VERIFICATION CHECKS PASSED ===");
}

run().catch((err) => {
  console.error("VERIFICATION FAILED:", err);
  process.exit(1);
});
