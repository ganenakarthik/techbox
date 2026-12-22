import crypto from "crypto";
import { decodeHtmlEntities } from "@/lib/sanitize";
import { invalidateCatalogCache } from "./catalog";
import { d1All, d1First, d1Run, getD1 } from "./d1";
import { inMemoryOrders, inMemoryProductReviews } from "./state";
import {
  parseJsonSafe,
  type DBProductReview,
  type ProductReviewSummary,
  type PublicProductReview,
  type ReviewSortOption,
} from "./types";

const QUALIFYING_PURCHASE_STATUSES = new Set([
  "PAID",
  "PLACED",
  "VERIFIED",
  "PROCESSING",
  "PACKED",
  "PACKING",
  "SHIPPED",
  "DISPATCHED",
  "DELIVERED",
]);

const DISQUALIFIED_PAYMENT_STATUSES = new Set(["FAILED", "REFUNDED"]);

function mapRowToReview(row: Record<string, unknown>): DBProductReview {
  return {
    id: String(row.id),
    productId: String(row.product_id ?? row.productId),
    userId: String(row.user_id ?? row.userId),
    authorName: decodeHtmlEntities(String(row.author_name ?? row.authorName ?? "Partsly Customer")),
    authorAvatar: row.author_avatar
      ? String(row.author_avatar)
      : row.authorAvatar
      ? String(row.authorAvatar)
      : null,
    rating: Math.min(5, Math.max(1, Math.round(Number(row.rating) || 1))),
    title: String(row.title ?? ""),
    comment: String(row.comment ?? ""),
    verifiedPurchase: Boolean(Number(row.verified_purchase ?? row.verifiedPurchase ?? 0)),
    createdAt: String(row.created_at ?? row.createdAt ?? new Date().toISOString()),
    updatedAt: String(row.updated_at ?? row.updatedAt ?? row.created_at ?? row.createdAt ?? new Date().toISOString()),
  };
}

function toPublicReview(review: DBProductReview, currentUserId?: string | null): PublicProductReview {
  const createdMs = new Date(review.createdAt).getTime();
  const updatedMs = new Date(review.updatedAt).getTime();
  const isEdited =
    !Number.isNaN(createdMs) && !Number.isNaN(updatedMs)
      ? updatedMs - createdMs > 1000
      : review.updatedAt !== review.createdAt;

  return {
    id: review.id,
    productId: review.productId,
    authorName: review.authorName,
    authorAvatar: review.authorAvatar || null,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    verifiedPurchase: review.verifiedPurchase,
    isOwner: Boolean(currentUserId && review.userId === currentUserId),
    isEdited,
    createdAt: review.createdAt,
    updatedAt: review.updatedAt,
  };
}

function buildReviewSummary(reviews: DBProductReview[]): ProductReviewSummary {
  const distribution: ProductReviewSummary["distribution"] = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  if (reviews.length === 0) {
    return {
      averageRating: 0,
      totalReviews: 0,
      verifiedCount: 0,
      distribution,
    };
  }

  let sum = 0;
  let verifiedCount = 0;
  for (const r of reviews) {
    const star = Math.min(5, Math.max(1, Math.round(r.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[star] += 1;
    sum += star;
    if (r.verifiedPurchase) verifiedCount += 1;
  }

  return {
    averageRating: Math.round((sum / reviews.length) * 10) / 10,
    totalReviews: reviews.length,
    verifiedCount,
    distribution,
  };
}

function matchesOrderItem(
  items: unknown,
  targetProductId: string,
  targetSku?: string | null
): boolean {
  if (!Array.isArray(items)) return false;
  const normId = targetProductId.trim().toLowerCase();
  const normSku = targetSku ? targetSku.trim().toLowerCase() : "";

  return items.some((rawItem) => {
    if (!rawItem || typeof rawItem !== "object") return false;
    const item = rawItem as Record<string, unknown>;
    const itemId = String(item.id ?? item.product_id ?? "").trim().toLowerCase();
    const itemSku = String(item.sku ?? "").trim().toLowerCase();
    if (itemId && itemId === normId) return true;
    if (normSku && itemSku && itemSku === normSku) return true;
    return false;
  });
}

function isQualifyingOrder(status: string, paymentStatus?: string | null): boolean {
  const normStatus = String(status || "").trim().toUpperCase();
  const normPayment = String(paymentStatus || "").trim().toUpperCase();
  if (normPayment && DISQUALIFIED_PAYMENT_STATUSES.has(normPayment)) return false;
  return QUALIFYING_PURCHASE_STATUSES.has(normStatus);
}

/**
 * Checks strictly on the server whether a customer has completed/placed a qualifying order
 * containing the specified product. Matches by user_id, or by email only when user's email is verified.
 */
export async function hasUserPurchasedProductFromDB(params: {
  userId: string;
  userEmail?: string | null;
  isEmailVerified?: boolean;
  productId: string;
  productSku?: string | null;
}): Promise<boolean> {
  const { userId, userEmail, isEmailVerified = false, productId, productSku } = params;
  if (!userId || !productId) return false;

  const cleanEmail = isEmailVerified && userEmail ? userEmail.trim().toLowerCase() : null;
  const db = await getD1();

  if (db) {
    const orderRows = cleanEmail
      ? await d1All<{ items: string; status: string; payment_status: string | null }>(
          `SELECT items, status, payment_status FROM orders
           WHERE user_id = ? OR lower(email) = ?`,
          [userId, cleanEmail]
        )
      : await d1All<{ items: string; status: string; payment_status: string | null }>(
          `SELECT items, status, payment_status FROM orders
           WHERE user_id = ?`,
          [userId]
        );

    for (const row of orderRows) {
      if (!isQualifyingOrder(row.status, row.payment_status)) continue;
      const items = parseJsonSafe<unknown[]>(row.items, []);
      if (matchesOrderItem(items, productId, productSku)) {
        return true;
      }
    }

    const normSku = productSku ? productSku.trim().toLowerCase() : null;
    const itemMatch = cleanEmail
      ? await d1First<{ found: number }>(
          `SELECT 1 AS found
           FROM order_items oi
           INNER JOIN orders o ON o.id = oi.order_id
           WHERE (o.user_id = ? OR lower(o.email) = ?)
             AND (lower(oi.product_id) = lower(?) OR (? IS NOT NULL AND lower(oi.sku) = ?))
             AND upper(o.status) IN ('PAID','PLACED','VERIFIED','PROCESSING','PACKED','PACKING','SHIPPED','DISPATCHED','DELIVERED')
             AND upper(COALESCE(o.payment_status, 'PENDING')) NOT IN ('FAILED','REFUNDED')
           LIMIT 1`,
          [userId, cleanEmail, productId, normSku, normSku]
        )
      : await d1First<{ found: number }>(
          `SELECT 1 AS found
           FROM order_items oi
           INNER JOIN orders o ON o.id = oi.order_id
           WHERE o.user_id = ?
             AND (lower(oi.product_id) = lower(?) OR (? IS NOT NULL AND lower(oi.sku) = ?))
             AND upper(o.status) IN ('PAID','PLACED','VERIFIED','PROCESSING','PACKED','PACKING','SHIPPED','DISPATCHED','DELIVERED')
             AND upper(COALESCE(o.payment_status, 'PENDING')) NOT IN ('FAILED','REFUNDED')
           LIMIT 1`,
          [userId, productId, normSku, normSku]
        );

    return Boolean(itemMatch?.found);
  }

  for (const order of inMemoryOrders) {
    const matchesOwner =
      (order.userId && order.userId === userId) ||
      Boolean(cleanEmail && order.email && order.email.trim().toLowerCase() === cleanEmail);
    if (!matchesOwner) continue;
    if (!isQualifyingOrder(order.status, order.paymentStatus)) continue;
    if (matchesOrderItem(order.items, productId, productSku)) {
      return true;
    }
  }

  return false;
}

export async function recalculateProductRatingInDB(
  productId: string
): Promise<ProductReviewSummary> {
  const db = await getD1();

  if (db) {
    const rows = await d1All<Record<string, unknown>>(
      `SELECT rating, verified_purchase FROM product_reviews WHERE product_id = ?`,
      [productId]
    );
    const parsed = rows.map((r) =>
      mapRowToReview({
        ...r,
        id: "agg",
        product_id: productId,
        user_id: "agg",
      })
    );
    const summary = buildReviewSummary(parsed);

    await d1Run(
      `UPDATE products
       SET rating = ?, review_count = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [summary.averageRating, summary.totalReviews, productId]
    ).catch(() => {});

    invalidateCatalogCache();
    return summary;
  }

  const productReviews = inMemoryProductReviews.filter((r) => r.productId === productId);
  return buildReviewSummary(productReviews);
}

export interface GetProductReviewsOptions {
  productId: string;
  currentUserId?: string | null;
  sort?: ReviewSortOption;
  verifiedOnly?: boolean;
  ratingFilter?: number | null;
}

export interface GetProductReviewsResult {
  reviews: PublicProductReview[];
  summary: ProductReviewSummary;
  userReview: PublicProductReview | null;
}

export async function getProductReviewsFromDB(
  options: GetProductReviewsOptions
): Promise<GetProductReviewsResult> {
  const {
    productId,
    currentUserId = null,
    sort = "newest",
    verifiedOnly = false,
    ratingFilter = null,
  } = options;

  const db = await getD1();
  const allReviews: DBProductReview[] = db
    ? (
        await d1All<Record<string, unknown>>(
          `SELECT * FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC`,
          [productId]
        )
      ).map(mapRowToReview)
    : inMemoryProductReviews.filter((r) => r.productId === productId);

  const summary = buildReviewSummary(allReviews);
  const owned = currentUserId
    ? allReviews.find((r) => r.userId === currentUserId) || null
    : null;

  let filtered = allReviews.slice();
  if (verifiedOnly) {
    filtered = filtered.filter((r) => r.verifiedPurchase);
  }
  if (ratingFilter !== null && ratingFilter >= 1 && ratingFilter <= 5) {
    filtered = filtered.filter((r) => r.rating === ratingFilter);
  }

  filtered.sort((a, b) => {
    const timeA = new Date(a.createdAt).getTime() || 0;
    const timeB = new Date(b.createdAt).getTime() || 0;
    if (sort === "oldest") return timeA - timeB;
    if (sort === "highest") return b.rating - a.rating || timeB - timeA;
    if (sort === "lowest") return a.rating - b.rating || timeB - timeA;
    return timeB - timeA;
  });

  return {
    reviews: filtered.map((r) => toPublicReview(r, currentUserId)),
    summary,
    userReview: owned ? toPublicReview(owned, currentUserId) : null,
  };
}

export async function getProductReviewByIdFromDB(
  reviewId: string,
  productId?: string
): Promise<DBProductReview | null> {
  if (!reviewId) return null;
  const db = await getD1();

  if (db) {
    const row = productId
      ? await d1First<Record<string, unknown>>(
          `SELECT * FROM product_reviews WHERE id = ? AND product_id = ? LIMIT 1`,
          [reviewId, productId]
        )
      : await d1First<Record<string, unknown>>(
          `SELECT * FROM product_reviews WHERE id = ? LIMIT 1`,
          [reviewId]
        );
    return row ? mapRowToReview(row) : null;
  }

  return (
    inMemoryProductReviews.find(
      (r) => r.id === reviewId && (!productId || r.productId === productId)
    ) || null
  );
}

export class ReviewError extends Error {
  code: "DUPLICATE_REVIEW" | "NOT_FOUND" | "FORBIDDEN";
  constructor(code: ReviewError["code"], message: string) {
    super(message);
    this.name = "ReviewError";
    this.code = code;
  }
}

export async function createProductReviewInDB(input: {
  productId: string;
  userId: string;
  authorName: string;
  authorAvatar?: string | null;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}): Promise<{ review: PublicProductReview; summary: ProductReviewSummary }> {
  const cleanAuthor = decodeHtmlEntities(input.authorName.trim()) || "Partsly Customer";
  const now = new Date().toISOString();
  const id = `REV-${crypto.randomUUID()}`;
  const review: DBProductReview = {
    id,
    productId: input.productId,
    userId: input.userId,
    authorName: cleanAuthor,
    authorAvatar: input.authorAvatar || null,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    title: input.title.trim(),
    comment: input.comment.trim(),
    verifiedPurchase: Boolean(input.verifiedPurchase),
    createdAt: now,
    updatedAt: now,
  };

  const db = await getD1();
  if (db) {
    const existing = await d1First<{ id: string }>(
      `SELECT id FROM product_reviews WHERE product_id = ? AND user_id = ? LIMIT 1`,
      [review.productId, review.userId]
    );
    if (existing) {
      throw new ReviewError(
        "DUPLICATE_REVIEW",
        "You have already submitted a review for this product. You can edit your existing review instead."
      );
    }

    try {
      await d1Run(
        `INSERT INTO product_reviews (
          id, product_id, user_id, author_name, author_avatar, rating, title, comment, verified_purchase, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          review.id,
          review.productId,
          review.userId,
          review.authorName,
          review.authorAvatar || null,
          review.rating,
          review.title,
          review.comment,
          review.verifiedPurchase ? 1 : 0,
          review.createdAt,
          review.updatedAt,
        ]
      );
    } catch (err: any) {
      const msg = String(err?.message || "");
      if (msg.toLowerCase().includes("unique")) {
        throw new ReviewError(
          "DUPLICATE_REVIEW",
          "You have already submitted a review for this product. You can edit your existing review instead."
        );
      }
      throw err;
    }

    const summary = await recalculateProductRatingInDB(review.productId);
    return {
      review: toPublicReview(review, review.userId),
      summary,
    };
  }

  const dup = inMemoryProductReviews.find(
    (r) => r.productId === review.productId && r.userId === review.userId
  );
  if (dup) {
    throw new ReviewError(
      "DUPLICATE_REVIEW",
      "You have already submitted a review for this product. You can edit your existing review instead."
    );
  }

  inMemoryProductReviews.unshift(review);
  const summary = await recalculateProductRatingInDB(review.productId);
  return {
    review: toPublicReview(review, review.userId),
    summary,
  };
}

export async function updateProductReviewInDB(input: {
  reviewId: string;
  productId: string;
  userId: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase?: boolean;
}): Promise<{ review: PublicProductReview; summary: ProductReviewSummary }> {
  const existing = await getProductReviewByIdFromDB(input.reviewId, input.productId);
  if (!existing) {
    throw new ReviewError("NOT_FOUND", "Review not found.");
  }
  if (existing.userId !== input.userId) {
    throw new ReviewError("FORBIDDEN", "You can only edit your own reviews.");
  }

  const updated: DBProductReview = {
    ...existing,
    rating: Math.min(5, Math.max(1, Math.round(input.rating))),
    title: input.title.trim(),
    comment: input.comment.trim(),
    verifiedPurchase: Boolean(existing.verifiedPurchase || input.verifiedPurchase),
    updatedAt: new Date(Math.max(Date.now(), new Date(existing.createdAt).getTime() + 1001)).toISOString(),
  };

  const db = await getD1();
  if (db) {
    await d1Run(
      `UPDATE product_reviews
       SET rating = ?, title = ?, comment = ?, verified_purchase = ?, updated_at = ?
       WHERE id = ? AND product_id = ? AND user_id = ?`,
      [
        updated.rating,
        updated.title,
        updated.comment,
        updated.verifiedPurchase ? 1 : 0,
        updated.updatedAt,
        updated.id,
        updated.productId,
        updated.userId,
      ]
    );
    const summary = await recalculateProductRatingInDB(updated.productId);
    return {
      review: toPublicReview(updated, input.userId),
      summary,
    };
  }

  const idx = inMemoryProductReviews.findIndex((r) => r.id === existing.id);
  if (idx !== -1) {
    inMemoryProductReviews[idx] = updated;
  }
  const summary = await recalculateProductRatingInDB(updated.productId);
  return {
    review: toPublicReview(updated, input.userId),
    summary,
  };
}

export async function deleteProductReviewInDB(input: {
  reviewId: string;
  productId: string;
  userId: string;
  isAdmin?: boolean;
}): Promise<{ deleted: true; summary: ProductReviewSummary }> {
  const existing = await getProductReviewByIdFromDB(input.reviewId, input.productId);
  if (!existing) {
    throw new ReviewError("NOT_FOUND", "Review not found.");
  }
  if (existing.userId !== input.userId && !input.isAdmin) {
    throw new ReviewError("FORBIDDEN", "You can only delete your own reviews.");
  }

  const db = await getD1();
  if (db) {
    await d1Run(
      `DELETE FROM product_reviews WHERE id = ? AND product_id = ?`,
      [existing.id, existing.productId]
    );
    const summary = await recalculateProductRatingInDB(existing.productId);
    return { deleted: true, summary };
  }

  const idx = inMemoryProductReviews.findIndex((r) => r.id === existing.id);
  if (idx !== -1) {
    inMemoryProductReviews.splice(idx, 1);
  }
  const summary = await recalculateProductRatingInDB(existing.productId);
  return { deleted: true, summary };
}
