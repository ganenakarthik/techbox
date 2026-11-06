import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getUserAddressesFromDB,
  saveUserAddressToDB,
  deleteUserAddressFromDB,
  setDefaultUserAddressInDB,
} from "@/lib/neon";

export const dynamic = "force-dynamic";

/**
 * GET /api/user/addresses: Fetch logged-in user's saved addresses
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: true, addresses: [] });
    }

    const addresses = await getUserAddressesFromDB(session.user.id);
    return NextResponse.json({ success: true, addresses });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, addresses: [], message: err.message || "Failed to load addresses" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/user/addresses: Add or update an address
 */
export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const { name, phone, addressLine1, addressLine2, landmark, city, state, pincode, addressType, isDefault, id } = body;

    if (!name?.trim() || !phone?.trim() || !addressLine1?.trim() || !city?.trim() || !state?.trim() || !pincode?.trim()) {
      return NextResponse.json(
        { success: false, message: "Name, phone, street address, city, state, and pincode are required." },
        { status: 400 }
      );
    }

    const saved = await saveUserAddressToDB(session.user.id, {
      id,
      name: name.trim(),
      phone: phone.trim(),
      addressLine1: addressLine1.trim(),
      addressLine2: addressLine2?.trim() || "",
      landmark: landmark?.trim() || "",
      city: city.trim(),
      state: state.trim(),
      pincode: pincode.trim(),
      addressType: addressType || "HOME",
      isDefault: Boolean(isDefault),
    });

    return NextResponse.json({ success: true, address: saved });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to save address" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user/addresses?id=xxx: Delete an address
 */
export async function DELETE(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const addressId = searchParams.get("id");
    if (!addressId) {
      return NextResponse.json({ success: false, message: "Address ID required" }, { status: 400 });
    }

    const ok = await deleteUserAddressFromDB(session.user.id, addressId);
    return NextResponse.json({ success: ok });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to delete address" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/user/addresses: Set default address
 */
export async function PATCH(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session || !session.user) {
      return NextResponse.json({ success: false, message: "Authentication required" }, { status: 401 });
    }

    const body = await req.json();
    const addressId = body.id;
    if (!addressId) {
      return NextResponse.json({ success: false, message: "Address ID required" }, { status: 400 });
    }

    const ok = await setDefaultUserAddressInDB(session.user.id, addressId);
    return NextResponse.json({ success: ok });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err.message || "Failed to update default address" },
      { status: 500 }
    );
  }
}
