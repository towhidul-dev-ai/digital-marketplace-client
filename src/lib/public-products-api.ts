
// import type {
//   PublicProductsResponse,
// } from "@/types/public-product";

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
// ).replace(/\/+$/, "");

// interface GetPublicProductsOptions {
//   search?: string;
//   page?: number;
//   limit?: number;
// }

// export const publicProductsApi = {
//   async getProducts({
//     search = "",
//     page = 1,
//     limit = 12,
//   }: GetPublicProductsOptions = {}): Promise<PublicProductsResponse> {
//     const params = new URLSearchParams();

//     if (search.trim()) {
//       params.set("search", search.trim());
//     }

//     params.set("page", String(page));
//     params.set("limit", String(limit));

//     const response = await fetch(
//       `${API_URL}/api/products?${params.toString()}`,
//       {
//         method: "GET",
//         credentials: "include",
//         cache: "no-store",
//         headers: {
//           Accept: "application/json",
//         },
//       }
//     );

//     const result: unknown = await response.json();

//     if (!response.ok) {
//       const errorMessage =
//         typeof result === "object" &&
//         result !== null &&
//         "message" in result &&
//         typeof result.message === "string"
//           ? result.message
//           : "Unable to load products.";

//       throw new Error(errorMessage);
//     }

//     return result as PublicProductsResponse;
//   },
// };


import type {
  PublicProductsResponse,
} from "@/types/public-product";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export type PublicProductSort =
  | "newest"
  | "price-asc"
  | "price-desc"
  | "best-selling";

export interface GetPublicProductsOptions {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  fileType?: string;
  sort?: PublicProductSort;
  page?: number;
  limit?: number;
}

async function getErrorMessage(response: Response): Promise<string> {
  const result: unknown = await response.json().catch(() => null);

  if (
    typeof result === "object" &&
    result !== null &&
    "message" in result &&
    typeof result.message === "string"
  ) {
    return result.message;
  }

  return "Unable to load products.";
}

export const publicProductsApi = {
  async getProducts({
    search = "",
    category = "",
    minPrice,
    maxPrice,
    rating,
    fileType = "",
    sort = "newest",
    page = 1,
    limit = 12,
  }: GetPublicProductsOptions = {}): Promise<PublicProductsResponse> {
    const params = new URLSearchParams();

    if (search.trim()) {
      params.set("search", search.trim());
    }

    if (category.trim()) {
      params.set("category", category.trim());
    }

    if (minPrice !== undefined) {
      params.set("minPrice", String(minPrice));
    }

    if (maxPrice !== undefined) {
      params.set("maxPrice", String(maxPrice));
    }

    if (rating !== undefined) {
      params.set("rating", String(rating));
    }

    if (fileType.trim()) {
      params.set("fileType", fileType.trim());
    }

    params.set("sort", sort);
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

    if (!response.ok) {
      throw new Error(await getErrorMessage(response));
    }

    return response.json() as Promise<PublicProductsResponse>;
  },
};

