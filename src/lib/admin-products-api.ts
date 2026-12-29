import type {
  AdminProductsResponse,
  AdminProductDetailsResponse,
  AdminProductMutationResponse,
  RejectAdminProductInput,
} from "@/types/admin-product";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface AdminProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

async function adminProductRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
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

export const adminProductsApi = {
  getProducts(
    filters: AdminProductQuery = {}
  ): Promise<AdminProductsResponse> {
    const params = new URLSearchParams();

    params.set("page", String(filters.page ?? 1));
    params.set("limit", String(filters.limit ?? 10));

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    return adminProductRequest<AdminProductsResponse>(
      `/api/admin/products?${params.toString()}`
    );
  },

  getProduct(id: string): Promise<AdminProductDetailsResponse> {
    return adminProductRequest<AdminProductDetailsResponse>(
      `/api/admin/products/${encodeURIComponent(id)}`
    );
  },

  approveProduct(
    id: string
  ): Promise<AdminProductMutationResponse> {
    return adminProductRequest<AdminProductMutationResponse>(
      `/api/admin/products/${encodeURIComponent(id)}/approve`,
      {
        method: "PATCH",
      }
    );
  },

  rejectProduct(
    id: string,
    input: RejectAdminProductInput
  ): Promise<AdminProductMutationResponse> {
    return adminProductRequest<AdminProductMutationResponse>(
      `/api/admin/products/${encodeURIComponent(id)}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },

  archiveProduct(
    id: string
  ): Promise<AdminProductMutationResponse> {
    return adminProductRequest<AdminProductMutationResponse>(
      `/api/admin/products/${encodeURIComponent(id)}/archive`,
      {
        method: "PATCH",
      }
    );
  },

  deleteProduct(
    id: string
  ): Promise<AdminProductMutationResponse> {
    return adminProductRequest<AdminProductMutationResponse>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      }
    );
  },
};