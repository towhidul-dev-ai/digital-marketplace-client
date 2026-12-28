
export interface SellerEarning {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  purchaseDate: string;
  quantity: number;
  unitPrice: number;
  grossSale: number;
  commissionRate: number;
  commission: number;
  netEarnings: number;
  paymentStatus: "paid";
}

export interface SellerEarningsSummary {
  totalGrossSales: number;
  totalCommission: number;
  totalNetEarnings: number;
  totalItemsSold: number;
  totalOrders: number;
  commissionRate: number;
}

export interface SellerEarningsResponse {
  success: boolean;
  summary: SellerEarningsSummary;
  earnings: SellerEarning[];
}
