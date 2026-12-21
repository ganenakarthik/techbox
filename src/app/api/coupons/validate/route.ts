import { NextResponse } from "next/server";
import { getCouponRuleFromDB } from "@/lib/db";
import { sanitizeInput } from "@/lib/security";
import { checkRateLimit, getClientIp, createRateLimitResponse } from "@/lib/rateLimit";

export interface CouponRule {
  code: string;
  discountType: "PERCENTAGE" | "FIXED";
  discountValue: number;
  minOrderAmount: number;
  maxDiscountAmount?: number;
  isActive: boolean;
}

const DEFAULT_COUPONS: Record<string, CouponRule> = {
  PARTSLY10: {
    code: "PARTSLY10",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 500,
    isActive: true,
  },
  MAKER10: {
    code: "MAKER10",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 500,
    isActive: true,
  },
  WELCOME10: {
    code: "WELCOME10",
    discountType: "PERCENTAGE",
    discountValue: 10,
    minOrderAmount: 499,
    maxDiscountAmount: 500,
    isActive: true,
  },
  CAMPUS50: {
    code: "CAMPUS50",
    discountType: "FIXED",
    discountValue: 50,
    minOrderAmount: 399,
    isActive: true,
  },
  HARDWAREDEV: {
    code: "HARDWAREDEV",
    discountType: "PERCENTAGE",
    discountValue: 15,
    minOrderAmount: 999,
    maxDiscountAmount: 1000,
    isActive: true,
  },
  VIP200: {
    code: "VIP200",
    discountType: "FIXED",
    discountValue: 200,
    minOrderAmount: 499,
    isActive: true,
  },
  WELCOME200: {
    code: "WELCOME200",
    discountType: "FIXED",
    discountValue: 200,
    minOrderAmount: 499,
    isActive: true,
  },
  LAUNCH200: {
    code: "LAUNCH200",
    discountType: "FIXED",
    discountValue: 200,
    minOrderAmount: 499,
    isActive: true,
  },
};

export async function POST(req: Request) {
  try {
    const clientIp = getClientIp(req);
    const rateLimit = await checkRateLimit({
      key: `coupon_validate:${clientIp}`,
      limit: 15,
      windowMs: 5 * 60 * 1000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(rateLimit);
    }

    const body = await req.json();
    const rawCode = body.code || body.couponCode || "";
    const rawSubtotal = Number(body.subtotal) || 0;

    const code = sanitizeInput(String(rawCode).trim().toUpperCase());
    if (!code) {
      return NextResponse.json({ success: false, message: "Coupon code is required" }, { status: 400 });
    }

    let coupon: CouponRule | null = await getCouponRuleFromDB(code).catch((err) => {
      console.warn("D1 coupon query fallback:", err);
      return null;
    });

    if (!coupon && DEFAULT_COUPONS[code]) {
      coupon = DEFAULT_COUPONS[code];
    } else if (coupon && !coupon.maxDiscountAmount && DEFAULT_COUPONS[code]?.maxDiscountAmount) {
      coupon = { ...coupon, maxDiscountAmount: DEFAULT_COUPONS[code].maxDiscountAmount };
    }

    if (!coupon || !coupon.isActive) {
      return NextResponse.json(
        { success: false, message: `Coupon code '${code}' is invalid or expired.` },
        { status: 404 }
      );
    }

    if (rawSubtotal > 0 && rawSubtotal < coupon.minOrderAmount) {
      return NextResponse.json(
        {
          success: false,
          message: `Coupon '${code}' requires a minimum order value of ₹${coupon.minOrderAmount}.`,
          minOrderAmount: coupon.minOrderAmount,
        },
        { status: 400 }
      );
    }

    let discountRupees = 0;
    if (coupon.discountType === "PERCENTAGE") {
      discountRupees = Math.round((rawSubtotal * coupon.discountValue) / 100);
      if (coupon.maxDiscountAmount && discountRupees > coupon.maxDiscountAmount) {
        discountRupees = coupon.maxDiscountAmount;
      }
    } else {
      discountRupees = Math.min(rawSubtotal, coupon.discountValue);
    }

    return NextResponse.json({
      success: true,
      message: `Coupon '${code}' applied successfully!`,
      coupon: {
        code: coupon.code,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
        discountRupees,
        minOrderAmount: coupon.minOrderAmount,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: "Error validating coupon", error: error.message },
      { status: 500 }
    );
  }
}
