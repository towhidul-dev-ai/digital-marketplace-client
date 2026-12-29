
import type {
  PublicProductsResponse,
} from "@/types/public-product";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

interface GetPublicProductsOptions {
  search?: string;
  page?: number;
  limit?: number;
}

export const publicProductsApi = {
  async getProducts({
    search = "",
    page = 1,
    limit = 12,
  }: GetPublicProductsOptions = {}): Promise<PublicProductsResponse> {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    params.set("page", String(page));
    params.set("limit", String(limit));

    const response = await fetch(
      `${API_URL}/api/products?${params.toString()}`,
      {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      }
    );

    const result: unknown = await response.json();

    if (!response.ok) {
      const errorMessage =
        typeof result === "object" &&
        result !== null &&
        "message" in result &&
        typeof result.message === "string"
          ? result.message
          : "Unable to load products.";

      throw new Error(errorMessage);
    }

    return result as PublicProductsResponse;
  },
};
