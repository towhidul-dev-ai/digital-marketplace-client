
export interface PurchaseProduct {
  productId?: string;
  productName?: string;
  name?: string;
  image?: string | null;
  productImage?: string | null;
  quantity?: number;
  price?: number;
  unitPrice?: number;
}

export interface BuyerPurchase {
  _id: string;
  orderId?: string;
  buyerId: string;
  createdAt?: string;
  purchaseDate?: string;
  products?: PurchaseProduct[];
  totalAmount?: number;
  paymentStatus?: string;
  orderStatus?: string;
  transactionId?: string;
  stripePaymentIntentId?: string;
  stripeCheckoutSessionId?: string;
  paymentMethod?: string;
  currency?: string;
}

export interface BuyerPurchasesResponse {
  success: boolean;
  message?: string;
  data?: {
    purchases: BuyerPurchase[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface BuyerPurchaseDetailsResponse {
  success: boolean;
  message?: string;
  data?: BuyerPurchase;
}
