import { NextResponse } from "next/server";
import { sql } from "@/lib/neon";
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

    let coupon: CouponRule | null = null;

    if (sql) {
      try {
        const rows = await sql`
          SELECT * FROM coupons 
          WHERE UPPER(code) = ${code} AND is_active = true 
          LIMIT 1
        `;
        if (rows && rows.length > 0) {
          const r = rows[0];
          coupon = {
            code: r.code,
            discountType: r.discount_type || r.discountType,
            discountValue: Number(r.discount_value || r.discountValue),
            minOrderAmount: Number(r.min_order_amount || r.minOrderAmount || 0),
            maxDiscountAmount: r.max_discount_amount ? Number(r.max_discount_amount) : undefined,
            isActive: Boolean(r.is_active),
          };
        }
      } catch (err) {
        console.warn("Neon coupon query fallback:", err);
      }
    }

    if (!coupon && DEFAULT_COUPONS[code]) {
      coupon = DEFAULT_COUPONS[code];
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
