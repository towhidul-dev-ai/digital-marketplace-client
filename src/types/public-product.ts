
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
  rating: number | null;
  salesCount: number;
}

export interface PublicProductsPagination {
  page: number;
  limit: number;
  totalProducts: number;
  totalPages: number;
}

export interface PublicProductsFilters {
  search: string;
  category: string;
  minPrice: number | null;
  maxPrice: number | null;
  rating: number | null;
  fileType: string;
  sort:
    | "newest"
    | "price-asc"
    | "price-desc"
    | "best-selling";
}

export interface PublicProductsResponse {
  success: boolean;
  products: PublicProduct[];
  pagination: PublicProductsPagination;
  filters?: PublicProductsFilters;
  search?: string;
}
