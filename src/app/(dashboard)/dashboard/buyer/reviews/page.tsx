
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Edit,
  Loader2,
  MessageSquare,
  Plus,
  Star,
  Trash2,
  X,
} from "lucide-react";

import type {
  BuyerReview,
  BuyerReviewsResponse,
  EligibleReviewProduct,
  BuyerReviewMutationResponse,
} from "@/types/buyer-reviews";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

interface ReviewFormState {
  productId: string;
  rating: number;
  title: string;
  comment: string;
}

const initialForm: ReviewFormState = {
  productId: "",
  rating: 5,
  title: "",
  comment: "",
};

function formatDate(date: string): string {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsedDate);
}

function getErrorMessage(
  data: Partial<BuyerReviewMutationResponse> | null,
  fallback: string
): string {
  return data?.message || fallback;
}

function RatingStars({
  rating,
  interactive = false,
  onChange,
}: {
  rating: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((value) => (
        <button
          key={value}
          type="button"
          disabled={!interactive}
          onClick={() => onChange?.(value)}
          aria-label={`Rate ${value} out of 5`}
          className={
            interactive
              ? "rounded p-0.5 transition hover:scale-110"
              : "cursor-default"
          }
        >
          <Star
            size={interactive ? 27 : 17}
            className={
              value <= rating
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }
          />
        </button>
      ))}
    </div>
  );
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<BuyerReview[]>([]);
  const [eligibleProducts, setEligibleProducts] = useState<
    EligibleReviewProduct[]
  >([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<BuyerReview | null>(
    null
  );

  const [form, setForm] = useState<ReviewFormState>(initialForm);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/buyer/reviews`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const data = (await response.json()) as BuyerReviewsResponse;

      if (response.status === 401) {
        throw new Error("Please sign in to view your reviews.");
      }

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load your reviews.");
      }

      setReviews(data.reviews || []);
      setEligibleProducts(data.eligibleProducts || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchReviews();
  }, [fetchReviews]);

  const openCreateForm = () => {
    if (eligibleProducts.length === 0) return;

    setEditingReview(null);
    setForm({
      ...initialForm,
      productId: eligibleProducts[0].productId,
    });
    setFormOpen(true);
    setError("");
    setSuccess("");
  };

  const openEditForm = (review: BuyerReview) => {
    setEditingReview(review);
    setForm({
      productId: review.productId,
      rating: review.rating,
      title: review.title || "",
      comment: review.comment,
    });
    setFormOpen(true);
    setError("");
    setSuccess("");
  };

  const closeForm = () => {
    if (submitting) return;

    setFormOpen(false);
    setEditingReview(null);
    setForm(initialForm);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!editingReview && !form.productId) {
      setError("Please select a purchased product.");
      return;
    }

    if (!form.comment.trim() || form.comment.trim().length < 5) {
      setError("Your review must contain at least 5 characters.");
      return;
    }

    if (form.comment.length > 2000 || form.title.length > 100) {
      setError("Your review title or text is too long.");
      return;
    }

    setSubmitting(true);

    try {
      const isEditing = Boolean(editingReview);

      const endpoint = isEditing
        ? `${API_URL}/api/buyer/reviews/${editingReview?._id}`
        : `${API_URL}/api/buyer/reviews`;

      const response = await fetch(endpoint, {
        method: isEditing ? "PATCH" : "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...(isEditing ? {} : { productId: form.productId }),
          rating: form.rating,
          title: form.title.trim(),
          comment: form.comment.trim(),
        }),
      });

      const data =
        (await response.json()) as BuyerReviewMutationResponse;

      if (response.status === 401) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      if (!response.ok || !data.success) {
        throw new Error(
          getErrorMessage(data, "Unable to save your review.")
        );
      }

      setSuccess(
        isEditing
          ? "Your review has been updated."
          : "Your review has been submitted."
      );

      setFormOpen(false);
      setEditingReview(null);
      setForm(initialForm);

      await fetchReviews();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to save your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (review: BuyerReview) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete your review for "${review.productName}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");
    setDeletingId(review._id);

    try {
      const response = await fetch(
        `${API_URL}/api/buyer/reviews/${review._id}`,
        {
          method: "DELETE",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data =
        (await response.json()) as BuyerReviewMutationResponse;

      if (response.status === 401) {
        throw new Error("Please sign in again.");
      }

      if (!response.ok || !data.success) {
        throw new Error(
          getErrorMessage(data, "Unable to delete your review.")
        );
      }

      setReviews((current) =>
        current.filter((item) => item._id !== review._id)
      );

      setEligibleProducts((current) => [
        ...current,
        {
          productId: review.productId,
          productName: review.productName,
          productImage: review.productImage,
        },
      ]);

      setSuccess("Your review has been deleted.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to delete your review."
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
            <MessageSquare size={17} />
            Buyer Dashboard
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            My Reviews
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage the reviews you have submitted for purchased products.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          disabled={eligibleProducts.length === 0}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <Plus size={18} />
          Write a Review
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-800"
        >
          {success}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Total Reviews</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {reviews.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Products Eligible</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {eligibleProducts.length}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <p className="text-sm text-gray-500">Average Rating</p>
          <p className="mt-2 text-3xl font-bold text-gray-900">
            {reviews.length
              ? (
                  reviews.reduce((sum, review) => sum + review.rating, 0) /
                  reviews.length
                ).toFixed(1)
              : "—"}
            <span className="ml-1 text-base font-normal text-gray-400">
              / 5
            </span>
          </p>
        </div>
      </div>

      {/* Review list */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">
            Your Submitted Reviews
          </h2>

          <span className="text-sm text-gray-500">
            {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </span>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-700">
              <MessageSquare size={25} />
            </div>

            <h3 className="mt-4 text-lg font-semibold text-gray-900">
              No reviews yet
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              After purchasing a product successfully, you can share your
              experience here.
            </p>

            {eligibleProducts.length > 0 && (
              <button
                type="button"
                onClick={openCreateForm}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
              >
                <Plus size={17} />
                Write your first review
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {reviews.map((review) => (
              <article
                key={review._id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
              >
                <div className="flex flex-col gap-5 sm:flex-row">
                  {/* Product image */}
                  <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg bg-gray-100">
                    {review.productImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={review.productImage}
                        alt={review.productName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gray-400">
                        <MessageSquare size={28} />
                      </div>
                    )}
                  </div>

                  {/* Review content */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {review.productName}
                        </h3>

                        <div className="mt-2 flex flex-wrap items-center gap-3">
                          <RatingStars rating={review.rating} />
                          <span className="text-xs text-gray-500">
                            {formatDate(review.createdAt)}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditForm(review)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                        >
                          <Edit size={15} />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleDelete(review)}
                          disabled={deletingId === review._id}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === review._id ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Trash2 size={15} />
                          )}
                          Delete
                        </button>
                      </div>
                    </div>

                    {review.title && (
                      <h4 className="mt-4 font-medium text-gray-800">
                        {review.title}
                      </h4>
                    )}

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                      {review.comment}
                    </p>

                    {review.updatedAt &&
                      review.updatedAt !== review.createdAt && (
                        <p className="mt-3 text-xs text-gray-400">
                          Updated {formatDate(review.updatedAt)}
                        </p>
                      )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Review form modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeForm();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-form-title"
            className="my-8 w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="review-form-title"
                  className="text-xl font-bold text-gray-900"
                >
                  {editingReview ? "Edit Review" : "Write a Review"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Share your experience with this product.
                </p>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={submitting}
                aria-label="Close review form"
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              {!editingReview && (
                <div>
                  <label
                    htmlFor="productId"
                    className="mb-2 block text-sm font-medium text-gray-700"
                  >
                    Purchased Product
                  </label>

                  <select
                    id="productId"
                    value={form.productId}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        productId: event.target.value,
                      }))
                    }
                    required
                    className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                  >
                    {eligibleProducts.map((product) => (
                      <option
                        key={product.productId}
                        value={product.productId}
                      >
                        {product.productName}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {editingReview && (
                <div className="rounded-lg bg-gray-50 p-4">
                  <p className="text-sm font-medium text-gray-800">
                    {editingReview.productName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    You can edit your rating and review text.
                  </p>
                </div>
              )}

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Your Rating
                </label>

                <div className="flex items-center gap-3">
                  <RatingStars
                    rating={form.rating}
                    interactive
                    onChange={(rating) =>
                      setForm((current) => ({ ...current, rating }))
                    }
                  />

                  <span className="text-sm font-medium text-gray-600">
                    {form.rating}/5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reviewTitle"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Review Title
                  <span className="ml-1 font-normal text-gray-400">
                    (Optional)
                  </span>
                </label>

                <input
                  id="reviewTitle"
                  type="text"
                  maxLength={100}
                  value={form.title}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      title: event.target.value,
                    }))
                  }
                  placeholder="Summarize your experience"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />
              </div>

              <div>
                <label
                  htmlFor="reviewComment"
                  className="mb-2 block text-sm font-medium text-gray-700"
                >
                  Your Review
                </label>

                <textarea
                  id="reviewComment"
                  rows={5}
                  maxLength={2000}
                  required
                  minLength={5}
                  value={form.comment}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      comment: event.target.value,
                    }))
                  }
                  placeholder="Tell others about your experience..."
                  className="w-full resize-y rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {form.comment.length}/2000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={submitting}
                  className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && (
                    <Loader2 size={17} className="animate-spin" />
                  )}
                  {submitting
                    ? "Saving..."
                    : editingReview
                      ? "Update Review"
                      : "Submit Review"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
