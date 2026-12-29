export interface HomepageCreator {
  id: string;
  name: string;
  image: string;
  publishedProductCount: number;
}

export interface HomepageProduct {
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
  salesCount: number;
  createdAt: string | null;
}

export interface HomepageReview {
  id: string;
  buyerId: string;
  reviewerName: string;
  reviewerImage: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  comment: string;
  createdAt: string | null;
}

export interface HomepageSectionsResponse {
  success: boolean;
  creators: HomepageCreator[];
  recentProducts: HomepageProduct[];
  bestSellingProducts: HomepageProduct[];
  reviews: HomepageReview[];
}