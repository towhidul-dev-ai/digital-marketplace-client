
// import type {
//   BestSellingProductsResponse,
//   SellerMonthlyStatisticsResponse,
//   SellerOverviewResponse,
// } from "./seller";

// import type {
//   CreateSellerProductInput,
//   CreateSellerProductResponse,
//   SellerCategoriesResponse,
//   SellerProductsResponse,
//   SellerProductResponse,
//   ArchiveSellerProductResponse,
// } from "@/types/seller-product";

// import type { SellerSalesResponse } from "@/types/seller-sales";
// import type { SellerEarningsResponse } from "@/types/seller-earnings";
// import type { SellerReviewsResponse } from "@/types/seller-reviews";

// import type {
//   SellerProfileResponse,
//   UpdateSellerProfileInput,
//   UpdateSellerProfileResponse,
//   PublicSellerProfileResponse,
// } from "@/types/seller-profile";

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
// ).replace(/\/+$/, "");

// // ==========================================
// // API RESPONSE TYPES
// // ==========================================

// interface ApiErrorResponse {
//   success?: boolean;
//   message?: string;
// }

// // ==========================================
// // SELLER API REQUEST HANDLER
// // ==========================================

// async function sellerRequest<T>(
//   endpoint: string,
//   options: RequestInit = {}
// ): Promise<T> {
//   let response: Response;

//   try {
//     response = await fetch(`${API_URL}${endpoint}`, {
//       ...options,
//       credentials: "include",
//       cache: "no-store",
//       headers: {
//         Accept: "application/json",
//         ...options.headers,
//       },
//     });
//   } catch {
//     throw new Error(
//       "Unable to connect to the server. Please check your connection."
//     );
//   }

//   const responseText = await response.text();

//   let data: (T & ApiErrorResponse) | null = null;

//   if (responseText.trim()) {
//     try {
//       data = JSON.parse(responseText) as T & ApiErrorResponse;
//     } catch {
//       throw new Error(
//         "The server returned an invalid response. Please try again."
//       );
//     }
//   }

//   if (response.status === 401) {
//     throw new Error(
//       "Please sign in to access your seller dashboard."
//     );
//   }

//   if (response.status === 403) {
//     throw new Error(
//       "Your account does not have seller access."
//     );
//   }

//   if (response.status === 404) {
//     throw new Error(
//       data?.message || "The requested resource was not found."
//     );
//   }

//   if (!response.ok || data?.success === false) {
//     throw new Error(
//       data?.message || "Unable to complete your request."
//     );
//   }

//   if (!data) {
//     throw new Error(
//       "The server returned an empty response."
//     );
//   }

//   return data;
// }

// // ==========================================
// // SELLER API
// // ==========================================

// export const sellerApi = {
//   // ==========================================
//   // SELLER DASHBOARD
//   // ==========================================

//   getOverview(): Promise<SellerOverviewResponse> {
//     return sellerRequest<SellerOverviewResponse>(
//       "/api/seller/overview"
//     );
//   },

//   getMonthlyStatistics(): Promise<SellerMonthlyStatisticsResponse> {
//     return sellerRequest<SellerMonthlyStatisticsResponse>(
//       "/api/seller/monthly-statistics"
//     );
//   },

//   getBestSellingProducts(): Promise<BestSellingProductsResponse> {
//     return sellerRequest<BestSellingProductsResponse>(
//       "/api/seller/best-selling-products"
//     );
//   },

//   async getDashboardData() {
//     const [
//       overview,
//       monthly,
//       bestSelling,
//     ] = await Promise.all([
//       sellerRequest<SellerOverviewResponse>(
//         "/api/seller/overview"
//       ),
//       sellerRequest<SellerMonthlyStatisticsResponse>(
//         "/api/seller/monthly-statistics"
//       ),
//       sellerRequest<BestSellingProductsResponse>(
//         "/api/seller/best-selling-products"
//       ),
//     ]);

//     return {
//       overview: overview.overview,
//       year: monthly.year,
//       monthlyStatistics: monthly.statistics,
//       bestSellingProducts: bestSelling.products,
//     };
//   },

//   // ==========================================
//   // PRODUCT CATEGORIES
//   // ==========================================

//   getCategories(): Promise<SellerCategoriesResponse> {
//     return sellerRequest<SellerCategoriesResponse>(
//       "/api/seller/categories"
//     );
//   },

//   // ==========================================
//   // CREATE PRODUCT
//   // ==========================================

//   createProduct(
//     payload: CreateSellerProductInput
//   ): Promise<CreateSellerProductResponse> {
//     return sellerRequest<CreateSellerProductResponse>(
//       "/api/seller/products",
//       {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       }
//     );
//   },

//   // ==========================================
//   // SELLER PRODUCTS
//   // ==========================================

//   getProducts(): Promise<SellerProductsResponse> {
//     return sellerRequest<SellerProductsResponse>(
//       "/api/seller/products"
//     );
//   },

//   getProduct(id: string): Promise<SellerProductResponse> {
//     return sellerRequest<SellerProductResponse>(
//       `/api/seller/products/${encodeURIComponent(id)}`
//     );
//   },

//   updateProduct(
//     id: string,
//     payload: Partial<CreateSellerProductInput>
//   ): Promise<SellerProductResponse> {
//     return sellerRequest<SellerProductResponse>(
//       `/api/seller/products/${encodeURIComponent(id)}`,
//       {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       }
//     );
//   },

//   archiveProduct(
//     id: string
//   ): Promise<ArchiveSellerProductResponse> {
//     return sellerRequest<ArchiveSellerProductResponse>(
//       `/api/seller/products/${encodeURIComponent(id)}`,
//       {
//         method: "DELETE",
//       }
//     );
//   },

//   // ==========================================
//   // SELLER SALES
//   // ==========================================

//   getSales(): Promise<SellerSalesResponse> {
//     return sellerRequest<SellerSalesResponse>(
//       "/api/seller/sales"
//     );
//   },

//   // ==========================================
//   // SELLER EARNINGS
//   // ==========================================

//   getEarnings(): Promise<SellerEarningsResponse> {
//     return sellerRequest<SellerEarningsResponse>(
//       "/api/seller/earnings"
//     );
//   },

//   // ==========================================
//   // SELLER REVIEWS
//   // ==========================================

//   getReviews(filters?: {
//     productId?: string;
//     rating?: number;
//   }): Promise<SellerReviewsResponse> {
//     const params = new URLSearchParams();

//     if (filters?.productId) {
//       params.set("productId", filters.productId);
//     }

//     if (filters?.rating) {
//       params.set("rating", String(filters.rating));
//     }

//     const query = params.toString();

//     return sellerRequest<SellerReviewsResponse>(
//       `/api/seller/reviews${query ? `?${query}` : ""}`
//     );
//   },

//   // ==========================================
//   // SELLER PROFILE
//   // ==========================================

//   getProfile(): Promise<SellerProfileResponse> {
//     return sellerRequest<SellerProfileResponse>(
//       "/api/seller/profile"
//     );
//   },

//   updateProfile(
//     payload: UpdateSellerProfileInput
//   ): Promise<UpdateSellerProfileResponse> {
//     return sellerRequest<UpdateSellerProfileResponse>(
//       "/api/seller/profile",
//       {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify(payload),
//       }
//     );
//   },

//   // ==========================================
//   // PUBLIC SELLER PROFILE
//   // ==========================================

//   getPublicProfile(
//     sellerId: string
//   ): Promise<PublicSellerProfileResponse> {
//     return sellerRequest<PublicSellerProfileResponse>(
//       `/api/sellers/${encodeURIComponent(sellerId)}/profile`
//     );
//   },
// };


import type {
  BestSellingProductsResponse,
  SellerMonthlyStatisticsResponse,
  SellerOverviewResponse,
  SellerOverview,
  SellerMonthlyStatistic,
  BestSellingProduct,
} from "../types/seller";

import type {
  CreateSellerProductInput,
  CreateSellerProductResponse,
  SellerCategoriesResponse,
  SellerProductsResponse,
  SellerProductResponse,
  ArchiveSellerProductResponse,
} from "@/types/seller-product";

import type { SellerSalesResponse } from "@/types/seller-sales";
import type { SellerEarningsResponse } from "@/types/seller-earnings";
import type { SellerReviewsResponse } from "@/types/seller-reviews";

import type {
  SellerProfileResponse,
  UpdateSellerProfileInput,
  UpdateSellerProfileResponse,
  PublicSellerProfileResponse,
} from "@/types/seller-profile";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

// ==========================================
// API RESPONSE TYPES
// ==========================================

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

export interface SellerDashboardData {
  overview: SellerOverview;
  year: number;
  monthlyStatistics: SellerMonthlyStatistic[];
  bestSellingProducts: BestSellingProduct[];
}

// ==========================================
// SELLER API REQUEST HANDLER
// ==========================================

async function sellerRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      cache: "no-store",
      headers: {
        Accept: "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Please check your connection."
    );
  }

  const responseText = await response.text();

  let data: (T & ApiErrorResponse) | null = null;

  if (responseText.trim()) {
    try {
      data = JSON.parse(responseText) as T & ApiErrorResponse;
    } catch {
      throw new Error(
        "The server returned an invalid response. Please try again."
      );
    }
  }

  if (response.status === 401) {
    throw new Error(
      "Please sign in to access your seller dashboard."
    );
  }

  if (response.status === 403) {
    throw new Error(
      "Your account does not have seller access."
    );
  }

  if (response.status === 404) {
    throw new Error(
      data?.message || "The requested resource was not found."
    );
  }

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.message || "Unable to complete your request."
    );
  }

  if (!data) {
    throw new Error(
      "The server returned an empty response."
    );
  }

  return data;
}

// ==========================================
// SELLER API
// ==========================================

export const sellerApi = {
  // ==========================================
  // SELLER DASHBOARD
  // ==========================================

  getOverview(): Promise<SellerOverviewResponse> {
    return sellerRequest<SellerOverviewResponse>(
      "/api/seller/overview"
    );
  },

  getMonthlyStatistics(): Promise<SellerMonthlyStatisticsResponse> {
    return sellerRequest<SellerMonthlyStatisticsResponse>(
      "/api/seller/monthly-statistics"
    );
  },

  getBestSellingProducts(): Promise<BestSellingProductsResponse> {
    return sellerRequest<BestSellingProductsResponse>(
      "/api/seller/best-selling-products"
    );
  },

  async getDashboardData(): Promise<SellerDashboardData> {
    const [overview, monthly, bestSelling] = await Promise.all([
      sellerRequest<SellerOverviewResponse>(
        "/api/seller/overview"
      ),
      sellerRequest<SellerMonthlyStatisticsResponse>(
        "/api/seller/monthly-statistics"
      ),
      sellerRequest<BestSellingProductsResponse>(
        "/api/seller/best-selling-products"
      ),
    ]);

    return {
      overview: overview.overview,
      year: monthly.year,
      monthlyStatistics: monthly.statistics,
      bestSellingProducts: bestSelling.products,
    };
  },

  // ==========================================
  // PRODUCT CATEGORIES
  // ==========================================

  getCategories(): Promise<SellerCategoriesResponse> {
    return sellerRequest<SellerCategoriesResponse>(
      "/api/seller/categories"
    );
  },

  // ==========================================
  // CREATE PRODUCT
  // ==========================================

  createProduct(
    payload: CreateSellerProductInput
  ): Promise<CreateSellerProductResponse> {
    return sellerRequest<CreateSellerProductResponse>(
      "/api/seller/products",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // SELLER PRODUCTS
  // ==========================================

  getProducts(): Promise<SellerProductsResponse> {
    return sellerRequest<SellerProductsResponse>(
      "/api/seller/products"
    );
  },

  getProduct(id: string): Promise<SellerProductResponse> {
    return sellerRequest<SellerProductResponse>(
      `/api/seller/products/${encodeURIComponent(id)}`
    );
  },

  updateProduct(
    id: string,
    payload: Partial<CreateSellerProductInput>
  ): Promise<SellerProductResponse> {
    return sellerRequest<SellerProductResponse>(
      `/api/seller/products/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
  },

  archiveProduct(
    id: string
  ): Promise<ArchiveSellerProductResponse> {
    return sellerRequest<ArchiveSellerProductResponse>(
      `/api/seller/products/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
  },

  // ==========================================
  // SELLER SALES
  // ==========================================

  getSales(): Promise<SellerSalesResponse> {
    return sellerRequest<SellerSalesResponse>(
      "/api/seller/sales"
    );
  },

  // ==========================================
  // SELLER EARNINGS
  // ==========================================

  getEarnings(): Promise<SellerEarningsResponse> {
    return sellerRequest<SellerEarningsResponse>(
      "/api/seller/earnings"
    );
  },

  // ==========================================
  // SELLER REVIEWS
  // ==========================================

  getReviews(filters?: {
    productId?: string;
    rating?: number;
  }): Promise<SellerReviewsResponse> {
    const params = new URLSearchParams();

    if (filters?.productId) {
      params.set("productId", filters.productId);
    }

    if (filters?.rating) {
      params.set("rating", String(filters.rating));
    }

    const query = params.toString();

    return sellerRequest<SellerReviewsResponse>(
      `/api/seller/reviews${query ? `?${query}` : ""}`
    );
  },

  // ==========================================
  // SELLER PROFILE
  // ==========================================

  getProfile(): Promise<SellerProfileResponse> {
    return sellerRequest<SellerProfileResponse>(
      "/api/seller/profile"
    );
  },

  updateProfile(
    payload: UpdateSellerProfileInput
  ): Promise<UpdateSellerProfileResponse> {
    return sellerRequest<UpdateSellerProfileResponse>(
      "/api/seller/profile",
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );
  },

  // ==========================================
  // PUBLIC SELLER PROFILE
  // ==========================================

  getPublicProfile(
    sellerId: string
  ): Promise<PublicSellerProfileResponse> {
    return sellerRequest<PublicSellerProfileResponse>(
      `/api/sellers/${encodeURIComponent(sellerId)}/profile`
    );
  },
};

