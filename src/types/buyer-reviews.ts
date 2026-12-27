
export interface EligibleReviewProduct {
  productId: string;
  productName: string;
  productImage: string;
}

export interface BuyerReview {
  _id: string;
  buyerId: string;
  productId: string;
  productName: string;
  productImage: string;
  rating: number;
  title: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
}

export interface BuyerReviewsResponse {
  success: boolean;
  reviews: BuyerReview[];
  eligibleProducts: EligibleReviewProduct[];
  message?: string;
}

export interface BuyerReviewMutationResponse {
  success: boolean;
  message: string;
  review?: BuyerReview;
}
