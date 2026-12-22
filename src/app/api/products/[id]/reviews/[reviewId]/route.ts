import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import {
  ReviewError,
  deleteProductReviewInDB,
  getProductByIdFromDB,
  hasUserPurchasedProductFromDB,
  updateProductReviewInDB,
} from "@/lib/db";
import { checkAuthRateLimit, createRateLimitResponse, getClientIp } from "@/lib/rateLimit";
import { recordSecurityEvent } from "@/lib/security";
import { ReviewUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

function normalizeParam(raw: string): string {
  try {
    return decodeURIComponent(raw).trim();
  } catch {
    return raw.trim();
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; reviewId: string }> }
) {
  try {
    const { session, errorResponse } = await requireAuth(req);
    if (errorResponse || !session) return errorResponse;

    const clientIp = getClientIp(req);
    const rateLimit = await checkAuthRateLimit({
      key: `review_write:${session.user.id}:${clientIp}`,
      limit: 15,
      windowMs: 10 * 60 * 1000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        "Too many review edits in a short time. Please wait a moment."
      );
    }

    const { id, reviewId } = await params;
    const productIdParam = normalizeParam(id);
    const cleanReviewId = normalizeParam(reviewId);
    if (!productIdParam || !cleanReviewId) {
      return NextResponse.json(
        { success: false, message: "Product ID and Review ID are required." },
        { status: 400 }
      );
    }

    const product = await getProductByIdFromDB(productIdParam);
    const targetProductId = product?.id || productIdParam;

    const body = await req.json().catch(() => null);
    const parsed = ReviewUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message: firstIssue?.message || "Invalid review update.",
          errors: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    const verifiedPurchase = product
      ? await hasUserPurchasedProductFromDB({
          userId: session.user.id,
          userEmail: session.user.email,
          isEmailVerified: Boolean(session.user.isVerified),
          productId: product.id,
          productSku: product.sku,
        })
      : false;

    const result = await updateProductReviewInDB({
      reviewId: cleanReviewId,
      productId: targetProductId,
      userId: session.user.id,
      rating: parsed.data.rating,
      title: parsed.data.title || "",
      comment: parsed.data.comment,
      verifiedPurchase,
    });

    return NextResponse.json({
      success: true,
      message: "Your review has been updated.",
      review: result.review,
      summary: result.summary,
    });
  } catch (err: any) {
    if (err instanceof ReviewError) {
      if (err.code === "FORBIDDEN") {
        await recordSecurityEvent({
          eventType: "IDOR_ATTEMPT_BLOCKED",
          severity: "MEDIUM",
          ip: getClientIp(req),
          details: `Unauthorized review edit attempt blocked: ${err.message}`,
        }).catch(() => {});
        return NextResponse.json({ success: false, code: err.code, message: err.message }, { status: 403 });
      }
      if (err.code === "NOT_FOUND") {
        return NextResponse.json({ success: false, code: err.code, message: err.message }, { status: 404 });
      }
    }
    console.error("[REVIEWS PATCH ERROR]", err?.message || err);
    return NextResponse.json(
      { success: false, message: "Failed to update your review." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; reviewId: string }> }
) {
  try {
    const { session, errorResponse } = await requireAuth(req);
    if (errorResponse || !session) return errorResponse;

    const { id, reviewId } = await params;
    const productIdParam = normalizeParam(id);
    const cleanReviewId = normalizeParam(reviewId);
    if (!productIdParam || !cleanReviewId) {
      return NextResponse.json(
        { success: false, message: "Product ID and Review ID are required." },
        { status: 400 }
      );
    }

    const product = await getProductByIdFromDB(productIdParam);
    const targetProductId = product?.id || productIdParam;

    const result = await deleteProductReviewInDB({
      reviewId: cleanReviewId,
      productId: targetProductId,
      userId: session.user.id,
      isAdmin: session.isAdmin,
    });

    return NextResponse.json({
      success: true,
      message: "Review deleted successfully.",
      summary: result.summary,
    });
  } catch (err: any) {
    if (err instanceof ReviewError) {
      if (err.code === "FORBIDDEN") {
        await recordSecurityEvent({
          eventType: "IDOR_ATTEMPT_BLOCKED",
          severity: "MEDIUM",
          ip: getClientIp(req),
          details: `Unauthorized review delete attempt blocked: ${err.message}`,
        }).catch(() => {});
        return NextResponse.json({ success: false, code: err.code, message: err.message }, { status: 403 });
      }
      if (err.code === "NOT_FOUND") {
        return NextResponse.json({ success: false, code: err.code, message: err.message }, { status: 404 });
      }
    }
    console.error("[REVIEWS DELETE ERROR]", err?.message || err);
    return NextResponse.json(
      { success: false, message: "Failed to delete review." },
      { status: 500 }
    );
  }
}

