"use client";

import React, { useCallback, useContext, useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  Loader2,
  MessageSquarePlus,
  Pencil,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { AuthContext } from "@/context/AuthContext";
import { UserAvatar } from "@/components/ui/UserAvatar";
import type {
  ProductReviewSummary,
  PublicProductReview,
  ReviewSortOption,
} from "@/lib/db/types";

interface ProductReviewsSectionProps {
  productId: string;
  productName: string;
  initialRating?: number;
  initialReviewCount?: number;
  sectionRef?: React.RefObject<HTMLElement | null>;
  onSummaryChange?: (summary: ProductReviewSummary) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

const EMPTY_SUMMARY: ProductReviewSummary = {
  averageRating: 0,
  totalReviews: 0,
  verifiedCount: 0,
  distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
};

function formatReviewDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function StarDisplay({ rating, size = "sm" }: { rating: number; size?: "xs" | "sm" | "md" | "lg" }) {
  const iconSize =
    size === "xs"
      ? "w-3 h-3"
      : size === "md"
      ? "w-4 h-4"
      : size === "lg"
      ? "w-5 h-5"
      : "w-3.5 h-3.5";

  const clamped = Math.max(0, Math.min(5, rating));
  return (
    <div
      className="inline-flex items-center gap-0.5"
      aria-label={`${clamped.toFixed(1)} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = clamped >= star - 0.25;
        return (
          <Star
            key={star}
            className={`${iconSize} ${
              filled
                ? "fill-amber-400 text-amber-400"
                : "fill-neutral-100 text-neutral-300"
            }`}
          />
        );
      })}
    </div>
  );
}

function StarRatingInput({
  value,
  onChange,
  disabled,
}: {
  value: number;
  onChange: (next: number) => void;
  disabled?: boolean;
}) {
  const [hovered, setHovered] = useState<number>(0);
  const activeRating = hovered || value;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div
        className="inline-flex items-center gap-1"
        role="group"
        aria-label="Select star rating"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const isFilled = star <= activeRating;
          return (
            <button
              key={star}
              type="button"
              disabled={disabled}
              aria-label={`Rate ${star} out of 5 stars`}
              aria-pressed={value === star}
              onMouseEnter={() => setHovered(star)}
              onFocus={() => setHovered(star)}
              onBlur={() => setHovered(0)}
              onClick={() => onChange(star)}
              className="p-1 rounded-md hover:bg-amber-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5500] transition-transform hover:scale-110 disabled:opacity-50 cursor-pointer"
            >
              <Star
                className={`w-6 h-6 transition-colors ${
                  isFilled
                    ? "fill-amber-400 text-amber-400"
                    : "fill-white text-neutral-300"
                }`}
              />
            </button>
          );
        })}
      </div>
      {activeRating > 0 ? (
        <span className="text-xs font-mono font-bold text-[#171717] bg-neutral-100 px-2.5 py-1 rounded-md">
          {activeRating}/5 — {RATING_LABELS[activeRating]}
        </span>
      ) : (
        <span className="text-xs text-neutral-500">Click a star to rate</span>
      )}
    </div>
  );
}

export function ProductReviewsSection({
  productId,
  productName,
  initialReviewCount = 0,
  sectionRef,
  onSummaryChange,
}: ProductReviewsSectionProps) {
  const auth = useContext(AuthContext);
  const currentUser = auth?.user || null;
  const authLoading = auth?.isLoading ?? false;

  const titleInputId = useId();
  const commentInputId = useId();
  const sortSelectId = useId();

  const [reviews, setReviews] = useState<PublicProductReview[]>([]);
  const [summary, setSummary] = useState<ProductReviewSummary>({
    ...EMPTY_SUMMARY,
    totalReviews: initialReviewCount,
  });
  const [userReview, setUserReview] = useState<PublicProductReview | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [sort, setSort] = useState<ReviewSortOption>("newest");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [draftRating, setDraftRating] = useState(5);
  const [draftTitle, setDraftTitle] = useState("");
  const [draftComment, setDraftComment] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editTitle, setEditTitle] = useState("");
  const [editComment, setEditComment] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const params = new URLSearchParams();
      params.set("sort", sort);
      if (verifiedOnly) params.set("verifiedOnly", "true");
      if (ratingFilter !== null) params.set("rating", String(ratingFilter));

      const res = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews?${params.toString()}`,
        { cache: "no-store" }
      );
      if (!res.ok) {
        throw new Error("Could not load customer reviews.");
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.message || "Could not load customer reviews.");
      }

      const nextSummary: ProductReviewSummary = data.summary || EMPTY_SUMMARY;
      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
      setSummary(nextSummary);
      setUserReview(data.userReview || null);
      setHasPurchased(Boolean(data.hasPurchased));
      setIsAdmin(Boolean(data.isAdmin));
      onSummaryChange?.(nextSummary);
    } catch (err: any) {
      setLoadError(err?.message || "Unable to load reviews right now.");
    } finally {
      setIsLoading(false);
    }
  }, [productId, sort, verifiedOnly, ratingFilter, onSummaryChange]);

  useEffect(() => {
    setIsFormOpen(false);
    setEditingReviewId(null);
    setConfirmDeleteId(null);
    setRatingFilter(null);
    setVerifiedOnly(false);
    setFeedback(null);
    setFormError(null);
    setEditError(null);
  }, [productId]);

  useEffect(() => {
    if (authLoading) return;
    fetchReviews();
  }, [fetchReviews, authLoading, currentUser?.id]);

  const showFeedback = (type: "success" | "error", message: string) => {
    setFeedback({ type, message });
    if (type === "success") {
      setTimeout(() => {
        setFeedback((prev) => (prev?.message === message ? null : prev));
      }, 4500);
    }
  };

  const handleOpenComposer = () => {
    setFeedback(null);
    setFormError(null);
    if (!currentUser) {
      if (auth?.openAuthModal) {
        auth.openAuthModal("login");
      }
      return;
    }
    if (userReview) {
      startEditingReview(userReview);
      return;
    }
    setIsFormOpen((prev) => !prev);
  };

  const handleCreateReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (draftRating < 1 || draftRating > 5) {
      setFormError("Please select a star rating between 1 and 5.");
      return;
    }
    const cleanComment = draftComment.trim();
    if (cleanComment.length < 10) {
      setFormError("Please write at least 10 characters describing your experience.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating: draftRating,
            title: draftTitle.trim(),
            comment: cleanComment,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setFormError(data.message || "Could not submit your review. Please try again.");
        return;
      }

      setDraftRating(5);
      setDraftTitle("");
      setDraftComment("");
      setIsFormOpen(false);
      showFeedback("success", "Thank you! Your review is now live.");
      await fetchReviews();
    } catch {
      setFormError("Network error while submitting your review. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const startEditingReview = (review: PublicProductReview) => {
    setIsFormOpen(false);
    setConfirmDeleteId(null);
    setEditError(null);
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditTitle(review.title || "");
    setEditComment(review.comment);

    if (typeof document !== "undefined") {
      setTimeout(() => {
        document
          .getElementById(`review-card-${review.id}`)
          ?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 40);
    }
  };

  const cancelEditing = () => {
    setEditingReviewId(null);
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    setEditError(null);

    if (editRating < 1 || editRating > 5) {
      setEditError("Please select a star rating between 1 and 5.");
      return;
    }
    const cleanComment = editComment.trim();
    if (cleanComment.length < 10) {
      setEditError("Please write at least 10 characters in your review.");
      return;
    }

    setIsSavingEdit(true);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rating: editRating,
            title: editTitle.trim(),
            comment: cleanComment,
          }),
        }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        setEditError(data.message || "Could not update your review. Please try again.");
        return;
      }

      setEditingReviewId(null);
      showFeedback("success", "Your review has been updated.");
      await fetchReviews();
    } catch {
      setEditError("Network error while updating your review.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    setDeletingReviewId(reviewId);
    setFeedback(null);
    try {
      const res = await fetch(
        `/api/products/${encodeURIComponent(productId)}/reviews/${encodeURIComponent(reviewId)}`,
        { method: "DELETE" }
      );
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success) {
        showFeedback("error", data.message || "Could not delete this review.");
        return;
      }

      setConfirmDeleteId(null);
      if (editingReviewId === reviewId) setEditingReviewId(null);
      showFeedback("success", "Your review has been deleted.");
      await fetchReviews();
    } catch {
      showFeedback("error", "Network error while deleting the review.");
    } finally {
      setDeletingReviewId(null);
    }
  };

  const orderedReviews = useMemo(() => {
    if (!userReview) return reviews;
    const ownsInList = reviews.some((r) => r.id === userReview.id);
    if (!ownsInList) return reviews;
    return [userReview, ...reviews.filter((r) => r.id !== userReview.id)];
  }, [reviews, userReview]);

  const hasActiveFilters = ratingFilter !== null || verifiedOnly;

  const clearFilters = () => {
    setRatingFilter(null);
    setVerifiedOnly(false);
  };

  return (
    <section
      id="customer-reviews"
      ref={sectionRef}
      aria-labelledby="customer-reviews-heading"
      className="mt-6 bg-white border border-neutral-200 rounded-xl p-5 sm:p-8 scroll-mt-24"
    >
      {/* Section Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-5 border-b border-neutral-200">
        <div>
          <h2
            id="customer-reviews-heading"
            className="text-xl sm:text-2xl font-bold text-[#171717]"
          >
            Customer Reviews
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Real feedback from makers, engineers, and labs using {productName}.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-1.5 self-start sm:self-auto">
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span className="font-semibold">
            Verified Purchase badges are order-checked
          </span>
        </div>
      </div>

      {/* Rating Summary Overview Grid */}
      <div className="mt-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center bg-[#FAFAFA] border border-neutral-200 rounded-xl p-5 sm:p-6">
        {/* Left: Average Score */}
        <div className="md:col-span-3 flex flex-col items-start md:items-center md:text-center md:border-r md:border-neutral-200 md:pr-5">
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-4xl sm:text-5xl font-black text-[#171717] tabular-nums leading-none">
              {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
            </span>
            <span className="font-mono text-sm font-semibold text-neutral-400">
              / 5
            </span>
          </div>
          <div className="mt-2">
            <StarDisplay rating={summary.averageRating} size="md" />
          </div>
          <p className="mt-1.5 text-xs font-medium text-neutral-600 tabular-nums">
            {summary.totalReviews === 0
              ? "No reviews yet"
              : `${summary.totalReviews} ${summary.totalReviews === 1 ? "review" : "reviews"}`}
          </p>
          {summary.verifiedCount > 0 && (
            <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>{summary.verifiedCount} verified</span>
            </p>
          )}
        </div>

        {/* Center: Clickable Rating Distribution Bars */}
        <div className="md:col-span-5 space-y-2 w-full">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribution[star as 1 | 2 | 3 | 4 | 5] || 0;
            const pct =
              summary.totalReviews > 0
                ? Math.round((count / summary.totalReviews) * 100)
                : 0;
            const isSelected = ratingFilter === star;

            return (
              <button
                key={star}
                type="button"
                onClick={() =>
                  setRatingFilter((prev) => (prev === star ? null : star))
                }
                disabled={summary.totalReviews === 0}
                aria-label={`Filter by ${star} star reviews (${count})`}
                aria-pressed={isSelected}
                className={`w-full flex items-center gap-2.5 text-xs rounded-md px-1.5 py-1 transition-colors cursor-pointer disabled:cursor-default ${
                  isSelected
                    ? "bg-[#FFF0E4] text-[#171717]"
                    : "hover:bg-neutral-100 text-neutral-700"
                }`}
              >
                <span className="w-10 inline-flex items-center gap-1 font-mono font-bold shrink-0 tabular-nums">
                  {star}
                  <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                </span>
                <div className="flex-1 h-2 bg-neutral-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isSelected ? "bg-[#FF5500]" : "bg-amber-400"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-14 text-right font-mono text-[11px] text-neutral-500 shrink-0 tabular-nums">
                  {count} ({pct}%)
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Primary Review Action Panel */}
        <div className="md:col-span-4 md:border-l md:border-neutral-200 md:pl-5 flex flex-col gap-2.5">
          <h3 className="text-sm font-bold text-[#171717]">
            {userReview ? "Thanks for sharing your review" : "Share your experience"}
          </h3>
          <p className="text-xs text-neutral-600 leading-relaxed">
            {userReview
              ? "You can update your rating, headline, or feedback at any time."
              : currentUser
              ? hasPurchased
                ? "Your order includes this product — your review will carry a Verified Purchase badge."
                : "Help fellow engineers and makers evaluate this component."
              : "Sign in to submit a review. Verified buyers receive a Verified Purchase badge automatically."}
          </p>

          {currentUser && hasPurchased && !userReview && (
            <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
              <BadgeCheck className="w-3.5 h-3.5" />
              <span>Verified Purchase eligible</span>
            </div>
          )}

          {currentUser ? (
            <button
              type="button"
              onClick={handleOpenComposer}
              className="mt-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF5500] hover:bg-[#E04B00] text-white font-mono text-xs font-bold transition-colors cursor-pointer"
            >
              {userReview ? (
                <>
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Your Review</span>
                </>
              ) : isFormOpen ? (
                <>
                  <X className="w-3.5 h-3.5" />
                  <span>Close Review Form</span>
                </>
              ) : (
                <>
                  <MessageSquarePlus className="w-3.5 h-3.5" />
                  <span>Write a Review</span>
                </>
              )}
            </button>
          ) : auth?.openAuthModal ? (
            <button
              type="button"
              onClick={() => auth.openAuthModal("login")}
              className="mt-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#171717] hover:bg-neutral-800 text-white font-mono text-xs font-bold transition-colors cursor-pointer"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Sign In to Write a Review</span>
            </button>
          ) : (
            <Link
              href="/login"
              className="mt-1 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#171717] hover:bg-neutral-800 text-white font-mono text-xs font-bold transition-colors"
            >
              <MessageSquarePlus className="w-3.5 h-3.5" />
              <span>Sign In to Write a Review</span>
            </Link>
          )}
        </div>
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          role={feedback.type === "error" ? "alert" : "status"}
          className={`mt-4 flex items-center justify-between gap-3 rounded-lg border px-4 py-3 text-xs sm:text-sm font-medium ${
            feedback.type === "success"
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="text-current/70 hover:text-current cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Write a Review Form */}
      {isFormOpen && currentUser && !userReview && (
        <form
          onSubmit={handleCreateReview}
          className="mt-5 border border-[#FF5500]/30 bg-[#FFF7F0]/60 rounded-xl p-5 sm:p-6 space-y-4"
          aria-label="Write a customer review"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-orange-200/70">
            <div>
              <h3 className="text-base font-bold text-[#171717]">
                Write a Review
              </h3>
              <p className="text-xs text-neutral-600">
                Posting as <span className="font-semibold text-[#171717]">{currentUser.name}</span>
              </p>
            </div>
            {hasPurchased && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-bold text-emerald-700">
                <BadgeCheck className="w-3.5 h-3.5" />
                <span>Verified Purchase</span>
              </span>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-[#171717]">
              Overall Rating <span className="text-[#FF5500]">*</span>
            </span>
            <StarRatingInput
              value={draftRating}
              onChange={setDraftRating}
              disabled={isSubmitting}
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={titleInputId}
              className="block text-xs font-bold text-[#171717]"
            >
              Review Headline <span className="text-neutral-400 font-normal">(optional)</span>
            </label>
            <input
              id={titleInputId}
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              maxLength={120}
              disabled={isSubmitting}
              placeholder="e.g. Solid build quality and works out of the box"
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-neutral-400 focus:border-[#FF5500] focus:outline-none focus:ring-2 focus:ring-[#FF5500]/20"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor={commentInputId}
                className="block text-xs font-bold text-[#171717]"
              >
                Your Review <span className="text-[#FF5500]">*</span>
              </label>
              <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                {draftComment.trim().length}/2000
              </span>
            </div>
            <textarea
              id={commentInputId}
              rows={4}
              value={draftComment}
              onChange={(e) => setDraftComment(e.target.value)}
              maxLength={2000}
              disabled={isSubmitting}
              placeholder="Share performance notes, compatibility details, or project results..."
              className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2.5 text-sm text-[#171717] placeholder:text-neutral-400 focus:border-[#FF5500] focus:outline-none focus:ring-2 focus:ring-[#FF5500]/20 resize-y"
            />
          </div>

          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => {
                setIsFormOpen(false);
                setFormError(null);
              }}
              className="px-4 py-2 rounded-lg border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-50 transition-colors cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#FF5500] hover:bg-[#E04B00] text-white font-mono text-xs font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isSubmitting ? "Submitting..." : "Submit Review"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Filter & Sort Toolbar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-neutral-200">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setVerifiedOnly((prev) => !prev)}
            aria-pressed={verifiedOnly}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors cursor-pointer ${
              verifiedOnly
                ? "bg-emerald-600 border-emerald-600 text-white"
                : "bg-white border-neutral-200 text-neutral-700 hover:border-neutral-300"
            }`}
          >
            <BadgeCheck className="w-3.5 h-3.5" />
            <span>Verified Purchases Only</span>
          </button>

          {ratingFilter !== null && (
            <button
              type="button"
              onClick={() => setRatingFilter(null)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FF5500]/40 bg-[#FFF0E4] text-xs font-semibold text-[#171717] cursor-pointer"
            >
              <span>{ratingFilter} Star Only</span>
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="text-xs font-semibold text-[#FF5500] hover:underline px-1.5 cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor={sortSelectId} className="text-xs font-medium text-neutral-500">
            Sort by:
          </label>
          <select
            id={sortSelectId}
            value={sort}
            onChange={(e) => setSort(e.target.value as ReviewSortOption)}
            className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#171717] focus:border-[#FF5500] focus:outline-none cursor-pointer"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="highest">Highest Rated</option>
            <option value="lowest">Lowest Rated</option>
          </select>
        </div>
      </div>

      {/* Reviews List / Loading / Empty / Error States */}
      <div className="mt-5">
        {isLoading ? (
          <div className="space-y-4" aria-label="Loading reviews">
            {[1, 2].map((skeleton) => (
              <div
                key={skeleton}
                className="border border-neutral-200 rounded-xl p-5 animate-pulse space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-neutral-200" />
                  <div className="space-y-1.5 flex-1">
                    <div className="h-3.5 w-32 bg-neutral-200 rounded" />
                    <div className="h-3 w-24 bg-neutral-100 rounded" />
                  </div>
                </div>
                <div className="h-3.5 w-2/3 bg-neutral-200 rounded" />
                <div className="h-3 w-full bg-neutral-100 rounded" />
              </div>
            ))}
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="border border-red-200 bg-red-50 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
          >
            <div className="flex items-center gap-2 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={fetchReviews}
              className="px-4 py-1.5 rounded-lg bg-white border border-red-200 text-xs font-bold text-red-700 hover:bg-red-100 transition-colors cursor-pointer self-start sm:self-auto"
            >
              Retry
            </button>
          </div>
        ) : orderedReviews.length === 0 ? (
          <div className="border border-dashed border-neutral-300 bg-[#FAFAFA] rounded-xl p-8 sm:p-10 text-center space-y-2.5">
            <div className="mx-auto w-11 h-11 rounded-full bg-white border border-neutral-200 flex items-center justify-center text-neutral-400">
              <Star className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-[#171717]">
              {hasActiveFilters
                ? "No reviews match your current filters"
                : "No customer reviews yet"}
            </h3>
            <p className="text-xs sm:text-sm text-neutral-500 max-w-md mx-auto">
              {hasActiveFilters
                ? "Try clearing the star rating or Verified Purchases filter to see all feedback."
                : `Be the first engineer or maker to review ${productName}.`}
            </p>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-neutral-300 bg-white text-xs font-bold text-[#171717] hover:bg-neutral-50 cursor-pointer"
              >
                Show All Reviews
              </button>
            ) : currentUser && !userReview && !isFormOpen ? (
              <button
                type="button"
                onClick={handleOpenComposer}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#E04B00] text-white font-mono text-xs font-bold cursor-pointer"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Write the First Review</span>
              </button>
            ) : null}
          </div>
        ) : (
          <div className="divide-y divide-neutral-200">
            {orderedReviews.map((review) => {
              const isEditing = editingReviewId === review.id;
              const isConfirmingDelete = confirmDeleteId === review.id;
              const isDeleting = deletingReviewId === review.id;
              const canEdit = review.isOwner;
              const canDelete = review.isOwner || isAdmin;

              return (
                <article
                  key={review.id}
                  id={`review-card-${review.id}`}
                  className={`py-5 first:pt-2 last:pb-1 transition-colors ${
                    review.isOwner ? "bg-[#FFF7F0]/35 -mx-3 px-3 sm:-mx-4 sm:px-4 rounded-xl my-1" : ""
                  }`}
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => handleSaveEdit(e, review.id)}
                      className="space-y-4 bg-white border border-[#FF5500]/35 rounded-xl p-4 sm:p-5"
                      aria-label="Edit your review"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-neutral-200">
                        <h4 className="text-sm font-bold text-[#171717]">
                          Edit Your Review
                        </h4>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          aria-label="Cancel editing"
                          className="text-neutral-400 hover:text-[#171717] cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="space-y-1.5">
                        <span className="block text-xs font-bold text-[#171717]">
                          Rating
                        </span>
                        <StarRatingInput
                          value={editRating}
                          onChange={setEditRating}
                          disabled={isSavingEdit}
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor={`edit-title-${review.id}`}
                          className="block text-xs font-bold text-[#171717]"
                        >
                          Review Headline
                        </label>
                        <input
                          id={`edit-title-${review.id}`}
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          maxLength={120}
                          disabled={isSavingEdit}
                          placeholder="Optional headline"
                          className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-[#171717] focus:border-[#FF5500] focus:outline-none focus:ring-2 focus:ring-[#FF5500]/20"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`edit-comment-${review.id}`}
                            className="block text-xs font-bold text-[#171717]"
                          >
                            Your Review
                          </label>
                          <span className="font-mono text-[11px] text-neutral-500 tabular-nums">
                            {editComment.trim().length}/2000
                          </span>
                        </div>
                        <textarea
                          id={`edit-comment-${review.id}`}
                          rows={4}
                          value={editComment}
                          onChange={(e) => setEditComment(e.target.value)}
                          maxLength={2000}
                          disabled={isSavingEdit}
                          className="w-full rounded-lg border border-neutral-300 bg-white px-3.5 py-2 text-sm text-[#171717] focus:border-[#FF5500] focus:outline-none focus:ring-2 focus:ring-[#FF5500]/20 resize-y"
                        />
                      </div>

                      {editError && (
                        <div
                          role="alert"
                          className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                        >
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{editError}</span>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={cancelEditing}
                          disabled={isSavingEdit}
                          className="px-3.5 py-2 rounded-lg border border-neutral-300 bg-white text-xs font-bold text-neutral-700 hover:bg-neutral-50 cursor-pointer disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          disabled={isSavingEdit}
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF5500] hover:bg-[#E04B00] text-white font-mono text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                          {isSavingEdit && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                          <span>{isSavingEdit ? "Saving..." : "Save Changes"}</span>
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-3">
                      {/* Review Header */}
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <UserAvatar
                            src={review.authorAvatar}
                            name={review.authorName}
                            size="md"
                            ring={false}
                            className="border border-neutral-200"
                          />
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="text-sm font-bold text-[#171717] truncate">
                                {review.authorName}
                              </span>
                              {review.isOwner && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#171717] text-white text-[10px] font-mono font-semibold uppercase tracking-wide">
                                  Your Review
                                </span>
                              )}
                              {review.verifiedPurchase && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700">
                                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                                  <span>Verified Purchase</span>
                                </span>
                              )}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-2">
                              <StarDisplay rating={review.rating} size="xs" />
                              <span className="text-xs text-neutral-400">•</span>
                              <time
                                dateTime={review.createdAt}
                                className="text-xs text-neutral-500"
                              >
                                {formatReviewDate(review.createdAt)}
                              </time>
                              {review.isEdited && (
                                <span className="text-[11px] italic text-neutral-400">
                                  (Edited)
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Author / Admin Actions */}
                        {(canEdit || canDelete) && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            {canEdit && (
                              <button
                                type="button"
                                onClick={() => startEditingReview(review)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:border-[#171717] hover:text-[#171717] transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Edit</span>
                              </button>
                            )}
                            {canDelete && !isConfirmingDelete && (
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(review.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-white text-xs font-semibold text-neutral-600 hover:border-red-300 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Delete</span>
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Inline Delete Confirmation */}
                      {isConfirmingDelete && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs">
                          <span className="font-semibold text-red-800">
                            Delete this review permanently?
                          </span>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-3 py-1 rounded-md border border-neutral-300 bg-white font-semibold text-neutral-700 hover:bg-neutral-50 cursor-pointer disabled:opacity-50"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => handleDeleteReview(review.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-red-600 hover:bg-red-700 font-semibold text-white cursor-pointer disabled:opacity-60"
                            >
                              {isDeleting && <Loader2 className="w-3 h-3 animate-spin" />}
                              <span>{isDeleting ? "Deleting..." : "Confirm Delete"}</span>
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Review Content */}
                      <div className="sm:pl-[52px] space-y-1.5">
                        {review.title && (
                          <h4 className="text-sm sm:text-[15px] font-bold text-[#171717]">
                            {review.title}
                          </h4>
                        )}
                        <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed whitespace-pre-line break-words">
                          {review.comment}
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

export default ProductReviewsSection;
