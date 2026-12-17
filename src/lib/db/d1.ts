import { getCloudflareContext } from "@opennextjs/cloudflare";

export type D1BindValue = string | number | null | Uint8Array;

export interface D1PreparedStatementLike {
  bind(...values: D1BindValue[]): D1PreparedStatementLike;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[]; success?: boolean }>;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run(): Promise<{ success?: boolean; meta?: { changes?: number; last_row_id?: number } }>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatementLike[]): Promise<Array<{ results?: T[]; success?: boolean; meta?: { changes?: number } }>>;
}

let testD1Override: D1DatabaseLike | null = null;

/**
 * Inject a D1 database instance (or mock) in automated unit/integration tests.
 */
export function __setD1DatabaseForTesting(db: D1DatabaseLike | null): void {
  if (process.env.NODE_ENV === "production") {
    throw new Error("SECURITY VIOLATION: __setD1DatabaseForTesting cannot be called in production.");
  }
  testD1Override = db;
}

/**
 * Resolve the Cloudflare D1 `DB` binding from OpenNext Cloudflare context.
 * Returns null when executing offline in unit tests or build-time static analysis without Wrangler dev.
 */
export async function getD1(): Promise<D1DatabaseLike | null> {
  if (testD1Override) return testD1Override;
  const g = globalThis as any;
  if (g.__D1_TEST_DB__) return g.__D1_TEST_DB__ as D1DatabaseLike;

  // 1. Fast synchronous lookup from active OpenNext/Cloudflare AsyncLocalStorage context.
  // Checking sync first avoids triggering getCloudflareContextFromWrangler() in production Workers.
  try {
    const ctx = getCloudflareContext();
    const env = ctx?.env as unknown as Record<string, unknown> | undefined;
    if (env && env.DB && typeof (env.DB as D1DatabaseLike).prepare === "function") {
      return env.DB as D1DatabaseLike;
    }
  } catch {
    // Context not available synchronously; only attempt async Wrangler bridge outside production.
  }

  if (process.env.NODE_ENV !== "production") {
    try {
      const ctx = await getCloudflareContext({ async: true });
      const env = ctx?.env as unknown as Record<string, unknown> | undefined;
      if (env && env.DB && typeof (env.DB as D1DatabaseLike).prepare === "function") {
        return env.DB as D1DatabaseLike;
      }
    } catch {
      // Not running inside Cloudflare / OpenNext dev context
    }
  }
  return null;
}

export async function isD1Available(): Promise<boolean> {
  return Boolean(await getD1());
}

export async function d1All<T = Record<string, unknown>>(
  sql: string,
  params: D1BindValue[] = []
): Promise<T[]> {
  const db = await getD1();
  if (!db) throw new Error("D1_UNAVAILABLE");
  const stmt = db.prepare(sql);
  const bound = params.length > 0 ? stmt.bind(...params) : stmt;
  const res = await bound.all<T>();
  return res.results || [];
}

export async function d1First<T = Record<string, unknown>>(
  sql: string,
  params: D1BindValue[] = []
): Promise<T | null> {
  const db = await getD1();
  if (!db) throw new Error("D1_UNAVAILABLE");
  const stmt = db.prepare(sql);
  const bound = params.length > 0 ? stmt.bind(...params) : stmt;
  return (await bound.first<T>()) || null;
}

export async function d1Run(
  sql: string,
  params: D1BindValue[] = []
): Promise<{ changes: number }> {
  const db = await getD1();
  if (!db) throw new Error("D1_UNAVAILABLE");
  const stmt = db.prepare(sql);
  const bound = params.length > 0 ? stmt.bind(...params) : stmt;
  const res = await bound.run();
  return { changes: Number(res.meta?.changes ?? 0) };
}

export async function d1Batch(
  statements: Array<{ sql: string; params?: D1BindValue[] }>
): Promise<Array<{ results?: Record<string, unknown>[]; changes: number }>> {
  const db = await getD1();
  if (!db) throw new Error("D1_UNAVAILABLE");
  if (statements.length === 0) return [];
  const prepared = statements.map(({ sql, params = [] }) => {
    const stmt = db.prepare(sql);
    return params.length > 0 ? stmt.bind(...params) : stmt;
  });
  const results = await db.batch(prepared);
  return results.map((r) => ({
    results: r.results,
    changes: Number(r.meta?.changes ?? 0),
  }));
}
