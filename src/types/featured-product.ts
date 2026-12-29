export interface FeaturedProduct {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  thumbnail: string;
  regularPrice: number;
  discountPrice: number | null;
  sellerId: string;
  sellerName: string;
  sellerImage: string;
  averageRating: number;
  totalReviews: number;
  createdAt: string | null;
}

export interface FeaturedProductsResponse {
  success: boolean;
  products: FeaturedProduct[];
  totalProducts: number;
}

export interface PublicProductDetails {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  regularPrice: number;
  discountPrice: number | null;
  tags: string[];
  fileType: string;
  fileSize: number;
  seller: {
    id: string;
    name: string;
    image: string;
  };
  averageRating: number;
  totalReviews: number;
  createdAt: string | null;
  updatedAt: string | null;
}

export interface PublicProductDetailsResponse {
  success: boolean;
  product: PublicProductDetails;
}