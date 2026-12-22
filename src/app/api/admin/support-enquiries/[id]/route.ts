import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { updateSupportEnquiryInDB } from "@/lib/db/supportEnquiries";

export const dynamic = "force-dynamic";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdmin(req);
  if (errorResponse) return errorResponse;

  try {
    const { id } = await context.params;
    const body = await req.json();
    const status = typeof body.status === "string" ? body.status.trim() : undefined;
    const admin_notes =
      typeof body.admin_notes === "string"
        ? body.admin_notes.trim()
        : body.admin_notes === null
        ? null
        : undefined;

    if (!status && admin_notes === undefined) {
      return NextResponse.json(
        { success: false, message: "status or admin_notes is required." },
        { status: 400 }
      );
    }

    const updated = await updateSupportEnquiryInDB(id, {
      status,
      admin_notes,
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, message: "Support enquiry not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      enquiry: updated,
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Failed to update support enquiry.",
      },
      { status: 500 }
    );
  }
}

