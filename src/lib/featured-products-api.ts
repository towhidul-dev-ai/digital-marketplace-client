import type {
  FeaturedProductsResponse,
  PublicProductDetailsResponse,
} from "@/types/featured-product";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

async function getErrorMessage(
  response: Response
): Promise<string> {
  try {
    const result: unknown = await response.json();

    if (
      typeof result === "object" &&
      result !== null &&
      "message" in result &&
      typeof result.message === "string"
    ) {
      return result.message;
    }
  } catch {
    // Use the fallback message below.
  }

  return "Something went wrong. Please try again.";
}

export const featuredProductsApi = {
  async getFeaturedProducts(): Promise<FeaturedProductsResponse> {
    const response = await fetch(
      `${API_URL}/api/featured-products`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return (await response.json()) as FeaturedProductsResponse;
  },

  async getProductDetails(
    id: string
  ): Promise<PublicProductDetailsResponse> {
    const response = await fetch(
      `${API_URL}/api/products/${encodeURIComponent(id)}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return (await response.json()) as PublicProductDetailsResponse;
  },
};