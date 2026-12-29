
export type AdminUserRole = "admin" | "seller" | "buyer";

export type AdminAccountStatus = "active" | "blocked";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: AdminUserRole;
  accountStatus: AdminAccountStatus;
  image: string;
  createdAt: string | null;
  updatedAt: string | null;
  blockedAt: string | null;
  blockedBy: string | null;
}

export interface AdminUsersResponse {
  success: boolean;
  users: AdminUser[];
  pagination: {
    page: number;
    limit: number;
    totalUsers: number;
    totalPages: number;
  };
}

export interface AdminUserDetailsResponse {
  success: boolean;
  user: AdminUser;
}

export interface AdminUserMutationResponse {
  success: boolean;
  message: string;
  user: AdminUser;
}
