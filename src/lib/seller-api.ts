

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

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
// ).replace(/\/+$/, "");

// // ==========================================
// // SELLER API REQUEST HANDLER
// // ==========================================

// async function sellerRequest<T>(
//   endpoint: string,
//   options: RequestInit = {}
// ): Promise<T> {
//   const response = await fetch(`${API_URL}${endpoint}`, {
//     ...options,
//     credentials: "include",
//     cache: "no-store",
//     headers: {
//       Accept: "application/json",
//       ...options.headers,
//     },
//   });

//   const responseText = await response.text();

//   let data: (T & {
//     success?: boolean;
//     message?: string;
//   }) | null = null;

//   if (responseText) {
//     try {
//       data = JSON.parse(responseText) as T & {
//         success?: boolean;
//         message?: string;
//       };
//     } catch {
//       throw new Error("The server returned an invalid response.");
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

//   if (!response.ok || data?.success === false) {
//     throw new Error(
//       data?.message || "Unable to complete your request."
//     );
//   }

//   if (!data) {
//     throw new Error("The server returned an empty response.");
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
//     return sellerRequest("/api/seller/overview");
//   },

//   getMonthlyStatistics(): Promise<SellerMonthlyStatisticsResponse> {
//     return sellerRequest("/api/seller/monthly-statistics");
//   },

//   getBestSellingProducts(): Promise<BestSellingProductsResponse> {
//     return sellerRequest("/api/seller/best-selling-products");
//   },

//   async getDashboardData() {
//     const [overview, monthly, bestSelling] = await Promise.all([
//       sellerRequest<SellerOverviewResponse>("/api/seller/overview"),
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
//     return sellerRequest("/api/seller/categories");
//   },

//   // ==========================================
//   // CREATE PRODUCT
//   // ==========================================

//   createProduct(
//     payload: CreateSellerProductInput
//   ): Promise<CreateSellerProductResponse> {
//     return sellerRequest("/api/seller/products", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//       },
//       body: JSON.stringify(payload),
//     });
//   },

//   // ==========================================
//   // SELLER PRODUCTS
//   // ==========================================

//   getProducts(): Promise<SellerProductsResponse> {
//     return sellerRequest("/api/seller/products");
//   },

//   getProduct(id: string): Promise<SellerProductResponse> {
//     return sellerRequest(
//       `/api/seller/products/${encodeURIComponent(id)}`
//     );
//   },

//   updateProduct(
//     id: string,
//     payload: Partial<CreateSellerProductInput>
//   ): Promise<SellerProductResponse> {
//     return sellerRequest(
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
//     return sellerRequest(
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
//     return sellerRequest("/api/seller/sales");
//   },

//   // ==========================================
//   // SELLER EARNINGS
//   // ==========================================

//   getEarnings(): Promise<SellerEarningsResponse> {
//     return sellerRequest("/api/seller/earnings");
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

//     return sellerRequest(
//       `/api/seller/reviews${query ? `?${query}` : ""}`
//     );
//   },
// };



import type {
  BestSellingProductsResponse,
  SellerMonthlyStatisticsResponse,
  SellerOverviewResponse,
} from "./seller";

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
// SELLER API REQUEST HANDLER
// ==========================================

async function sellerRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...options.headers,
    },
  });

  const responseText = await response.text();

  let data: (T & {
    success?: boolean;
    message?: string;
  }) | null = null;

  if (responseText) {
    try {
      data = JSON.parse(responseText) as T & {
        success?: boolean;
        message?: string;
      };
    } catch {
      throw new Error("The server returned an invalid response.");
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

  if (!response.ok || data?.success === false) {
    throw new Error(
      data?.message || "Unable to complete your request."
    );
  }

  if (!data) {
    throw new Error("The server returned an empty response.");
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
    return sellerRequest("/api/seller/overview");
  },

  getMonthlyStatistics(): Promise<SellerMonthlyStatisticsResponse> {
    return sellerRequest("/api/seller/monthly-statistics");
  },

  getBestSellingProducts(): Promise<BestSellingProductsResponse> {
    return sellerRequest("/api/seller/best-selling-products");
  },

  async getDashboardData() {
    const [overview, monthly, bestSelling] = await Promise.all([
      sellerRequest<SellerOverviewResponse>("/api/seller/overview"),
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
    return sellerRequest("/api/seller/categories");
  },

  // ==========================================
  // CREATE PRODUCT
  // ==========================================

  createProduct(
    payload: CreateSellerProductInput
  ): Promise<CreateSellerProductResponse> {
    return sellerRequest("/api/seller/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // SELLER PRODUCTS
  // ==========================================

  getProducts(): Promise<SellerProductsResponse> {
    return sellerRequest("/api/seller/products");
  },

  getProduct(id: string): Promise<SellerProductResponse> {
    return sellerRequest(
      `/api/seller/products/${encodeURIComponent(id)}`
    );
  },

  updateProduct(
    id: string,
    payload: Partial<CreateSellerProductInput>
  ): Promise<SellerProductResponse> {
    return sellerRequest(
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
    return sellerRequest(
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
    return sellerRequest("/api/seller/sales");
  },

  // ==========================================
  // SELLER EARNINGS
  // ==========================================

  getEarnings(): Promise<SellerEarningsResponse> {
    return sellerRequest("/api/seller/earnings");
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

    return sellerRequest(
      `/api/seller/reviews${query ? `?${query}` : ""}`
    );
  },

  // ==========================================
  // SELLER PROFILE
  // ==========================================

  getProfile(): Promise<SellerProfileResponse> {
    return sellerRequest("/api/seller/profile");
  },

  updateProfile(
    payload: UpdateSellerProfileInput
  ): Promise<UpdateSellerProfileResponse> {
    return sellerRequest("/api/seller/profile", {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
  },

  // ==========================================
  // PUBLIC SELLER PROFILE
  // ==========================================

  getPublicProfile(
    sellerId: string
  ): Promise<PublicSellerProfileResponse> {
    return sellerRequest(
      `/api/sellers/${encodeURIComponent(sellerId)}/profile`
    );
  },
};
