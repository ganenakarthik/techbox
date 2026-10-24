import { NextRequest, NextResponse } from "next/server";
import { getUserByEmailFromDB } from "@/lib/neon";
import { isSoleAdminIdentifier } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    // 1. Read token from HTTP-only cookie or Authorization Bearer header
    const cookieToken = req.cookies.get("partsly_session")?.value;
    const authHeader = req.headers.get("authorization");
    const bearerToken = authHeader?.startsWith("Bearer ") ? authHeader.substring(7) : null;
    const token = cookieToken || bearerToken;

    if (!token || !token.startsWith("token_")) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    const payload = token.substring(6); // remove "token_"
    const decoded = Buffer.from(payload, "base64").toString("utf-8");
    const [userId, userEmail, timestampStr] = decoded.split(":");

    if (!userEmail) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    // 2. Session expiration check (7 days = 604800000 ms)
    const timestamp = Number(timestampStr);
    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    if (timestamp && Date.now() - timestamp > SEVEN_DAYS_MS) {
      return NextResponse.json(
        { success: false, message: "Session expired. Please sign in again.", user: null },
        { status: 401 }
      );
    }

    // 3. Database user verification
    const user = await getUserByEmailFromDB(userEmail);
    if (!user) {
      return NextResponse.json({ success: false, user: null }, { status: 401 });
    }

    // 4. Authoritative Role Check (Strictly for Ganen Karthik)
    const verifiedRole: "admin" | "customer" =
      isSoleAdminIdentifier(user.email) || isSoleAdminIdentifier(user.phone)
        ? "admin"
        : "customer";

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: verifiedRole,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, user: null, message: "Authentication validation error." },
      { status: 401 }
    );
  }
}
