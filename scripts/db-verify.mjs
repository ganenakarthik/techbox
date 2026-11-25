import { neon } from "@neondatabase/serverless";
import pg from "pg";
import * as dotenv from "dotenv";
import fs from "fs";
import path from "path";

// Load local .env or .env.local if present
const envLocalPath = path.resolve(process.cwd(), ".env.local");
const envPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

const dbUrl = process.argv[2] || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;

if (!dbUrl) {
  console.error("\x1b[31m[ERROR] No DATABASE_URL provided.\x1b[0m");
  console.log("Usage: node scripts/db-verify.mjs <DATABASE_URL>");
  console.log("Or set DATABASE_URL in your .env.local file.");
  process.exit(1);
}

const isNeonHttp = dbUrl.includes("neon.tech") && !dbUrl.includes("localhost") && !dbUrl.includes("127.0.0.1");

async function runVerification() {
  console.log("\x1b[36m========================================================\x1b[0m");
  console.log("\x1b[36m  PARTSLY DATABASE VERIFICATION & AUDIT RUNNER        \x1b[0m");
  console.log("\x1b[36m========================================================\x1b[0m\n");

  let queryFn;
  let closeFn = async () => {};

  if (isNeonHttp) {
    const sql = neon(dbUrl);
    queryFn = async (text, params) => sql(text, params);
  } else {
    const client = new pg.Client({ connectionString: dbUrl });
    await client.connect();
    queryFn = async (text, params) => {
      const res = await client.query(text, params);
      return res.rows;
    };
    closeFn = async () => client.end();
  }

  try {
    // 1. Check Connectivity
    console.log("Connecting to PostgreSQL...");
    const timeRes = await queryFn("SELECT NOW() as current_time, current_database() as db_name;");
    console.log(`\x1b[32m✔ Connected successfully to database:\x1b[0m ${timeRes[0].db_name} (Time: ${timeRes[0].current_time})\n`);

    // 2. Query Admins
    console.log("\x1b[33m[QUERY 1] Checking Admin Users (role = 'admin'):\x1b[0m");
    const adminUsers = await queryFn(`
      SELECT id, email, phone, role, created_at 
      FROM users 
      WHERE role = 'admin';
    `);
    console.table(adminUsers);

    if (adminUsers.length === 0) {
      console.warn("\x1b[33m⚠ No admin user found in database. Seed admin will be created upon first login.\x1b[0m\n");
    } else {
      console.log(`\x1b[32m✔ Found ${adminUsers.length} admin account(s).\x1b[0m\n`);
    }

    // 3. Query Orders Count
    console.log("\x1b[33m[QUERY 2] Checking Orders Count & Status Breakdown:\x1b[0m");
    const orderCountRes = await queryFn("SELECT count(*)::int AS total_orders FROM orders;");
    console.log(`Total Orders in Database: \x1b[32m${orderCountRes[0].total_orders}\x1b[0m`);

    const orderStatusRes = await queryFn(`
      SELECT status, count(*)::int AS count 
      FROM orders 
      GROUP BY status;
    `);
    if (orderStatusRes.length > 0) {
      console.table(orderStatusRes);
    } else {
      console.log("No orders placed yet in database.");
    }
    console.log();

    // 4. Query Order Items Count
    console.log("\x1b[33m[QUERY 3] Checking Order Items Table:\x1b[0m");
    try {
      const orderItemsCount = await queryFn("SELECT count(*)::int AS total_items FROM order_items;");
      console.log(`Total Relational Order Items: \x1b[32m${orderItemsCount[0].total_items}\x1b[0m\n`);
    } catch {
      console.warn("order_items table does not exist or has not been initialized yet.\n");
    }

    // 5. Verify Table Columns on Orders
    console.log("\x1b[33m[QUERY 4] Verifying Orders Table Columns:\x1b[0m");
    const columns = await queryFn(`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'orders'
      ORDER BY ordinal_position;
    `);
    console.table(columns.map(c => ({ Column: c.column_name, Type: c.data_type, Nullable: c.is_nullable })));

    console.log("\x1b[32m✔ Database verification completed successfully!\x1b[0m\n");
  } catch (err) {
    console.error("\x1b[31m[VERIFICATION FAILED]\x1b[0m", err);
    process.exit(1);
  } finally {
    await closeFn().catch(() => {});
  }
}

runVerification();
