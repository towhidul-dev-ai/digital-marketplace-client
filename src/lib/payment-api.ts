
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface CreateCheckoutResponse {
  success: boolean;
  message: string;
  checkoutUrl?: string;
  orderId?: string;
}

interface PaymentStatusResponse {
  success: boolean;
  paymentStatus: "pending" | "paid" | "failed" | "cancelled";
  orderStatus: string;
  totalAmount: number;
  currency: string;
}

async function getErrorMessage(response: Response): Promise<string> {
  const data: unknown = await response.json().catch(() => null);

  if (
    typeof data === "object" &&
    data !== null &&
    "message" in data &&
    typeof data.message === "string"
  ) {
    return data.message;
  }

  return "Something went wrong.";
}

export const paymentApi = {
  async createCheckoutSession(
    productId: string
  ): Promise<CreateCheckoutResponse> {
    const response = await fetch(
      `${API_URL}/api/payments/create-checkout-session`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ productId }),
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json() as Promise<CreateCheckoutResponse>;
  },

  async getOrderStatus(
    orderId: string
  ): Promise<PaymentStatusResponse> {
    const response = await fetch(
      `${API_URL}/api/payments/order-status/${encodeURIComponent(orderId)}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json() as Promise<PaymentStatusResponse>;
  },
};
