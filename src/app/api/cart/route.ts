import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getUserCartFromDB, saveUserCartToDB } from "@/lib/neon";

export const dynamic = "force-dynamic";

/**
 * GET /api/cart: Fetch logged-in user's cart from database
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: true, items: [] });
    }

    const items = await getUserCartFromDB(session.user.id);
    return NextResponse.json({ success: true, items });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, items: [], message: err.message || "Failed to load user cart" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/cart: Persist logged-in user's cart to database
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthenticated" }, { status: 401 });
    }

    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];

    await saveUserCartToDB(session.user.id, items);
    return NextResponse.json({ success: true, count: items.length });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to save user cart" },
      { status: 500 }
    );
  }
}
