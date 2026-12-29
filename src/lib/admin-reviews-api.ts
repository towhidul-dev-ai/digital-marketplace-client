import type {
  AdminReviewDetailsResponse,
  AdminReviewsResponse,
  RemoveAdminReviewResponse,
} from "@/types/admin-review";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

export interface AdminReviewsFilters {
  page?: number;
  limit?: number;
  search?: string;
  rating?: string;
  includeRemoved?: boolean;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        ...options.headers,
      },
    }
  );

  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Something went wrong.";

    throw new Error(message);
  }

  return data as T;
}

export const adminReviewsApi = {
  getReviews(
    filters: AdminReviewsFilters = {}
  ): Promise<AdminReviewsResponse> {
    const params = new URLSearchParams();

    params.set("page", String(filters.page ?? 1));
    params.set("limit", String(filters.limit ?? 10));

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.rating && filters.rating !== "all") {
      params.set("rating", filters.rating);
    }

    if (filters.includeRemoved) {
      params.set("includeRemoved", "true");
    }

    return request<AdminReviewsResponse>(
      `/api/admin/reviews?${params.toString()}`
    );
  },

  getReview(
    id: string
  ): Promise<AdminReviewDetailsResponse> {
    return request<AdminReviewDetailsResponse>(
      `/api/admin/reviews/${encodeURIComponent(id)}`
    );
  },

  removeReview(
    id: string,
    reason: string
  ): Promise<RemoveAdminReviewResponse> {
    return request<RemoveAdminReviewResponse>(
      `/api/admin/reviews/${encodeURIComponent(id)}/remove`,
      {
        method: "PATCH",
        body: JSON.stringify({ reason }),
      }
    );
  },
};