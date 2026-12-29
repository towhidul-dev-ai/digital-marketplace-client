export type AdminProductStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived";

export interface AdminProductSeller {
  id: string;
  name: string;
  email: string;
}

export interface AdminProduct {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice: number | null;
  displayPrice: number;
  tags: string[];
  fileType: string;
  fileSize: number;
  sellerId: string;
  seller: AdminProductSeller;
  status: AdminProductStatus;
  rejectionReason: string | null;
  approvedAt: string | null;
  approvedBy: string | null;
  rejectedAt: string | null;
  rejectedBy: string | null;
  archived: boolean;
  archivedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface AdminProductStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  archived: number;
}

export interface AdminProductPagination {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
}

export interface AdminProductsResponse {
  success: boolean;
  products: AdminProduct[];
  statistics: AdminProductStatistics;
  pagination: AdminProductPagination;
}

export interface AdminProductDetailsResponse {
  success: boolean;
  product: AdminProduct;
}

export interface AdminProductMutationResponse {
  success: boolean;
  message: string;
  product?: AdminProduct;
}

export interface RejectAdminProductInput {
  rejectionReason: string;
}