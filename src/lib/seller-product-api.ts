import type {
  CreateSellerProductInput,
  CreateSellerProductResponse,
  SellerCategoriesResponse,
} from "@/types/seller-product";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data: { message?: string } = await response.json();

    return data.message || "Something went wrong.";
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export async function getSellerCategories(): Promise<SellerCategoriesResponse> {
  const response = await fetch(`${API_URL}/api/seller/categories`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<SellerCategoriesResponse>;
}

export async function createSellerProduct(
  payload: CreateSellerProductInput
): Promise<CreateSellerProductResponse> {
  const response = await fetch(`${API_URL}/api/seller/products`, {
    method: "POST",
    credentials: "include",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await getErrorMessage(response));
  }

  return response.json() as Promise<CreateSellerProductResponse>;
}