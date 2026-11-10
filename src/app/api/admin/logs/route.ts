import { NextResponse } from "next/server";
import { getSecurityLogsFromDB, getUsersFromDB } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  // SECURITY FIX: Enforce true verified admin session.
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "50", 10)));
  const eventType = url.searchParams.get("eventType") || "";
  const severity = url.searchParams.get("severity") || "";
  const actorEmail = url.searchParams.get("actorEmail") || "";
  const search = url.searchParams.get("search") || "";

  const [logsResult, usersResult] = await Promise.all([
    getSecurityLogsFromDB({ page, limit, eventType, severity, actorEmail, search }),
    getUsersFromDB({ page: 1, limit: 100 }),
  ]);

  return NextResponse.json({
    success: true,
    ...logsResult,
    usersCount: usersResult.totalCount,
    usersList: usersResult.users,
  });
}
