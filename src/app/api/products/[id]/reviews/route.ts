import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, requireAuth } from "@/lib/auth";
import {
  ReviewError,
  createProductReviewInDB,
  getProductByIdFromDB,
  getProductReviewsFromDB,
  hasUserPurchasedProductFromDB,
  type ReviewSortOption,
} from "@/lib/db";
import { checkAuthRateLimit, createRateLimitResponse, getClientIp } from "@/lib/rateLimit";
import { ReviewCreateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

const ALLOWED_SORTS = new Set<ReviewSortOption>(["newest", "oldest", "highest", "lowest"]);

function normalizeProductId(rawId: string): string {
  try {
    return decodeURIComponent(rawId).trim();
  } catch {
    return rawId.trim();
  }
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const decodedId = normalizeProductId(id);
    if (!decodedId) {
      return NextResponse.json({ success: false, message: "Product ID is required." }, { status: 400 });
    }

    const product = await getProductByIdFromDB(decodedId);
    if (!product) {
      return NextResponse.json(
        { success: false, message: `Product '${decodedId}' not found.` },
        { status: 404 }
      );
    }

    const { searchParams } = new URL(req.url);
    const rawSort = (searchParams.get("sort") || "newest").trim().toLowerCase() as ReviewSortOption;
    const sort: ReviewSortOption = ALLOWED_SORTS.has(rawSort) ? rawSort : "newest";
    const verifiedOnly = searchParams.get("verifiedOnly") === "true";
    const rawRating = searchParams.get("rating");
    const parsedRating = rawRating ? Number(rawRating) : NaN;
    const ratingFilter =
      Number.isInteger(parsedRating) && parsedRating >= 1 && parsedRating <= 5 ? parsedRating : null;

    const session = await getSessionUser(req);
    const currentUserId = session?.user?.id || null;

    const [reviewData, hasPurchased] = await Promise.all([
      getProductReviewsFromDB({
        productId: product.id,
        currentUserId,
        sort,
        verifiedOnly,
        ratingFilter,
      }),
      session?.user
        ? hasUserPurchasedProductFromDB({
            userId: session.user.id,
            userEmail: session.user.email,
            isEmailVerified: Boolean(session.user.isVerified),
            productId: product.id,
            productSku: product.sku,
          })
        : Promise.resolve(false),
    ]);

    return NextResponse.json(
      {
        success: true,
        productId: product.id,
        reviews: reviewData.reviews,
        summary: reviewData.summary,
        userReview: reviewData.userReview,
        hasPurchased,
        canReview: Boolean(session?.user && !reviewData.userReview),
        isAdmin: Boolean(session?.isAdmin),
      },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err: any) {
    console.error("[REVIEWS GET ERROR]", err?.message || err);
    return NextResponse.json(
      { success: false, message: "Failed to load customer reviews." },
      { status: 500 }
    );
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { session, errorResponse } = await requireAuth(req);
    if (errorResponse || !session) return errorResponse;

    const clientIp = getClientIp(req);
    const rateLimit = await checkAuthRateLimit({
      key: `review_write:${session.user.id}:${clientIp}`,
      limit: 10,
      windowMs: 10 * 60 * 1000,
    });
    if (!rateLimit.allowed) {
      return createRateLimitResponse(
        rateLimit,
        "You have submitted too many review updates recently. Please wait a few minutes and try again."
      );
    }

    const { id } = await params;
    const decodedId = normalizeProductId(id);
    if (!decodedId) {
      return NextResponse.json({ success: false, message: "Product ID is required." }, { status: 400 });
    }

    const product = await getProductByIdFromDB(decodedId);
    if (!product) {
      return NextResponse.json(
        { success: false, message: `Product '${decodedId}' not found.` },
        { status: 404 }
      );
    }

    const body = await req.json().catch(() => null);
    const parsed = ReviewCreateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          success: false,
          message: firstIssue?.message || "Invalid review submission.",
          errors: parsed.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
          })),
        },
        { status: 400 }
      );
    }

    // Verified Purchase status is strictly computed server-side from qualifying orders.
    const verifiedPurchase = await hasUserPurchasedProductFromDB({
      userId: session.user.id,
      userEmail: session.user.email,
      isEmailVerified: Boolean(session.user.isVerified),
      productId: product.id,
      productSku: product.sku,
    });

    const result = await createProductReviewInDB({
      productId: product.id,
      userId: session.user.id,
      authorName: session.user.name || "Partsly Customer",
      authorAvatar: session.user.avatar || null,
      rating: parsed.data.rating,
      title: parsed.data.title || "",
      comment: parsed.data.comment,
      verifiedPurchase,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you! Your review has been published.",
        review: result.review,
        summary: result.summary,
        hasPurchased: verifiedPurchase,
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err instanceof ReviewError && err.code === "DUPLICATE_REVIEW") {
      return NextResponse.json(
        { success: false, code: err.code, message: err.message },
        { status: 409 }
      );
    }
    console.error("[REVIEWS POST ERROR]", err?.message || err);
    return NextResponse.json(
      { success: false, message: "Failed to submit your review. Please try again." },
      { status: 500 }
    );
  }
}

