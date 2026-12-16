import { NextResponse } from "next/server";
import { getAdminDbAuditFromDB } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  try {
    const auditData = await getAdminDbAuditFromDB();
    if (!auditData) {
      return NextResponse.json(
        {
          success: false,
          connected: false,
          message: "No Cloudflare D1 DB binding configured in server environment. Running in in-memory mode.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json({
      success: true,
      connected: auditData.connected,
      database: auditData.database,
      timestamp: auditData.timestamp,
      audit: {
        adminCount: auditData.adminUsers.length,
        admins: auditData.adminUsers,
        totalOrders: auditData.totalOrders,
        statusBreakdown: auditData.statusBreakdown,
        totalOrderItems: auditData.orderItemsCount,
        orderColumns: auditData.orderColumns,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Failed to execute database audit queries.",
      },
      { status: 500 }
    );
  }
}
