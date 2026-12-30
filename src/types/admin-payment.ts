
export type AdminPaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded"
  | string;

export interface AdminPaymentBuyer {
  id: string;
  name: string;
  email: string;
}

export interface AdminPaymentGatewayValidation {
  verified: boolean;
  eventType: string;
  gatewayStatus: string;
  validatedAt: string | null;
  webhookEventId: string;
  checkoutSessionId: string;
  paymentIntentId: string;
}

export interface AdminPayment {
  id: string;
  transactionId: string;
  orderId: string;
  orderDatabaseId: string;
  buyer: AdminPaymentBuyer;
  paymentGateway: string;
  amount: number;
  currency: string;
  status: AdminPaymentStatus;
  validationDate: string | null;
  createdAt: string | null;
  gatewayValidation: AdminPaymentGatewayValidation;
}

export interface AdminPaymentStatistics {
  totalPayments: number;
  paidPayments: number;
  pendingPayments: number;
  failedPayments: number;
  cancelledPayments: number;
  refundedPayments: number;
}

export interface AdminPaymentPagination {
  page: number;
  limit: number;
  totalPayments: number;
  totalPages: number;
}

export interface AdminPaymentsResponse {
  success: boolean;
  payments: AdminPayment[];
  statistics: AdminPaymentStatistics;
  pagination: AdminPaymentPagination;
}

export interface AdminPaymentDetailsResponse {
  success: boolean;
  payment: AdminPayment;
}
