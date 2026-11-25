import { NextResponse } from "next/server";
import { sql, pool } from "@/lib/neon";

export async function GET() {
  const isProd = process.env.NODE_ENV === "production";
  let dbReady = false;

  if (pool) {
    try {
      const client = await pool.connect();
      try {
        await client.query("SELECT 1");
        dbReady = true;
      } finally {
        client.release();
      }
    } catch {
      dbReady = false;
    }
  } else if (sql) {
    try {
      await (typeof (sql as any).query === "function"
        ? (sql as any).query("SELECT 1")
        : (sql as any)`SELECT 1`);
      dbReady = true;
    } catch {
      dbReady = false;
    }
  } else {
    // In dev/test environments without DB configured, memory backend is permitted
    // In production, database connectivity is strictly mandatory for readiness
    dbReady = !isProd;
  }

  if (!dbReady) {
    return NextResponse.json(
      {
        status: "not_ready",
        timestamp: new Date().toISOString(),
        message: "Critical service dependencies unavailable",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({
    status: "ready",
    timestamp: new Date().toISOString(),
  });
}
