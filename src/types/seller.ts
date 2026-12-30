

export interface SellerOverview {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  totalSales: number;
  totalRevenue: number;
  estimatedEarnings: number;
  averageRating: number;
}

export interface SellerOverviewResponse {
  success: boolean;
  overview: SellerOverview;
  message?: string;
}

export interface SellerMonthlyStatistic {
  month: number;
  sales: number;
  revenue: number;
  earnings: number;
}

export interface SellerMonthlyStatisticsResponse {
  success: boolean;
  year: number;
  statistics: SellerMonthlyStatistic[];
  message?: string;
}

export interface BestSellingProduct {
  productId: string;
  productName: string;
  productImage: string;
  unitsSold: number;
  totalSales: number;
}

export interface BestSellingProductsResponse {
  success: boolean;
  products: BestSellingProduct[];
  message?: string;
}
