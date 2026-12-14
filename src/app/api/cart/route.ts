import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getUserCartFromDB, saveUserCartToDB } from "@/lib/neon";
import { sanitizeInput } from "@/lib/security";

export const dynamic = "force-dynamic";

const MAX_CART_ITEMS = 50;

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
      { success: true, items: [], fallback: true, message: err?.message || "Cart DB unavailable" },
      { status: 200 }
    );
  }
}

/**
 * PUT /api/cart: Persist logged-in user's cart to database
 * Validates, bounds (max 50 items), and sanitizes user input against memory exhaustion attacks
 */
export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Unauthenticated" }, { status: 401 });
    }

    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.items)) {
      return NextResponse.json(
        { success: false, message: "Invalid payload: items must be an array." },
        { status: 400 }
      );
    }

    if (body.items.length > MAX_CART_ITEMS) {
      return NextResponse.json(
        { success: false, message: `Cart item count exceeds maximum permitted limit of ${MAX_CART_ITEMS}.` },
        { status: 400 }
      );
    }

    // Sanitize and strictly type-project each line item
    const sanitizedItems = body.items.map((it: any) => ({
      id: sanitizeInput(String(it.id || "")).slice(0, 64),
      name: sanitizeInput(String(it.name || "Hardware Component")).slice(0, 200),
      price: Math.max(0, Number(it.price) || 0),
      originalPrice: it.originalPrice ? Math.max(0, Number(it.originalPrice) || 0) : undefined,
      quantity: Math.min(99, Math.max(1, Math.floor(Number(it.quantity) || 1))),
      specs: sanitizeInput(String(it.specs || "")).slice(0, 300),
      image: String(it.image || "").slice(0, 500),
      ...(it.quote ? { quote: it.quote } : {}),
      ...(it.type ? { type: sanitizeInput(String(it.type)).slice(0, 32) } : {}),
      ...(it.params ? { params: it.params } : {}),
    }));

    await saveUserCartToDB(session.user.id, sanitizedItems);
    return NextResponse.json({ success: true, count: sanitizedItems.length });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to save user cart" },
      { status: 500 }
    );
  }
}
