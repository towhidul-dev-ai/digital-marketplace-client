
export interface SellerSale {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  purchaseDate: string;
  quantity: number;
  unitPrice: number;
  grossSale: number;
  commission: number;
  commissionRate: number;
  netEarnings: number;
}

export interface SellerSalesSummary {
  totalSales: number;
  totalCommission: number;
  totalEarnings: number;
  totalItemsSold: number;
  totalOrders: number;
}

export interface SellerSalesResponse {
  success: boolean;
  summary: SellerSalesSummary;
  sales: SellerSale[];
}
