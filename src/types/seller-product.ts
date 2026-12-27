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

export interface CreatedSellerProduct {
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
  status: "pending" | "approved" | "rejected";
  createdAt: string | Date;
  updatedAt: string | Date;
}

export interface CreateSellerProductResponse {
  success: boolean;
  message: string;
  product?: CreatedSellerProduct;
}

export interface SellerApiError {
  success: false;
  message: string;
}