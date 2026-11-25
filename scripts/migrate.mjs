import { neon } from "@neondatabase/serverless";
import pg from "pg";
import * as dotenv from "dotenv";
import fs from "fs";
import path from "path";
import crypto from "crypto";

// Load environment variables
const envLocalPath = path.resolve(process.cwd(), ".env.local");
const envPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

// Prefer direct/unpooled connection for DDL migrations
const dbUrl =
  process.argv[2] ||
  process.env.DIRECT_URL ||
  process.env.DATABASE_URL_UNPOOLED ||
  process.env.DATABASE_URL ||
  process.env.TEST_DATABASE_URL ||
  process.env.NEON_DATABASE_URL;

if (!dbUrl) {
  console.error("\x1b[31m[ERROR] No DATABASE_URL or DIRECT_URL provided for migration runner.\x1b[0m");
  console.log("Usage: node scripts/migrate.mjs <DATABASE_URL_DIRECT>");
  process.exit(1);
}

// Determine driver: use standard pg.Client for standard TCP postgresql:// URLs
// or neon() for serverless HTTP endpoints
const isNeonHttp = dbUrl.includes("neon.tech") && !dbUrl.includes("localhost") && !dbUrl.includes("127.0.0.1");

async function createDbClient(url) {
  if (isNeonHttp) {
    const sql = neon(url);
    return {
      type: "neon",
      query: async (text, params) => sql(text, params),
      acquireLock: async () => {},
      releaseLock: async () => {},
      close: async () => {},
    };
  }

  const client = new pg.Client({ connectionString: url });
  await client.connect();
  return {
    type: "pg",
    client,
    query: async (text, params) => client.query(text, params),
    acquireLock: async () => client.query("SELECT pg_advisory_lock(982347101);"),
    releaseLock: async () => client.query("SELECT pg_advisory_unlock(982347101);"),
    close: async () => client.end(),
  };
}

export function computeFileChecksum(content) {
  // Normalize Windows CRLF to LF so checksum is consistent across OS platforms
  const normalized = content.replace(/\r\n/g, "\n");
  return crypto.createHash("sha256").update(normalized, "utf-8").digest("hex");
}

async function runMigrations() {
  console.log("\x1b[36m========================================================\x1b[0m");
  console.log("\x1b[36m  PARTSLY DATABASE MIGRATION ENGINE & RELEASE RUNNER    \x1b[0m");
  console.log("\x1b[36m========================================================\x1b[0m\n");

  const db = await createDbClient(dbUrl);

  try {
    // 0. Mutual Exclusion Lock: Prevent concurrent migration runner executions
    console.log("Acquiring migration advisory lock...");
    await db.acquireLock();
    console.log("\x1b[32m✔ Migration lock acquired.\x1b[0m\n");

    // 1. Ensure schema_migrations table exists with checksum column
    await db.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(128) PRIMARY KEY,
        checksum VARCHAR(64),
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
    await db.query(`
      ALTER TABLE schema_migrations 
      ADD COLUMN IF NOT EXISTS checksum VARCHAR(64);
    `);

    // 2. Query already applied migrations and checksums
    const appliedRes = await db.query("SELECT version, checksum FROM schema_migrations ORDER BY version;");
    const appliedRows = appliedRes.rows || appliedRes;
    const appliedMap = new Map((appliedRows || []).map((r) => [r.version, r.checksum]));

    // 3. Read migration files and sort numerically
    const migrationsDir = path.resolve(process.cwd(), "src/lib/db/migrations");
    if (!fs.existsSync(migrationsDir)) {
      console.error("\x1b[31m[ERROR] Migrations directory not found:\x1b[0m", migrationsDir);
      process.exit(1);
    }

    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort((a, b) => {
        const numA = parseInt(a.split("_")[0], 10) || 0;
        const numB = parseInt(b.split("_")[0], 10) || 0;
        return numA - numB;
      });

    console.log(`Discovered ${migrationFiles.length} migration file(s) in repository.\n`);

    let appliedCount = 0;
    for (const file of migrationFiles) {
      const filePath = path.join(migrationsDir, file);
      const sqlContent = fs.readFileSync(filePath, "utf-8");
      const currentChecksum = computeFileChecksum(sqlContent);

      if (appliedMap.has(file)) {
        const storedChecksum = appliedMap.get(file);

        if (storedChecksum) {
          if (storedChecksum !== currentChecksum) {
            const errMsg = `CRITICAL INTEGRITY FAILURE: Checksum mismatch for already applied migration "${file}". Stored checksum: ${storedChecksum}, Current file checksum: ${currentChecksum}. Migration files must be immutable once applied.`;
            console.error(`\x1b[31m[FAILED]\x1b[0m ${errMsg}`);
            throw new Error(errMsg);
          }
          console.log(`  \x1b[32m✔ [ALREADY APPLIED & VERIFIED]\x1b[0m ${file} (${currentChecksum.substring(0, 12)}...)`);
        } else {
          // Graceful backfill for legacy rows applied before checksum tracking
          await db.query("UPDATE schema_migrations SET checksum = $1 WHERE version = $2;", [currentChecksum, file]);
          console.log(`  \x1b[33m✔ [CHECKSUM BACKFILLED]\x1b[0m ${file} (${currentChecksum.substring(0, 12)}...)`);
        }
        continue;
      }

      console.log(`  \x1b[33m⚡ [APPLYING]\x1b[0m ${file}...`);

      // Execute migration and record history atomically inside a transaction
      try {
        await db.query("BEGIN;");
        await db.query(sqlContent);
        await db.query("INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2);", [file, currentChecksum]);
        await db.query("COMMIT;");
        console.log(`  \x1b[32m✔ [SUCCESS]\x1b[0m Applied ${file} (${currentChecksum.substring(0, 12)}...)`);
        appliedCount++;
      } catch (migrationErr) {
        await db.query("ROLLBACK;").catch(() => {});
        console.error(`\x1b[31m[FAILED]\x1b[0m Migration ${file} failed and was rolled back.`);
        throw migrationErr;
      }
    }

    console.log(`\n\x1b[32mMigration release check complete: ${appliedCount} newly applied, ${migrationFiles.length} total active.\x1b[0m\n`);
  } catch (err) {
    console.error("\x1b[31m[CRITICAL MIGRATION ERROR]\x1b[0m", err.message || err);
    process.exit(1);
  } finally {
    await db.releaseLock().catch(() => {});
    await db.close().catch(() => {});
  }
}

// Only execute directly when invoked via CLI, not when imported as a module in tests
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"))) {
  runMigrations();
} else if (process.argv[1] && process.argv[1].endsWith("migrate.mjs")) {
  runMigrations();
}

export { runMigrations };
