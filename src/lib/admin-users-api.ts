
import type {
  AdminUserRole,
  AdminUsersResponse,
  AdminUserDetailsResponse,
  AdminUserMutationResponse,
} from "@/types/admin-users";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function adminUserRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Request failed.";

    throw new Error(message);
  }

  return data as T;
}

export const adminUsersApi = {
  getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
    status?: string;
  } = {}): Promise<AdminUsersResponse> {
    const query = new URLSearchParams();

    if (params.page) query.set("page", String(params.page));
    if (params.limit) query.set("limit", String(params.limit));
    if (params.search) query.set("search", params.search);
    if (params.role) query.set("role", params.role);
    if (params.status) query.set("status", params.status);

    return adminUserRequest(
      `/api/admin/users?${query.toString()}`
    );
  },

  getUser(id: string): Promise<AdminUserDetailsResponse> {
    return adminUserRequest(
      `/api/admin/users/${encodeURIComponent(id)}`
    );
  },

  changeRole(
    id: string,
    role: AdminUserRole
  ): Promise<AdminUserMutationResponse> {
    return adminUserRequest(
      `/api/admin/users/${encodeURIComponent(id)}/role`,
      {
        method: "PATCH",
        body: JSON.stringify({ role }),
      }
    );
  },

  updateStatus(
    id: string,
    action: "block" | "unblock"
  ): Promise<AdminUserMutationResponse> {
    return adminUserRequest(
      `/api/admin/users/${encodeURIComponent(id)}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ action }),
      }
    );
  },
};
