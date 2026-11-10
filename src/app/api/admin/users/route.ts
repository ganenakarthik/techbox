import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getUsersFromDB } from "@/lib/neon";

export async function GET(req: Request) {
  // SECURITY FIX: Enforce true verified admin session.
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  const url = new URL(req.url);
  const page = Math.max(1, parseInt(url.searchParams.get("page") || "1", 10));
  const limit = Math.min(100, Math.max(1, parseInt(url.searchParams.get("limit") || "20", 10)));
  const search = url.searchParams.get("search") || "";
  const role = url.searchParams.get("role") || "";

  const result = await getUsersFromDB({ page, limit, search, role });

  return NextResponse.json({
    success: true,
    ...result,
  });
}
