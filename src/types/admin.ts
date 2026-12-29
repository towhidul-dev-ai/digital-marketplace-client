export interface AdminOverview {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingApprovals: number;
  totalOrders: number;
  verifiedGrossRevenue: number;
  paidOrders: number;
}

export interface AdminMonthlySale {
  month: string;
  sales: number;
  revenue: number;
}

export interface AdminMonthlyRegistration {
  month: string;
  registrations: number;
}

export interface AdminCategoryDistribution {
  category: string;
  products: number;
}

export interface AdminOverviewResponse {
  success: boolean;
  overview: AdminOverview;
  monthlySales: AdminMonthlySale[];
  monthlyRegistrations: AdminMonthlyRegistration[];
  categoryDistribution: AdminCategoryDistribution[];
}