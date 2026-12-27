
export interface BuyerProfile {
  id: string;
  name: string;
  email: string;
  image: string;
  phone: string;
  bio: string;
  role: string;
  accountStatus: string;
}

export interface BuyerProfileResponse {
  success: boolean;
  profile: BuyerProfile;
  message?: string;
}

export interface BuyerProfileUpdatePayload {
  name: string;
  image: string;
  phone: string;
  bio: string;
}
