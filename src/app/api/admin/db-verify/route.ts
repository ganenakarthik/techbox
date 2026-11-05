import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  // Guard with verified admin check
  const { session, errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  if (!sql) {
    return NextResponse.json(
      {
        success: false,
        connected: false,
        message: "No DATABASE_URL configured in server environment. Running in in-memory mode.",
      },
      { status: 503 }
    );
  }

  try {
    // 1. Connectivity Check
    const [dbInfo] = await sql`
      SELECT NOW() as current_time, current_database() as db_name, version() as pg_version;
    `;

    // 2. Query Admin Users (Role = 'admin')
    const adminUsers = await sql`
      SELECT id, email, phone, role, created_at
      FROM users 
      WHERE role = 'admin'
      ORDER BY created_at ASC;
    `;

    // 3. Orders Count & Status Breakdown
    const [orderCountRow] = await sql`
      SELECT count(*)::int AS total_orders FROM orders;
    `;

    const statusBreakdown = await sql`
      SELECT status, count(*)::int AS count 
      FROM orders 
      GROUP BY status
      ORDER BY count DESC;
    `;

    // 4. Order Items Count
    let orderItemsCount = 0;
    try {
      const [orderItemsRow] = await sql`
        SELECT count(*)::int AS total_items FROM order_items;
      `;
      orderItemsCount = orderItemsRow?.total_items || 0;
    } catch {
      // order_items table might not be initialized yet
    }

    // 5. Orders Schema Columns
    const orderColumns = await sql`
      SELECT column_name, data_type, is_nullable
      FROM information_schema.columns 
      WHERE table_name = 'orders'
      ORDER BY ordinal_position;
    `;

    return NextResponse.json({
      success: true,
      connected: true,
      database: dbInfo.db_name,
      timestamp: dbInfo.current_time,
      audit: {
        adminCount: adminUsers.length,
        admins: adminUsers,
        totalOrders: orderCountRow?.total_orders || 0,
        statusBreakdown,
        totalOrderItems: orderItemsCount,
        orderColumns: orderColumns.map((c) => ({
          name: c.column_name,
          type: c.data_type,
          nullable: c.is_nullable,
        })),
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
