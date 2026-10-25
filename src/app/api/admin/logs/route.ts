import { NextResponse } from "next/server";
import { securityLogsLedger } from "@/lib/security";
import { inMemoryUsers } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";

export async function GET(req: Request) {
  // SECURITY FIX: Enforce true verified admin session.
  // REMOVED: ?adminEmail= and x-admin-email spoofable checks.
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    success: true,
    logs: securityLogsLedger,
    usersCount: inMemoryUsers.length,
    usersList: inMemoryUsers.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      createdAt: u.createdAt,
    })),
  });
}
