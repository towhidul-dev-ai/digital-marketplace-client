import type { AdminOverviewResponse } from "@/types/admin";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export async function getAdminOverview(): Promise<AdminOverviewResponse> {
  const response = await fetch(`${API_URL}/api/admin/overview`, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const data: unknown = await response.json();

  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : "Failed to load admin dashboard.";

    throw new Error(message);
  }

  return data as AdminOverviewResponse;
}