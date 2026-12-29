import type {
  HomepageSectionsResponse,
} from "@/types/homepage";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export const homepageApi = {
  async getSections(): Promise<HomepageSectionsResponse> {
    const response = await fetch(
      `${API_URL}/api/homepage-sections`,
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
      const message =
        typeof result === "object" &&
        result !== null &&
        "message" in result &&
        typeof result.message === "string"
          ? result.message
          : "Unable to load homepage content.";

      throw new Error(message);
    }

    return result as HomepageSectionsResponse;
  },
};