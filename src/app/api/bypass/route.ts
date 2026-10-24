import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get("secret") || searchParams.get("dev");
  const isLogout = searchParams.get("logout") === "true";

  // Allowed secret keys for Ganen Karthik
  const VALID_SECRETS = ["ganen2026", "partsly2026", "ganen", "admin123", "9014808515"];

  if (isLogout) {
    const response = NextResponse.redirect(new URL("/maintenance", req.url));
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

  if (secret && VALID_SECRETS.includes(secret.toLowerCase())) {
    // Set 30-day developer bypass cookie
    const response = NextResponse.redirect(new URL("/", req.url));
    response.cookies.set("partsly_dev_bypass", "true", {
      path: "/",
      maxAge: 30 * 24 * 60 * 60, // 30 days
      sameSite: "lax",
      httpOnly: false, // Accessible to client so banner can show
    });
    return response;
  }

  return NextResponse.json({
    success: false,
    message: "Invalid secret key. Access denied.",
  }, { status: 403 });
}
