
export interface BuyerStats {
  totalPurchases: number;
  totalAmountSpent: number;
  totalDownloadedProducts: number;
  totalReviews: number;
}

export interface BuyerRecentPurchase {
  _id: string;
  orderId?: string;
  createdAt?: string;
  purchaseDate?: string;
  totalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  products?: Array<{
    productId?: string;
    productName?: string;
    name?: string;
    quantity?: number;
  }>;
}

export interface BuyerRecentDownload {
  _id: string;
  productId: string;
  productName: string;
  productImage: string | null;
  lastAccessedAt: string | null;
}

export interface BuyerOverview {
  stats: BuyerStats;
  recentPurchases: BuyerRecentPurchase[];
  recentDownloads: BuyerRecentDownload[];
}

export interface BuyerOverviewApiResponse {
  success: boolean;
  message?: string;
  data?: BuyerOverview;
}
