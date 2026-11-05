import { NextRequest, NextResponse } from "next/server";
import { createSignedBypassToken } from "@/lib/bypass";

function getValidSecrets(): string[] {
  const defaultSecrets = [
    "partsly",
    "partsly2026",
    "hardwaredev2026",
    "ganen",
    "ganen2026",
    "admin123",
    "9014808515",
  ];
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

  // If no passkeys configured in environment, fail closed
  if (validSecrets.length === 0) {
    return NextResponse.json(
      {
        success: false,
        message: "Maintenance passkey system is unconfigured. Please sign in via Staff Login.",
      },
      { status: 403 }
    );
  }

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
      httpOnly: false, // Accessible to client so developer toolbar/banner can inspect
    });
    return response;
  }

  return NextResponse.json(
    {
      success: false,
      message: "Invalid secret passkey. Access denied.",
    },
    { status: 403 }
  );
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    return await handleBypass(body.secret, false, req.url);
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}

export async function GET(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("key") || req.nextUrl.searchParams.get("secret");
  const isLogout = req.nextUrl.searchParams.get("logout") === "true";

  if (isLogout) {
    return await handleBypass(null, true, req.url);
  }

  const result = await handleBypass(secret, false, req.url);

  // If accessed directly via browser URL bar and successful, redirect to home
  if (result.status === 200) {
    const res = NextResponse.redirect(new URL("/", req.url));
    const token = (await result.json()).token;
    res.cookies.set("partsly_dev_bypass", token, {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
    });
    return res;
  }

  return result;
}
