import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const session = await getSessionUser(req);
    if (!session) {
      return NextResponse.json({ success: false, user: null, authenticated: false }, { status: 200 });
    }

    const response = NextResponse.json({
      success: true,
      user: {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
        phone: session.user.phone,
        role: session.user.role,
        avatar: session.user.avatar && !session.user.avatar.startsWith("/avatars/") ? session.user.avatar : "",
      },
      isAdmin: session.isAdmin,
    });

    // Rolling Session: Refresh session cookie for another 30 days on active visit
    const token = req.cookies.get("partsly_session")?.value;
    if (token) {
      response.cookies.set("partsly_session", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    }

    return response;
  } catch {
    return NextResponse.json(
      { success: false, user: null, authenticated: false, message: "Authentication validation error." },
      { status: 200 }
    );
  }
}
