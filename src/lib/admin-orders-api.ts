import type {
  AdminOrdersResponse,
  AdminOrderDetailsResponse,
} from "@/types/admin-order";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface AdminOrderQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

async function adminOrderRequest<T>(
  endpoint: string
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
    },
  });

  const responseText = await response.text();

  let data: unknown;

  try {
    data = responseText ? JSON.parse(responseText) : {};
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok) {
    const errorData = data as {
      message?: string;
    };

    throw new Error(
      errorData.message ||
        `Request failed with status ${response.status}.`
    );
  }

  return data as T;
}

export const adminOrdersApi = {
  getOrders(
    filters: AdminOrderQuery = {}
  ): Promise<AdminOrdersResponse> {
    const params = new URLSearchParams();

    params.set("page", String(filters.page ?? 1));
    params.set("limit", String(filters.limit ?? 10));

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    return adminOrderRequest<AdminOrdersResponse>(
      `/api/admin/orders?${params.toString()}`
    );
  },

  getOrder(id: string): Promise<AdminOrderDetailsResponse> {
    return adminOrderRequest<AdminOrderDetailsResponse>(
      `/api/admin/orders/${encodeURIComponent(id)}`
    );
  },
};