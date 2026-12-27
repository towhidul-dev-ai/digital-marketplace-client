export type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded";

export type OrderStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";

export interface BuyerPurchase {
  id: string;
  orderId: string;
  purchaseDate: string;
  products: {
    productId: string;
    name: string;
    image?: string;
    price: number;
  }[];
  totalAmount: number;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
}