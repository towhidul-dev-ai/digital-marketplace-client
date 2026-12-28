
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Filter,
  MessageSquare,
  Package,
  RefreshCw,
  Star,
  UserRound,
} from "lucide-react";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerReview,
  SellerReviewProduct,
  SellerReviewSummary,
} from "@/types/seller-review";

// ==========================================
// HELPERS
// ==========================================

const EMPTY_SUMMARY: SellerReviewSummary = {
  totalReviews: 0,
  averageRating: 0,
  ratingCounts: {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  },
};

function formatDate(date: string): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getInitials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

// ==========================================
// STAR RATING
// ==========================================

function StarRating({
  rating,
  size = 16,
}: {
  rating: number;
  size?: number;
}) {
  return (
    <div
      className="flex items-center gap-0.5"
      aria-label={`${rating} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "fill-transparent text-gray-300"
          }
        />
      ))}
    </div>
  );
}

// ==========================================
// STAT CARD
// ==========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string | number;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <div className="rounded-lg bg-green-50 p-2">
          <Icon size={19} className="text-green-700" />
        </div>
      </div>

      <p className="mt-3 text-2xl font-bold text-gray-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}

// ==========================================
// REVIEW CARD
// ==========================================

function ReviewCard({
  review,
}: {
  review: SellerReview;
}) {
  return (
    <article className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        {/* Buyer information */}

        <div className="flex min-w-0 items-center gap-3">
          {review.buyerImage ? (
            <img
              src={review.buyerImage}
              alt={review.buyerName}
              className="h-11 w-11 shrink-0 rounded-full border border-gray-200 object-cover"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-green-100 text-sm font-semibold text-green-800">
              {getInitials(review.buyerName || "Buyer") || (
                <UserRound size={19} />
              )}
            </div>
          )}

          <div className="min-w-0">
            <h3 className="truncate font-semibold text-gray-900">
              {review.buyerName || "Anonymous Buyer"}
            </h3>

            <p className="text-xs text-gray-500">
              {formatDate(review.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <StarRating rating={review.rating} />
          <span className="text-sm font-semibold text-gray-700">
            {review.rating}/5
          </span>
        </div>
      </div>

      {/* Product */}

      <div className="mt-4 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
        {review.productThumbnail ? (
          <img
            src={review.productThumbnail}
            alt={review.productName}
            className="h-12 w-12 rounded-md border border-gray-200 object-cover"
          />
        ) : (
          <div className="flex h-12 w-12 items-center justify-center rounded-md bg-gray-200">
            <Package size={20} className="text-gray-500" />
          </div>
        )}

        <div className="min-w-0">
          <p className="text-xs text-gray-500">
            Reviewed product
          </p>

          <p className="truncate text-sm font-medium text-gray-800">
            {review.productName || "Unknown product"}
          </p>
        </div>
      </div>

      {/* Comment */}

      <div className="mt-4">
        <p className="whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
          {review.comment || "No written comment provided."}
        </p>
      </div>

      {/* Read only label */}

      <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-500">
          <MessageSquare size={14} />
          Customer review
        </span>

        <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
          Read only
        </span>
      </div>
    </article>
  );
}

// ==========================================
// MAIN PAGE
// ==========================================

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState<SellerReview[]>([]);
  const [products, setProducts] = useState<SellerReviewProduct[]>([]);
  const [summary, setSummary] =
    useState<SellerReviewSummary>(EMPTY_SUMMARY);

  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // FETCH REVIEWS
  // ==========================================

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await sellerApi.getReviews({
        productId: productId || undefined,
        rating: rating ? Number(rating) : undefined,
      });

      setReviews(response.reviews ?? []);
      setProducts(response.products ?? []);
      setSummary(response.summary ?? EMPTY_SUMMARY);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load reviews."
      );
    } finally {
      setLoading(false);
    }
  }, [productId, rating]);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  // ==========================================
  // RESET FILTERS
  // ==========================================

  function resetFilters() {
    setProductId("");
    setRating("");
  }

  const hasActiveFilters = Boolean(productId || rating);

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <MessageSquare
              size={25}
              className="text-green-700"
            />

            <h1 className="text-2xl font-bold text-gray-900">
              Customer Reviews
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            View feedback and ratings from customers who reviewed your products.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReviews()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Reviews"
          value={summary.totalReviews}
          description="Reviews received on your products"
          icon={MessageSquare}
        />

        <StatCard
          title="Average Rating"
          value={`${Number(summary.averageRating).toFixed(1)} / 5`}
          description="Average customer satisfaction rating"
          icon={Star}
        />

        <StatCard
          title="Five Star Reviews"
          value={summary.ratingCounts[5] ?? 0}
          description="Customers who gave five stars"
          icon={Star}
        />
      </div>

      {/* Rating distribution */}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">
          Rating Distribution
        </h2>

        <div className="mt-4 space-y-3">
          {[5, 4, 3, 2, 1].map((star) => {
            const count =
              summary.ratingCounts[
                star as keyof typeof summary.ratingCounts
              ] ?? 0;

            const percentage =
              summary.totalReviews > 0
                ? (count / summary.totalReviews) * 100
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-3"
              >
                <div className="flex w-12 shrink-0 items-center gap-1 text-sm text-gray-600">
                  {star}
                  <Star
                    size={13}
                    className="fill-amber-400 text-amber-400"
                  />
                </div>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-8 text-right text-xs text-gray-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filters */}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={18} className="text-green-700" />

          <h2 className="font-semibold text-gray-900">
            Filter Reviews
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Product filter */}

          <div>
            <label
              htmlFor="review-product"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Product
            </label>

            <select
              id="review-product"
              value={productId}
              onChange={(event) =>
                setProductId(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            >
              <option value="">All products</option>

              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.productName}
                </option>
              ))}
            </select>
          </div>

          {/* Rating filter */}

          <div>
            <label
              htmlFor="review-rating"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Rating
            </label>

            <select
              id="review-rating"
              value={rating}
              onChange={(event) =>
                setRating(event.target.value)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            >
              <option value="">All ratings</option>
              <option value="5">5 stars</option>
              <option value="4">4 stars</option>
              <option value="3">3 stars</option>
              <option value="2">2 stars</option>
              <option value="1">1 star</option>
            </select>
          </div>

          {/* Reset */}

          <div className="flex items-end">
            <button
              type="button"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Clear filters
            </button>
          </div>
        </div>
      </section>

      {/* Reviews list */}

      <section>
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Reviews
            </h2>

            <p className="text-sm text-gray-500">
              {reviews.length}{" "}
              {reviews.length === 1 ? "review" : "reviews"} found
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-red-700">{error}</p>

            <button
              type="button"
              onClick={() => void fetchReviews()}
              className="text-sm font-semibold text-red-700 hover:underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
            <RefreshCw
              size={28}
              className="mx-auto animate-spin text-green-700"
            />

            <p className="mt-3 text-sm text-gray-500">
              Loading reviews...
            </p>
          </div>
        ) : !error && reviews.length === 0 ? (
          <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50">
              <MessageSquare
                size={26}
                className="text-green-700"
              />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              {hasActiveFilters
                ? "No matching reviews"
                : "No reviews yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
              {hasActiveFilters
                ? "There are no reviews matching your selected filters. Try changing or clearing your filters."
                : "When customers review your products, their ratings and feedback will appear here."}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-800"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
            {reviews.map((review) => (
              <ReviewCard
                key={review._id}
                review={review}
              />
            ))}
          </div>
        )}
      </section>

      {/* Seller permissions */}

      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <MessageSquare
          size={19}
          className="mt-0.5 shrink-0 text-blue-700"
        />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            Customer reviews are read-only
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            You can view and filter customer feedback, but you cannot
            edit or delete reviews. This helps keep customer feedback
            independent and authentic.
          </p>
        </div>
      </div>
    </div>
  );
}
