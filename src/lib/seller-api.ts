import { BestSellingProductsResponse, SellerMonthlyStatisticsResponse, SellerOverviewResponse } from "./seller";



const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

async function sellerRequest<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const data = (await response.json()) as T & {
    success?: boolean;
    message?: string;
  };

  if (response.status === 401) {
    throw new Error("Please sign in to access your seller dashboard.");
  }

  if (response.status === 403) {
    throw new Error("Your account does not have seller access.");
  }

  if (!response.ok || data.success === false) {
    throw new Error(
      data.message || "Unable to retrieve seller dashboard data."
    );
  }

  return data;
}

export const sellerApi = {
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

  async getDashboardData() {
    const [overview, monthly, bestSelling] = await Promise.all([
      this.getOverview(),
      this.getMonthlyStatistics(),
      this.getBestSellingProducts(),
    ]);

    return {
      overview: overview.overview,
      year: monthly.year,
      monthlyStatistics: monthly.statistics,
      bestSellingProducts: bestSelling.products,
    };
  },
};
