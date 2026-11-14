/**
 * Database Seeder: Products & Hardware Components Catalog
 *
 * Seeds all 228 verified manufacturer SKUs from COMPONENTS_CATALOG
 * into the PostgreSQL database `products` table with idempotent UPSERTs.
 *
 * Usage:
 *   node --experimental-strip-types scripts/seed-products.mjs
 *   node --experimental-strip-types scripts/seed-products.mjs postgresql://user:pass@host/db
 */

import { Pool as PgPool } from "pg";
import { neon } from "@neondatabase/serverless";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// 1. Load environment variables from .env.local or .env
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");
const envLocalPath = path.resolve(rootDir, ".env.local");
const envPath = path.resolve(rootDir, ".env");

function loadEnvFile(filePath) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx > 0) {
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!process.env[key]) {
          process.env[key] = val;
        }
      }
    }
  }
}

loadEnvFile(envLocalPath);
loadEnvFile(envPath);

const dbUrl =
  process.argv[2] ||
  process.env.DATABASE_URL ||
  process.env.NEON_DATABASE_URL ||
  process.env.TEST_DATABASE_URL;

async function run() {
  console.log("\x1b[36m========================================================\x1b[0m");
  console.log("\x1b[36m   PARTSLY DATABASE CATALOG SEEDER (228 VERIFIED SKUs)  \x1b[0m");
  console.log("\x1b[36m========================================================\x1b[0m\n");

  // Dynamically load the authoritative catalog
  const { COMPONENTS_CATALOG } = await import("../src/data/componentsCatalog.ts");
  console.log(`[CATALOG] Loaded ${COMPONENTS_CATALOG.length} authoritative SKUs from source repository.`);

  if (!dbUrl) {
    console.log("\x1b[33m[INFO] No DATABASE_URL or NEON_DATABASE_URL found in environment.\x1b[0m");
    console.log("Verified catalog items in memory. To seed a live database, provide DATABASE_URL in .env.local or as an argument.");
    process.exit(0);
  }

  const isNeon = dbUrl.includes("neon.tech") || dbUrl.includes(".neon.");
  console.log(`[DATABASE] Target driver: ${isNeon ? "Neon Serverless" : "Standard PostgreSQL (pg.Pool)"}`);

  const pool = new PgPool({ connectionString: dbUrl });
  const client = await pool.connect();

  try {
    console.log("[DATABASE] Ensuring database schema and constraints...");

    // 1. Ensure Table Exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id VARCHAR(64) PRIMARY KEY,
        slug VARCHAR(255) UNIQUE NOT NULL,
        name VARCHAR(255) NOT NULL,
        category_name VARCHAR(128) NOT NULL,
        manufacturer VARCHAR(128) NOT NULL,
        sku VARCHAR(64) UNIQUE NOT NULL,
        hsn_code VARCHAR(16) NOT NULL DEFAULT '85423100',
        price NUMERIC(10, 2) NOT NULL,
        original_price NUMERIC(10, 2) NOT NULL,
        badge VARCHAR(64),
        stock_status VARCHAR(32) NOT NULL DEFAULT 'In Stock',
        stock_quantity INT NOT NULL DEFAULT 100,
        min_stock_alert INT NOT NULL DEFAULT 10,
        specs TEXT NOT NULL,
        tech_specs JSONB NOT NULL DEFAULT '{}',
        whats_included JSONB NOT NULL DEFAULT '[]',
        compatible_with JSONB NOT NULL DEFAULT '[]',
        description TEXT NOT NULL,
        image TEXT NOT NULL,
        images JSONB NOT NULL DEFAULT '[]',
        datasheet_url TEXT,
        rating NUMERIC(3, 2) NOT NULL DEFAULT 4.9,
        review_count INT NOT NULL DEFAULT 0,
        status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure non-negative stock constraint
    await client.query(`
      DO $$
      BEGIN
        IF NOT EXISTS (
          SELECT 1 FROM pg_constraint WHERE conname = 'chk_products_stock_non_negative'
        ) THEN
          ALTER TABLE products ADD CONSTRAINT chk_products_stock_non_negative CHECK (stock_quantity >= 0);
        END IF;
      END $$;
    `);

    // Ensure inventory ledger exists
    await client.query(`
      CREATE TABLE IF NOT EXISTS inventory_ledger (
        id VARCHAR(64) PRIMARY KEY,
        product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
        change_qty INT NOT NULL,
        reference_type VARCHAR(32) NOT NULL,
        reference_id VARCHAR(64),
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log(`[SEEDING] Upserting ${COMPONENTS_CATALOG.length} SKUs into 'products' table...`);
    await client.query("BEGIN");

    let inserted = 0;
    let updated = 0;

    const upsertQuery = `
      INSERT INTO products (
        id, slug, name, category_name, manufacturer, sku, hsn_code,
        price, original_price, badge, stock_status, stock_quantity,
        min_stock_alert, specs, tech_specs, whats_included, compatible_with,
        description, image, images, datasheet_url, rating, review_count, status, updated_at
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, now()
      )
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        category_name = EXCLUDED.category_name,
        manufacturer = EXCLUDED.manufacturer,
        sku = EXCLUDED.sku,
        price = EXCLUDED.price,
        original_price = EXCLUDED.original_price,
        stock_status = EXCLUDED.stock_status,
        stock_quantity = EXCLUDED.stock_quantity,
        specs = EXCLUDED.specs,
        tech_specs = EXCLUDED.tech_specs,
        whats_included = EXCLUDED.whats_included,
        compatible_with = EXCLUDED.compatible_with,
        description = EXCLUDED.description,
        image = EXCLUDED.image,
        datasheet_url = EXCLUDED.datasheet_url,
        updated_at = now()
      RETURNING (xmax = 0) AS is_insert;
    `;

    for (const prod of COMPONENTS_CATALOG) {
      const slug = prod.id;
      const techSpecs = JSON.stringify(prod.techSpecs || {});
      const whatsIncluded = JSON.stringify(prod.whatsIncluded || []);
      const compatibleWith = JSON.stringify(prod.compatibleWith || []);
      const images = JSON.stringify([prod.image]);
      const stockQty = prod.inStockCount ?? 100;
      const stockStatus = prod.stock || (stockQty > 0 ? "In Stock" : "Out of Stock");

      const values = [
        prod.id,
        slug,
        prod.name,
        prod.category,
        prod.manufacturer,
        prod.sku,
        "85423100",
        prod.price,
        prod.originalPrice || prod.price,
        prod.badge || null,
        stockStatus,
        stockQty,
        10,
        prod.specs,
        techSpecs,
        whatsIncluded,
        compatibleWith,
        prod.description,
        prod.image,
        images,
        prod.datasheetUrl || null,
        prod.rating || 4.9,
        prod.reviewCount || 0,
        "ACTIVE",
      ];

      const res = await client.query(upsertQuery, values);
      if (res.rows && res.rows[0]?.is_insert) {
        inserted++;
      } else {
        updated++;
      }
    }

    await client.query("COMMIT");

    const countRes = await client.query("SELECT COUNT(*)::int AS count FROM products");
    const totalCount = countRes.rows[0].count;

    console.log("\x1b[32m✔ Database Seeding Complete!\x1b[0m");
    console.log(`- Inserted new rows: ${inserted}`);
    console.log(`- Updated existing rows: ${updated}`);
    console.log(`- Total products in database: ${totalCount}`);

    process.exit(0);
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    console.error("\x1b[31m[ERROR] Seeding failed:\x1b[0m", err);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
