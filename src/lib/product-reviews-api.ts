
const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export interface ProductReview {
  _id: string;
  buyerId: string;
  productId: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  verifiedPurchase: boolean;
}

export interface BuyerReview {
  _id: string;
  buyerId: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

interface ApiMessage {
  message?: string;
}

export interface PublicProductReviewsResponse {
  success: boolean;
  reviews: ProductReview[];
  averageRating: number;
  totalReviews: number;
}

export interface BuyerReviewsResponse {
  success: boolean;
  reviews: BuyerReview[];
  eligibleProducts: {
    productId: string;
    productName: string;
    productImage: string;
  }[];
}

interface ReviewMutationResponse {
  success: boolean;
  message: string;
  review?: BuyerReview;
}

async function getErrorMessage(
  response: Response
): Promise<string> {
  try {
    const result: unknown = await response.json();

    if (
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof (result as ApiMessage).message === "string"
    ) {
      return (result as ApiMessage).message!;
    }
  } catch {
    // Use fallback below.
  }

  return "Something went wrong. Please try again.";
}

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API_URL}${url}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options?.body
        ? { "Content-Type": "application/json" }
        : {}),
      ...options?.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return (await response.json()) as T;
}

export const productReviewsApi = {
  getPublicReviews(productId: string) {
    return request<PublicProductReviewsResponse>(
      `/api/products/${encodeURIComponent(productId)}/reviews`
    );
  },

  getBuyerReviews() {
    return request<BuyerReviewsResponse>(
      "/api/buyer/reviews"
    );
  },

  createReview(data: {
    productId: string;
    rating: number;
    title: string;
    comment: string;
  }) {
    return request<ReviewMutationResponse>(
      "/api/buyer/reviews",
      {
        method: "POST",
        body: JSON.stringify(data),
      }
    );
  },

  updateReview(
    reviewId: string,
    data: {
      rating: number;
      title: string;
      comment: string;
    }
  ) {
    return request<ReviewMutationResponse>(
      `/api/buyer/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(data),
      }
    );
  },

  deleteReview(reviewId: string) {
    return request<{
      success: boolean;
      message: string;
    }>(
      `/api/buyer/reviews/${encodeURIComponent(reviewId)}`,
      {
        method: "DELETE",
      }
    );
  },
};
