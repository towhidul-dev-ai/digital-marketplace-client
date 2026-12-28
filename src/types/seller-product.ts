export interface SellerCategory {
  id: string;
  name: string;
}

export interface SellerCategoriesResponse {
  success: boolean;
  categories: SellerCategory[];
  message?: string;
}

export interface CreateSellerProductInput {
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  digitalFileUrl: string;
  regularPrice: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
}

export type SellerProductStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "archived";

export interface SellerProduct {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  digitalFileUrl: string;
  regularPrice: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  sellerId: string;
  status: SellerProductStatus;
  sales: number;
  rating: number;
  rejectionReason?: string | null;
  createdAt: string;
  updatedAt: string;
  archived?: boolean;
}

export interface SellerProductsResponse {
  success: boolean;
  total: number;
  products: SellerProduct[];
  message?: string;
}

export interface SellerProductResponse {
  success: boolean;
  product: SellerProduct;
  message?: string;
}

export interface CreateSellerProductResponse {
  success: boolean;
  message: string;
  product?: SellerProduct;
}

export interface ArchiveSellerProductResponse {
  success: boolean;
  message: string;
}