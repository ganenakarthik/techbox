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

  return NextResponse.json({
    status: dbStatus === "error" ? "degraded" : "healthy",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.floor(process.uptime ? process.uptime() : 0),
    services: {
      api: "operational",
      database: {
        status: dbStatus,
        latencyMs: dbLatencyMs,
        provider: "Neon PostgreSQL",
      },
    },
    latencyMs: totalDurationMs,
    version: "2.0.0-production",
  });
}
