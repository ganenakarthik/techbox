import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";

export async function GET() {
  const startTime = Date.now();
  let dbStatus = "disconnected";
  let dbLatencyMs = -1;

  if (sql) {
    try {
      const dbStart = Date.now();
      await sql`SELECT 1`;
      dbLatencyMs = Date.now() - dbStart;
      dbStatus = "connected";
    } catch {
      dbStatus = "error";
    }
  }

  const totalDurationMs = Date.now() - startTime;
  const isProduction = process.env.NODE_ENV === "production";
  const overallStatus = dbStatus === "error" || (isProduction && dbStatus !== "connected") ? "degraded" : "healthy";

  return NextResponse.json(
    {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime ? process.uptime() : 0),
      services: {
        api: "operational",
        database: {
          status: dbStatus,
          provider: "Neon PostgreSQL",
          latencyMs: dbLatencyMs,
        },
      },
      latencyMs: totalDurationMs,
      version: "2.0.0-production",
    },
    { status: overallStatus === "healthy" ? 200 : 503 }
  );
}
