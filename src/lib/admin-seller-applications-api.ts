import type {
  SellerApplicationsResponse,
  SellerApplicationDetailsResponse,
  SellerApplicationMutationResponse,
  RejectSellerApplicationInput,
} from "@/types/seller-application";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface SellerApplicationQuery {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

async function adminSellerApplicationRequest<T>(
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
      errorData.message || `Request failed with status ${response.status}.`
    );
  }

  return data as T;
}

export const adminSellerApplicationsApi = {
  getApplications(
    filters: SellerApplicationQuery = {}
  ): Promise<SellerApplicationsResponse> {
    const params = new URLSearchParams();

    params.set("page", String(filters.page ?? 1));
    params.set("limit", String(filters.limit ?? 10));

    if (filters.search?.trim()) {
      params.set("search", filters.search.trim());
    }

    if (filters.status && filters.status !== "all") {
      params.set("status", filters.status);
    }

    return adminSellerApplicationRequest<SellerApplicationsResponse>(
      `/api/admin/seller-applications?${params.toString()}`
    );
  },

  getApplication(
    id: string
  ): Promise<SellerApplicationDetailsResponse> {
    return adminSellerApplicationRequest<SellerApplicationDetailsResponse>(
      `/api/admin/seller-applications/${encodeURIComponent(id)}`
    );
  },

  approveApplication(
    id: string
  ): Promise<SellerApplicationMutationResponse> {
    return adminSellerApplicationRequest<SellerApplicationMutationResponse>(
      `/api/admin/seller-applications/${encodeURIComponent(id)}/approve`,
      {
        method: "PATCH",
      }
    );
  },

  rejectApplication(
    id: string,
    input: RejectSellerApplicationInput
  ): Promise<SellerApplicationMutationResponse> {
    return adminSellerApplicationRequest<SellerApplicationMutationResponse>(
      `/api/admin/seller-applications/${encodeURIComponent(id)}/reject`,
      {
        method: "PATCH",
        body: JSON.stringify(input),
      }
    );
  },
};