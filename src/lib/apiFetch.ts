
const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface ApiErrorResponse {
  message?: string;
  error?: string;
}

export const apiFetch = async <T = unknown>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const headers = new Headers(options.headers);

  // Set JSON content type automatically
  if (
    options.body &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Handle empty response
    if (response.status === 204) {
      return undefined as T;
    }

    const result = await response.json().catch(() => null);

    // Handle errors
    if (!response.ok) {
      const errorData = result as ApiErrorResponse | null;

      throw new Error(
        errorData?.message ||
          errorData?.error ||
          `Request failed with status ${response.status}.`
      );
    }

    return result as T;
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Network error. Please try again.");
  }
};
