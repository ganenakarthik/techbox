import { NextResponse } from "next/server";
import {
  isValidIndianPincode,
  parsePostalApiResponse,
  type PincodeLookupError,
} from "@/lib/pincode";

const UPSTREAM_TIMEOUT_MS = 5000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawCode = (
    searchParams.get("code") ||
    searchParams.get("pincode") ||
    ""
  ).trim();

  if (!isValidIndianPincode(rawCode)) {
    const body: PincodeLookupError = {
      success: false,
      code: "INVALID_FORMAT",
      message: "Please enter a valid 6-digit Indian pincode.",
    };
    return NextResponse.json(body, { status: 400 });
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(
      `https://api.postalpincode.in/pincode/${encodeURIComponent(rawCode)}`,
      {
        method: "GET",
        headers: { Accept: "application/json" },
        signal: controller.signal,
      }
    );

    if (!upstreamRes.ok) {
      const body: PincodeLookupError = {
        success: false,
        code: "UPSTREAM_ERROR",
        message:
          "Pincode lookup service is temporarily unavailable. Please enter city and state manually.",
      };
      return NextResponse.json(body, { status: 502 });
    }

    const rawJson: unknown = await upstreamRes.json();
    const parsed = parsePostalApiResponse(rawJson, rawCode);

    if (!parsed) {
      const body: PincodeLookupError = {
        success: false,
        code: "NOT_FOUND",
        message: `No address found for pincode ${rawCode}. Please verify the pincode.`,
      };
      return NextResponse.json(body, { status: 404 });
    }

    return NextResponse.json(parsed, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    const body: PincodeLookupError = {
      success: false,
      code: "UPSTREAM_ERROR",
      message:
        "Could not reach the pincode lookup service. Please enter city and state manually.",
    };
    return NextResponse.json(body, { status: 502 });
  } finally {
    clearTimeout(timeoutId);
  }
}
