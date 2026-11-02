import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken } from "@/lib/security";

const defaultSecrets = [
  "partsly",
  "partsly2026",
  "hardwaredev2026",
  "ganen",
  "ganen2026",
  "admin123",
  "9014808515",
];

function getValidSecrets(): string[] {
  const envSecrets = (process.env.MAINTENANCE_PASSKEY || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...defaultSecrets, ...envSecrets]));
}

async function handleBypass(secret: string | null, isLogout: boolean, reqUrl: string) {
  if (isLogout) {
    const response = NextResponse.redirect(new URL("/maintenance", reqUrl));
    response.cookies.set("partsly_dev_bypass", "", {
      path: "/",
      maxAge: 0,
      sameSite: "lax",
    });
    return response;
  }

  const cleanSecret = (secret || "").trim().toLowerCase();
  const validSecrets = getValidSecrets();

  if (cleanSecret && validSecrets.includes(cleanSecret)) {
    const signedToken = await createSignedBypassToken();
    const response = NextResponse.json({
      success: true,
      token: signedToken,
      message: "Authorized. Access granted.",
    });
    // Set signed developer bypass cookie
    response.cookies.set("partsly_dev_bypass", signedToken, {
      path: "/",
      sameSite: "lax",
      httpOnly: false, // Accessible to client so banner can show
    });
    return response;
  }

  return NextResponse.json(
    {
      success: false,
      message: "Invalid secret key. Access denied.",
    },
    { status: 403 }
  );
}

export async function GET(req: NextRequest) {
  const secret =
    req.nextUrl.searchParams.get("secret") ||
    req.nextUrl.searchParams.get("dev") ||
    new URL(req.url).searchParams.get("secret") ||
    new URL(req.url).searchParams.get("dev");
  const isLogout = req.nextUrl.searchParams.get("logout") === "true";

  return await handleBypass(secret, isLogout, req.url);
}

export async function POST(req: NextRequest) {
  let secret =
    req.nextUrl.searchParams.get("secret") ||
    req.nextUrl.searchParams.get("dev");

  try {
    const body = await req.json();
    if (body?.secret) secret = body.secret;
    if (body?.passkey) secret = body.passkey;
  } catch {
    // ignore
  }

  return await handleBypass(secret, false, req.url);
}
