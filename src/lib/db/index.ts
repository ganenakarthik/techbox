import crypto from "crypto";
import { __setD1DatabaseForTesting, getD1, isD1Available } from "./d1";

export * from "./types";
export * from "./state";
export * from "./catalog";
export * from "./users";
export * from "./orders";
export * from "./audit";
export * from "./support";
export * from "./reviews";
export { __setD1DatabaseForTesting, getD1, isD1Available };

export let sql: any = null;
export let pool: any = null;

export function __setDatabaseDriversForTesting(drivers: { pool?: any; sql?: any }) {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SECURITY VIOLATION: __setDatabaseDriversForTesting cannot be called in production.");
  }
  if ("pool" in drivers) pool = drivers.pool;
  if ("sql" in drivers) sql = drivers.sql;
}

export async function ensureDatabaseSchema(): Promise<void> {
  // Schema is managed via Wrangler D1 migrations (migrations/0001_init.sql).
}

export function computeAuthSignature(payload: string): string {
  const secret =
    process.env.INTERNAL_AUTH_SECRET ||
    process.env.SESSION_SECRET ||
    "partsly_secure_kernel_secret_2026_test_only";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export async function withTenantContext<T>(
  userId: string,
  callback: (client: any) => Promise<T>
): Promise<T> {
  if (!pool) throw new Error("Legacy pool context unavailable under Cloudflare D1.");
  const client = await pool.connect();
  try {
    return await callback(client);
  } finally {
    client.release();
  }
}

export async function withAdminContext<T>(callback: (client: any) => Promise<T>): Promise<T> {
  if (!pool) throw new Error("Legacy pool context unavailable under Cloudflare D1.");
  const client = await pool.connect();
  try {
    return await callback(client);
  } finally {
    client.release();
  }
}

export async function withServiceContext<T>(callback: (client: any) => Promise<T>): Promise<T> {
  if (!pool) throw new Error("Legacy pool context unavailable under Cloudflare D1.");
  const client = await pool.connect();
  try {
    return await callback(client);
  } finally {
    client.release();
  }
}
