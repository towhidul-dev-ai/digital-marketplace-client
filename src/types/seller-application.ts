export type SellerApplicationStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface SellerApplication {
  id: string;
  userId: string;
  fullName: string;
  businessName: string;
  businessDescription: string;
  businessCategory: string;
  contactEmail: string;
  contactPhone: string;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface SellerApplicationStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
}

export interface SellerApplicationPagination {
  page: number;
  limit: number;
  totalApplications: number;
  totalPages: number;
}

export interface SellerApplicationsResponse {
  success: boolean;
  applications: SellerApplication[];
  statistics: SellerApplicationStatistics;
  pagination: SellerApplicationPagination;
}

export interface SellerApplicationDetailsResponse {
  success: boolean;
  application: SellerApplication;
}

export interface SellerApplicationMutationResponse {
  success: boolean;
  message: string;
  application: SellerApplication;
}

export interface RejectSellerApplicationInput {
  rejectionReason: string;
}