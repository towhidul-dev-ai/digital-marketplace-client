
import type {
  AdminPaymentDetailsResponse,
  AdminPaymentsResponse,
} from "@/types/admin-payment";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

export interface AdminPaymentsFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

async function request<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const responseText = await response.text();

  let data: unknown;

  try {
    data = responseText
      ? JSON.parse(responseText)
      : {};
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : `Request failed with status ${response.status}.`;

    throw new Error(message);
  }

  return data as T;
}

export const adminPaymentsApi = {
  getPayments(
    filters: AdminPaymentsFilters = {}
  ): Promise<AdminPaymentsResponse> {
    const params = new URLSearchParams();

    params.set("page", String(filters.page ?? 1));
    params.set("limit", String(filters.limit ?? 10));

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    return request<AdminPaymentsResponse>(
      `/api/admin/payments?${params.toString()}`
    );
  },

  getPayment(
    id: string
  ): Promise<AdminPaymentDetailsResponse> {
    return request<AdminPaymentDetailsResponse>(
      `/api/admin/payments/${encodeURIComponent(id)}`
    );
  },
};
