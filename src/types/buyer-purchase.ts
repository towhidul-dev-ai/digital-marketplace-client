
export interface PurchasedProduct {
  productId?: string;
  productName: string;
  productImage?: string;
  quantity?: number;
  price?: number;
}

export interface TransactionInfo {
  transactionId?: string;
  paymentIntentId?: string;
  checkoutSessionId?: string;
  paymentMethod?: string;
  paymentProvider?: string;
  currency?: string;
  paidAt?: string;
  status?: string;
  [key: string]: unknown;
}

export interface BuyerOrder {
  _id: string;
  orderNumber: string;
  purchaseDate: string | null;
  purchasedProducts: PurchasedProduct[];
  totalAmount: number | string;
  currency: string;
  paymentStatus: string;
  orderStatus: string;
  transactionInfo: TransactionInfo | null;
}

export interface BuyerOrdersResponse {
  success: boolean;
  message: string;
  data?: BuyerOrder[];
  totalOrders?: number;
}

export interface BuyerOrderDetailsResponse {
  success: boolean;
  message: string;
  data?: BuyerOrder;
}
