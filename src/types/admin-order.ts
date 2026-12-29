export type AdminOrderStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled"
  | "refunded"
  | "unknown";

export type AdminPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "refunded"
  | "unknown";

export interface AdminOrderBuyer {
  id: string;
  name: string;
  email: string;
}

export interface AdminOrderItem {
  productId: string;
  productName: string;
  thumbnail: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface AdminOrder {
  id: string;
  orderNumber: string;
  buyer: AdminOrderBuyer;
  items: AdminOrderItem[];
  totalAmount: number;
  currency: string;
  orderStatus: AdminOrderStatus;
  paymentStatus: AdminPaymentStatus;
  stripeCheckoutSessionId: string | null;
  stripePaymentIntentId: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  paidAt: string | null;
  completedAt: string | null;
}

export interface AdminOrderActivity {
  id: string;
  action: string;
  description: string;
  actor: string;
  actorName: string;
  createdAt: string | null;
}

export interface AdminOrderStatistics {
  total: number;
  pending: number;
  processing: number;
  completed: number;
  cancelled: number;
}

export interface AdminOrderPagination {
  page: number;
  limit: number;
  totalOrders: number;
  totalPages: number;
}

export interface AdminOrdersResponse {
  success: boolean;
  orders: AdminOrder[];
  statistics: AdminOrderStatistics;
  pagination: AdminOrderPagination;
}

export interface AdminOrderDetailsResponse {
  success: boolean;
  order: AdminOrder;
  activities: AdminOrderActivity[];
}