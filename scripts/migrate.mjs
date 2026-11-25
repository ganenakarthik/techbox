import { neon } from "@neondatabase/serverless";
import * as dotenv from "dotenv";
import fs from "fs";
import path from "path";

// Load environment variables
const envLocalPath = path.resolve(process.cwd(), ".env.local");
const envPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(envLocalPath)) {
  dotenv.config({ path: envLocalPath });
} else if (fs.existsSync(envPath)) {
  dotenv.config({ path: envPath });
}

// Prefer direct/unpooled connection for DDL migrations
const dbUrl = process.argv[2] || process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL || process.env.NEON_DATABASE_URL;

if (!dbUrl) {
  console.error("\x1b[31m[ERROR] No DATABASE_URL or DIRECT_URL provided for migration runner.\x1b[0m");
  console.log("Usage: node scripts/migrate.mjs <DATABASE_URL_DIRECT>");
  process.exit(1);
}

const sql = neon(dbUrl);

async function runMigrations() {
  console.log("\x1b[36m========================================================\x1b[0m");
  console.log("\x1b[36m  PARTSLY DATABASE MIGRATION ENGINE & RELEASE RUNNER    \x1b[0m");
  console.log("\x1b[36m========================================================\x1b[0m\n");

  try {
    // 1. Ensure schema_migrations table exists
    await sql`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(128) PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // 2. Query already applied migrations
    const appliedRows = await sql`SELECT version FROM schema_migrations ORDER BY version;`;
    const appliedSet = new Set(appliedRows.map((r) => r.version));

    // 3. Read migration files
    const migrationsDir = path.resolve(process.cwd(), "src/lib/db/migrations");
    if (!fs.existsSync(migrationsDir)) {
      console.error("\x1b[31m[ERROR] Migrations directory not found:\x1b[0m", migrationsDir);
      process.exit(1);
    }

    const migrationFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith(".sql"))
      .sort();

    console.log(`Discovered ${migrationFiles.length} migration file(s) in repository.\n`);

    let appliedCount = 0;
    for (const file of migrationFiles) {
      if (appliedSet.has(file)) {
        console.log(`  \x1b[32m✔ [ALREADY APPLIED]\x1b[0m ${file}`);
        continue;
      }

      console.log(`  \x1b[33m⚡ [APPLYING]\x1b[0m ${file}...`);
      const filePath = path.join(migrationsDir, file);
      const sqlContent = fs.readFileSync(filePath, "utf-8");

      // Execute migration script
      await (sql as any)(sqlContent);

      // Record applied version
      await sql`INSERT INTO schema_migrations (version) VALUES (${file});`;
      console.log(`  \x1b[32m✔ [SUCCESS]\x1b[0m Applied ${file}`);
      appliedCount++;
    }

    console.log(`\n\x1b[32mMigration release check complete: ${appliedCount} newly applied, ${migrationFiles.length} total active.\x1b[0m\n`);
  } catch (err) {
    console.error("\x1b[31m[CRITICAL MIGRATION ERROR]\x1b[0m", err);
    process.exit(1);
  }
}

runMigrations();
