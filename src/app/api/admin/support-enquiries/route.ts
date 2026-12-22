import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getSupportEnquiriesFromDB } from "@/lib/db/supportEnquiries";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  try {
    const enquiries = await getSupportEnquiriesFromDB();
    return NextResponse.json({
      success: true,
      enquiries,
      total: enquiries.length,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Failed to fetch support enquiries.",
      },
      { status: 500 }
    );
  }
}

