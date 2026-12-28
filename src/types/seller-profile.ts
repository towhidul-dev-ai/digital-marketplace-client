export interface SellerProfile {
  id: string;
  name: string;
  email: string;
  image: string;
  bio: string;
  phone?: string;
  role: string;
  accountStatus: string;
}

export interface SellerPublicProfile {
  id: string;
  name: string;
  email: string;
  image: string;
  bio: string;
  role: string;
  accountStatus: string;
}

export interface SellerPublicProduct {
  id: string;
  productName: string;
  category: string;
  shortDescription: string;
  thumbnail: string;
  regularPrice: number;
  discountPrice: number | null;
  createdAt: string | null;
}

export interface SellerProfileResponse {
  success: boolean;
  profile: SellerProfile;
  publicProfile: SellerPublicProfile;
  products: SellerPublicProduct[];
}

export interface UpdateSellerProfileInput {
  name?: string;
  image?: string;
  bio?: string;
  phone?: string;
}

export interface UpdateSellerProfileResponse {
  success: boolean;
  message: string;
  profile: SellerProfile;
  publicProfile: SellerPublicProfile;
}

export interface PublicSellerProfileResponse {
  success: boolean;
  profile: SellerPublicProfile;
  products: SellerPublicProduct[];
}