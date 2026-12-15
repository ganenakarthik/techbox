import { NextResponse } from "next/server";
import { checkDatabaseHealthFromDB, isD1Available } from "@/lib/db";

export async function GET() {
  const isProd = process.env.NODE_ENV === "production";
  let dbReady = false;

  const d1Configured = await isD1Available();
  if (d1Configured) {
    const health = await checkDatabaseHealthFromDB();
    dbReady = health.connected;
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
