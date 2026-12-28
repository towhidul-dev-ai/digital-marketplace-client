
export interface SellerReview {
  _id: string;
  productId: string;
  productName: string;
  productThumbnail: string;
  buyerName: string;
  buyerImage: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface SellerReviewProduct {
  id: string;
  productName: string;
}

export interface SellerReviewSummary {
  totalReviews: number;
  averageRating: number;
  ratingCounts: Record<1 | 2 | 3 | 4 | 5, number>;
}

export interface SellerReviewsResponse {
  success: boolean;
  summary: SellerReviewSummary;
  products: SellerReviewProduct[];
  reviews: SellerReview[];
}
