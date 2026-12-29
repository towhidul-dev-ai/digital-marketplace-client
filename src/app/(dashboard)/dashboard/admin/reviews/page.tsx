"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  Loader2,
  MessageSquare,
  RefreshCw,
  Search,
  ShieldAlert,
  Star,
  Trash2,
  X,
} from "lucide-react";

import { toast } from "sonner";

import { adminReviewsApi } from "@/lib/admin-reviews-api";

import type {
  AdminReview,
  AdminReviewStatistics,
} from "@/types/admin-review";

const PAGE_LIMIT = 10;

const EMPTY_STATISTICS: AdminReviewStatistics = {
  totalReviews: 0,
  removedReviews: 0,
  averageRating: 0,
};

function formatDate(value: string | null): string {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function RatingStars({
  rating,
}: {
  rating: number;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300"
          }
        />
      ))}

      <span className="ml-1 text-xs font-semibold text-gray-700">
        {rating}/5
      </span>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof MessageSquare;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 sm:flex-row sm:items-start sm:justify-between">
      <span className="text-sm text-gray-500">
        {label}
      </span>

      <span className="break-words text-sm font-medium text-gray-900 sm:max-w-[65%] sm:text-right">
        {value || "Not available"}
      </span>
    </div>
  );
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<AdminReview[]>([]);

  const [statistics, setStatistics] =
    useState<AdminReviewStatistics>(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [rating, setRating] = useState("all");
  const [includeRemoved, setIncludeRemoved] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalReviews, setTotalReviews] = useState(0);

  const [selectedReview, setSelectedReview] =
    useState<AdminReview | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [removingReview, setRemovingReview] =
    useState<AdminReview | null>(null);

  const [moderationReason, setModerationReason] =
    useState("");

  const [submittingRemoval, setSubmittingRemoval] =
    useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const fetchReviews = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response =
          await adminReviewsApi.getReviews({
            page,
            limit: PAGE_LIMIT,
            search,
            rating,
            includeRemoved,
          });

        setReviews(response.reviews || []);

        setStatistics(
          response.statistics || EMPTY_STATISTICS
        );

        setTotalReviews(
          response.pagination?.totalReviews || 0
        );

        setTotalPages(
          Math.max(
            1,
            response.pagination?.totalPages || 1
          )
        );
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Failed to load reviews."
        );

        setReviews([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, rating, includeRemoved]
  );

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  const handleViewReview = async (id: string) => {
    try {
      setDetailsLoading(true);

      const response =
        await adminReviewsApi.getReview(id);

      setSelectedReview(response.review);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load review details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleRemoveReview = async () => {
    if (!removingReview) return;

    const reason = moderationReason.trim();

    if (reason.length < 10) {
      toast.error(
        "Please provide a reason of at least 10 characters."
      );
      return;
    }

    if (reason.length > 500) {
      toast.error(
        "The moderation reason cannot exceed 500 characters."
      );
      return;
    }

    try {
      setSubmittingRemoval(true);

      const response =
        await adminReviewsApi.removeReview(
          removingReview.id,
          reason
        );

      toast.success(response.message);

      setRemovingReview(null);
      setModerationReason("");

      if (
        selectedReview?.id === removingReview.id
      ) {
        setSelectedReview(null);
      }

      await fetchReviews(true);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to remove review."
      );
    } finally {
      setSubmittingRemoval(false);
    }
  };

  const openModerationDialog = (
    review: AdminReview
  ) => {
    setModerationReason("");
    setRemovingReview(review);
  };

  const changeRating = (value: string) => {
    setPage(1);
    setRating(value);
  };

  const changeIncludeRemoved = (value: boolean) => {
    setPage(1);
    setIncludeRemoved(value);
  };

  return (
    <div className="space-y-6">
      {/* Heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Review Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor customer feedback and moderate
            reviews that violate platform rules.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchReviews(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Active Reviews"
          value={statistics.totalReviews.toLocaleString()}
          description="Reviews currently visible"
          icon={MessageSquare}
          iconClass="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Average Rating"
          value={`${statistics.averageRating.toFixed(2)} / 5`}
          description="Average active review rating"
          icon={Star}
          iconClass="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Removed Reviews"
          value={statistics.removedReviews.toLocaleString()}
          description="Reviews removed by moderation"
          icon={ShieldAlert}
          iconClass="bg-red-50 text-red-700"
        />
      </div>

      {/* Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search reviewer, product, or comment..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <label
                htmlFor="review-rating"
                className="whitespace-nowrap text-sm font-medium text-gray-600"
              >
                Rating
              </label>

              <select
                id="review-rating"
                value={rating}
                onChange={(event) =>
                  changeRating(event.target.value)
                }
                className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-700"
              >
                <option value="all">All ratings</option>
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </select>
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={includeRemoved}
                onChange={(event) =>
                  changeIncludeRemoved(event.target.checked)
                }
                className="h-4 w-4 rounded border-gray-300 accent-green-700"
              />

              Show removed reviews
            </label>
          </div>
        </div>
      </div>

      {/* Reviews table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Customer Reviews
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalReviews.toLocaleString()} matching reviews
            </p>
          </div>

          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={28}
              className="animate-spin text-green-700"
            />
          </div>
        ) : reviews.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
              <MessageSquare
                size={25}
                className="text-gray-400"
              />
            </div>

            <h3 className="font-semibold text-gray-900">
              No reviews found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              There are no reviews matching your current
              search or filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      Reviewer
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Product
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Rating
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Comment
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Review Date
                    </th>

                    <th className="px-5 py-3 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-3 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {reviews.map((review) => (
                    <tr
                      key={review.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {review.reviewer.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {review.reviewer.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {review.product.thumbnail ? (
                            <img
                              src={review.product.thumbnail}
                              alt={review.product.name}
                              className="h-10 w-10 rounded-lg border border-gray-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-400">
                              <MessageSquare size={17} />
                            </div>
                          )}

                          <div className="max-w-[180px]">
                            <p className="truncate font-medium text-gray-900">
                              {review.product.name}
                            </p>

                            <p className="mt-1 text-xs text-gray-500">
                              {review.product.category || "Uncategorized"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <RatingStars
                          rating={review.rating}
                        />
                      </td>

                      <td className="max-w-[230px] px-5 py-4">
                        <p className="line-clamp-2 text-sm text-gray-600">
                          {review.comment}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-xs text-gray-600">
                        {formatDate(review.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        {review.moderation.isRemoved ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
                            <ShieldAlert size={13} />
                            Removed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                            <CheckCircle2 size={13} />
                            Active
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleViewReview(review.id)
                            }
                            disabled={detailsLoading}
                            title="View review"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                          >
                            <Eye size={16} />
                          </button>

                          {!review.moderation.isRemoved && (
                            <button
                              type="button"
                              onClick={() =>
                                openModerationDialog(review)
                              }
                              title="Remove review"
                              className="rounded-lg border border-red-100 p-2 text-red-600 transition hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing{" "}
                {((page - 1) * PAGE_LIMIT) + 1}–
                {Math.min(
                  page * PAGE_LIMIT,
                  totalReviews
                )}{" "}
                of {totalReviews}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                  Previous
                </button>

                <span className="px-2 text-xs font-medium text-gray-600">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Review details modal */}
      {selectedReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedReview(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-details-title"
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2
                  id="review-details-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Review Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Customer feedback and moderation history
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedReview(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close review details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Reviewer Information
                </h3>

                <DetailRow
                  label="Reviewer"
                  value={selectedReview.reviewer.name}
                />

                <DetailRow
                  label="Email"
                  value={selectedReview.reviewer.email}
                />
              </section>

              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Product Information
                </h3>

                <DetailRow
                  label="Product"
                  value={selectedReview.product.name}
                />

                <DetailRow
                  label="Category"
                  value={selectedReview.product.category}
                />
              </section>

              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Customer Review
                </h3>

                <div className="rounded-xl border border-gray-200 p-4">
                  <RatingStars
                    rating={selectedReview.rating}
                  />

                  <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-gray-700">
                    {selectedReview.comment}
                  </p>

                  <p className="mt-3 text-xs text-gray-500">
                    Submitted on{" "}
                    {formatDate(selectedReview.createdAt)}
                  </p>
                </div>
              </section>

              {selectedReview.moderation.isRemoved && (
                <section>
                  <h3 className="mb-2 text-sm font-bold text-red-700">
                    Moderation Record
                  </h3>

                  <div className="rounded-xl border border-red-100 bg-red-50 p-4">
                    <DetailRow
                      label="Reason"
                      value={selectedReview.moderation.reason}
                    />

                    <DetailRow
                      label="Removed by"
                      value={
                        selectedReview.moderation.removedByName
                      }
                    />

                    <DetailRow
                      label="Removed date"
                      value={formatDate(
                        selectedReview.moderation.removedAt
                      )}
                    />
                  </div>
                </section>
              )}

              {!selectedReview.moderation.isRemoved && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedReview(null);
                    openModerationDialog(selectedReview);
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <Trash2 size={16} />
                  Remove This Review
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Moderation confirmation modal */}
      {removingReview && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4"
          onClick={() => {
            if (!submittingRemoval) {
              setRemovingReview(null);
              setModerationReason("");
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="moderation-title"
            className="w-full max-w-lg rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div className="flex items-center gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-50 text-red-600">
                  <ShieldAlert size={20} />
                </div>

                <div>
                  <h2
                    id="moderation-title"
                    className="font-bold text-gray-900"
                  >
                    Remove Customer Review
                  </h2>

                  <p className="text-xs text-gray-500">
                    Moderation confirmation required
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={submittingRemoval}
                onClick={() => {
                  setRemovingReview(null);
                  setModerationReason("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
                aria-label="Close moderation dialog"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div className="rounded-lg border border-red-100 bg-red-50 p-3">
                <p className="text-sm font-semibold text-gray-900">
                  {removingReview.product.name}
                </p>

                <p className="mt-1 line-clamp-3 text-xs text-gray-600">
                  {removingReview.comment}
                </p>
              </div>

              <div>
                <label
                  htmlFor="moderation-reason"
                  className="mb-2 block text-sm font-semibold text-gray-800"
                >
                  Moderation reason{" "}
                  <span className="text-red-600">*</span>
                </label>

                <textarea
                  id="moderation-reason"
                  value={moderationReason}
                  onChange={(event) =>
                    setModerationReason(event.target.value)
                  }
                  rows={5}
                  maxLength={500}
                  placeholder="Explain which platform rule this review violates and why it is being removed..."
                  className="w-full resize-y rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />

                <div className="mt-1 flex items-center justify-between">
                  <p className="text-xs text-gray-500">
                    Minimum 10 characters. Maximum 500.
                  </p>

                  <span className="text-xs text-gray-400">
                    {moderationReason.length}/500
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                <AlertCircle
                  size={16}
                  className="mt-0.5 shrink-0"
                />

                <p>
                  The review will be hidden from normal
                  customer-facing listings. The review and
                  moderation reason will remain in the
                  database for auditing.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={submittingRemoval}
                  onClick={() => {
                    setRemovingReview(null);
                    setModerationReason("");
                  }}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  disabled={
                    submittingRemoval ||
                    moderationReason.trim().length < 10
                  }
                  onClick={() =>
                    void handleRemoveReview()
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingRemoval ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                      Removing...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Confirm Removal
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}