
const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ---------------------------------------------
// Types
// ---------------------------------------------

export type SellerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

export type SellerApplicationFilter =
  | "all"
  | SellerApplicationStatus;

export interface SellerApplication {
  _id: string;
  id: string;
  userId: string;

  fullName: string;

  storeName: string;
  storeDescription: string;

  businessEmail: string;
  website: string;

  businessCategory: string;
  contactPhone: string;

  status: SellerApplicationStatus;
  rejectionReason: string | null;

  reviewedBy: string | null;
  reviewedAt: string | null;

  createdAt: string | null;
  updatedAt: string | null;
}

export interface SellerApplicationResponse {
  success: boolean;
  message?: string;
  application: SellerApplication | null;
}

export interface SellerApplicationStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface SellerApplicationPagination {
  currentPage: number;
  pageSize: number;
  totalResults: number;
  totalPages: number;

  // Backend compatibility
  page?: number;
  limit?: number;
  totalApplications?: number;
}

export interface SellerApplicationsResponse {
  success: boolean;
  applications: SellerApplication[];

  statistics: SellerApplicationStatistics;

  pagination: SellerApplicationPagination;
}

export interface SubmitSellerApplicationInput {
  storeName: string;
  storeDescription: string;
  businessEmail: string;
  website: string;
}

export interface SellerApplicationListParams {
  page?: number;
  limit?: number;
  status?: SellerApplicationFilter;
  search?: string;
}

export interface ApiMessage {
  success: boolean;
  message?: string;
}

// ---------------------------------------------
// API Error Handling
// ---------------------------------------------

interface ApiErrorResponse {
  success?: boolean;
  message?: string;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,

      credentials: "include",
      cache: "no-store",

      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Unable to connect to the server. Please check your internet connection and try again."
    );
  }

  const data: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    let message = "Something went wrong. Please try again.";

    if (
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof (data as ApiErrorResponse).message === "string"
    ) {
      message = (data as ApiErrorResponse).message || message;
    }

    if (response.status === 401) {
      message = "Please log in to continue.";
    }

    if (response.status === 403) {
      message =
        "You do not have permission to perform this action.";
    }

    throw new Error(message);
  }

  if (
    typeof data !== "object" ||
    data === null ||
    !("success" in data)
  ) {
    throw new Error("Invalid response received from the server.");
  }

  return data as T;
}

// ---------------------------------------------
// Buyer: Get My Application
// ---------------------------------------------

async function getMyApplication(): Promise<SellerApplicationResponse> {
  return request<SellerApplicationResponse>(
    "/api/seller-applications/me"
  );
}

// ---------------------------------------------
// Buyer: Submit Seller Application
// ---------------------------------------------

async function submitApplication(
  input: SubmitSellerApplicationInput
): Promise<SellerApplicationResponse> {
  const storeName = input.storeName.trim();
  const storeDescription = input.storeDescription.trim();
  const businessEmail = input.businessEmail.trim();
  const website = input.website.trim();

  if (!storeName) {
    throw new Error("Store name is required.");
  }

  if (!storeDescription) {
    throw new Error("Store description is required.");
  }

  if (
    businessEmail &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(businessEmail)
  ) {
    throw new Error("Please enter a valid business email.");
  }

  return request<SellerApplicationResponse>(
    "/api/seller-applications",
    {
      method: "POST",

      body: JSON.stringify({
        storeName,
        storeDescription,
        businessEmail,
        website,
      }),
    }
  );
}

// ---------------------------------------------
// Admin: Get Seller Applications
// ---------------------------------------------

async function getApplications(
  params: SellerApplicationListParams = {}
): Promise<SellerApplicationsResponse> {
  const query = new URLSearchParams();

  const page = Math.max(1, params.page || 1);

  const limit = Math.min(
    50,
    Math.max(1, params.limit || 10)
  );

  query.set("page", String(page));
  query.set("limit", String(limit));

  query.set("status", params.status || "all");

  const search = params.search?.trim();

  if (search) {
    query.set("search", search);
  }

  return request<SellerApplicationsResponse>(
    `/api/admin/seller-applications?${query.toString()}`
  );
}

// ---------------------------------------------
// Admin: Approve Application
// ---------------------------------------------

async function approveApplication(
  id: string
): Promise<ApiMessage> {
  if (!id.trim()) {
    throw new Error("Application ID is required.");
  }

  return request<ApiMessage>(
    `/api/admin/seller-applications/${encodeURIComponent(id)}/approve`,
    {
      method: "PATCH",
    }
  );
}

// ---------------------------------------------
// Admin: Reject Application
// ---------------------------------------------

async function rejectApplication(
  id: string,
  rejectionReason: string
): Promise<ApiMessage> {
  if (!id.trim()) {
    throw new Error("Application ID is required.");
  }

  const reason = rejectionReason.trim();

  if (!reason) {
    throw new Error("Please provide a rejection reason.");
  }

  return request<ApiMessage>(
    `/api/admin/seller-applications/${encodeURIComponent(id)}/reject`,
    {
      method: "PATCH",

      body: JSON.stringify({
        rejectionReason: reason,
      }),
    }
  );
}

// ---------------------------------------------
// Export API
// ---------------------------------------------

export const sellerApplicationApi = {
  getMyApplication,
  submitApplication,
  getApplications,
  approveApplication,
  rejectApplication,
};
