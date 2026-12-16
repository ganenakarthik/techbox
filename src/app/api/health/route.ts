import { NextResponse } from "next/server";
import { checkDatabaseHealthFromDB } from "@/lib/db";

export async function GET() {
  const startTime = Date.now();
  const health = await checkDatabaseHealthFromDB();
  const dbStatus = health.connected
    ? "connected"
    : health.provider.includes("unconfigured")
      ? "disconnected"
      : "error";

  const totalDurationMs = Date.now() - startTime;
  const isProduction = process.env.NODE_ENV === "production";
  const overallStatus =
    dbStatus === "error" || (isProduction && dbStatus !== "connected") ? "degraded" : "healthy";

  return NextResponse.json(
    {
      status: overallStatus,
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime ? process.uptime() : 0),
      services: {
        api: "operational",
        database: {
          status: dbStatus,
          provider: health.provider,
          latencyMs: health.latencyMs,
        },
      },
      latencyMs: totalDurationMs,
      version: "2.0.0-production",
    },
    { status: overallStatus === "healthy" ? 200 : 503 }
  );
}
