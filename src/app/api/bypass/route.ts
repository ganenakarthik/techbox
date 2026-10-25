import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get("secret") || searchParams.get("dev");
  const isLogout = searchParams.get("logout") === "true";

  const defaultSecrets = ["partsly2026", "hardwaredev2026"];
  const envSecrets = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const validSecrets = envSecrets.length > 0 ? envSecrets : defaultSecrets;

  if (isLogout) {
    const response = NextResponse.redirect(new URL("/maintenance", req.url));
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

  if (secret && validSecrets.includes(secret.toLowerCase().trim())) {
    // Set 30-day developer bypass cookie
    const response = NextResponse.json({ success: true, message: "Authorized. Access granted." });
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
