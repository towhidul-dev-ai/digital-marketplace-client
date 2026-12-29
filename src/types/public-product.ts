
export interface PublicProduct {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  thumbnail: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  creatorName: string;
  creatorImage: string;
  createdAt: string | null;
  rating: unknown;
  salesCount: number;
}

export interface PublicProductsPagination {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
}

export interface PublicProductsResponse {
  success: boolean;
  products: PublicProduct[];
  pagination: PublicProductsPagination;
  search: string;
}
