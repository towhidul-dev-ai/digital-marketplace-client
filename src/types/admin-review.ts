export interface AdminReviewReviewer {
  id: string;
  name: string;
  email: string;
}

export interface AdminReviewProduct {
  id: string;
  name: string;
  thumbnail: string;
  category: string;
}

export interface AdminReviewModeration {
  isRemoved: boolean;
  reason: string;
  removedAt: string | null;
  removedBy: string | null;
  removedByName: string;
}

export interface AdminReview {
  id: string;
  reviewer: AdminReviewReviewer;
  product: AdminReviewProduct;
  rating: number;
  comment: string;
  createdAt: string | null;
  moderation: AdminReviewModeration;
}

export interface AdminReviewStatistics {
  totalReviews: number;
  removedReviews: number;
  averageRating: number;
}

export interface AdminReviewPagination {
  page: number;
  limit: number;
  totalReviews: number;
  totalPages: number;
}

export interface AdminReviewsResponse {
  success: boolean;
  reviews: AdminReview[];
  statistics: AdminReviewStatistics;
  pagination: AdminReviewPagination;
}

export interface AdminReviewDetailsResponse {
  success: boolean;
  review: AdminReview;
}

export interface RemoveAdminReviewResponse {
  success: boolean;
  message: string;
  reviewId: string;
  moderation: {
    reason: string;
    removedAt: string;
    removedBy: string;
    removedByName: string;
  };
}