import { NextResponse } from "next/server";
import { createSupportEnquiryInDB } from "@/lib/db/supportEnquiries";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : null;
    const order_id = typeof body.order_id === "string" ? body.order_id.trim() : null;
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const subject = typeof body.subject === "string" ? body.subject.trim() : category;
    const message = typeof body.message === "string" ? body.message.trim() : "";

    if (!name || !email || !category || !message) {
      return NextResponse.json(
        {
          success: false,
          message: "name, email, category, and message are required.",
        },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { success: false, message: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const enquiry = await createSupportEnquiryInDB({
      name,
      email,
      phone,
      order_id,
      category,
      subject,
      message,
    });

    return NextResponse.json(
      {
        success: true,
        ticket_id: enquiry.ticket_id,
        enquiry,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json(
      {
        success: false,
        message: err?.message || "Failed to create support enquiry.",
      },
      { status: 500 }
    );
  }
}

