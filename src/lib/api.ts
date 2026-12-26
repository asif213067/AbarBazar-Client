import type { ApiResponse, Category, Listing } from "@/types/marketplace";

const SERVER_BASE_URL = (
  process.env.NEXT_PUBLIC_SERVER_BASE_URL || "http://localhost:5000"
).replace(/\/$/, "");

export function getServerBaseUrl(): string {
  return SERVER_BASE_URL;
}

export async function fetchCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${SERVER_BASE_URL}/api/v1/categories`, {
      cache: "no-store",
    });
    if (!res.ok) {
      return [];
    }
    const json = (await res.json()) as ApiResponse<Category[]>;
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchFeaturedListings(limit = 8): Promise<Listing[]> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}/api/v1/listings/featured?limit=${limit}`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return [];
    }
    const json = (await res.json()) as ApiResponse<Listing[]>;
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}

export async function fetchApprovedListings(limit = 8): Promise<Listing[]> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}/api/v1/listings?page=1&limit=${limit}&sort=newest`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return [];
    }
    const json = (await res.json()) as ApiResponse<Listing[]>;
    return Array.isArray(json.data) ? json.data : [];
  } catch {
    return [];
  }
}
