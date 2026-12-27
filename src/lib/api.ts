import type {
  ApiResponse,
  Category,
  Listing,
  ListingsQueryParams,
  PaginatedListingsResponse,
  ReviewsResponse,
  WishlistItem,
} from "@/types/marketplace";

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

export async function fetchCategoriesStrict(): Promise<Category[]> {
  const res = await fetch(`${SERVER_BASE_URL}/api/v1/categories`, {
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error("Failed to load categories");
  }
  const json = (await res.json()) as ApiResponse<Category[]>;
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchListings(
  params: ListingsQueryParams
): Promise<PaginatedListingsResponse> {
  const url = new URL(`${SERVER_BASE_URL}/api/v1/listings`);

  if (params.search) url.searchParams.set("search", params.search);
  if (params.category) url.searchParams.set("category", params.category);
  if (params.minPrice) url.searchParams.set("minPrice", params.minPrice);
  if (params.maxPrice) url.searchParams.set("maxPrice", params.maxPrice);
  if (params.condition) url.searchParams.set("condition", params.condition);
  if (params.location) url.searchParams.set("location", params.location);
  if (params.sort) url.searchParams.set("sort", params.sort);
  url.searchParams.set("page", String(params.page ?? 1));
  url.searchParams.set("limit", String(params.limit ?? 12));

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) {
    throw new Error("Failed to load listings");
  }

  const json = (await res.json()) as ApiResponse<Listing[]>;
  return {
    listings: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 12,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function fetchListingById(
  id: string
): Promise<{ listing: Listing | null; notFound: boolean }> {
  const res = await fetch(
    `${SERVER_BASE_URL}/api/v1/listings/${encodeURIComponent(id)}`,
    { cache: "no-store" }
  );

  if (res.status === 404 || res.status === 400) {
    return { listing: null, notFound: true };
  }

  if (!res.ok) {
    throw new Error("Failed to load listing details");
  }

  const json = (await res.json()) as ApiResponse<Listing>;
  return { listing: json.data ?? null, notFound: !json.data };
}

export async function fetchSellerReviews(
  sellerId: string,
  limit = 6
): Promise<ReviewsResponse> {
  try {
    const res = await fetch(
      `${SERVER_BASE_URL}/api/v1/reviews/seller/${encodeURIComponent(sellerId)}?page=1&limit=${limit}`,
      { cache: "no-store" }
    );
    if (!res.ok) {
      return {
        reviews: [],
        summary: { averageRating: 0, totalReviews: 0 },
        meta: { page: 1, limit, total: 0, totalPages: 0 },
      };
    }

    const json = (await res.json()) as ApiResponse<{
      reviews: ReviewsResponse["reviews"];
      summary: ReviewsResponse["summary"];
    }>;

    return {
      reviews: json.data?.reviews ?? [],
      summary: json.data?.summary ?? { averageRating: 0, totalReviews: 0 },
      meta: json.meta ?? { page: 1, limit, total: 0, totalPages: 0 },
    };
  } catch {
    return {
      reviews: [],
      summary: { averageRating: 0, totalReviews: 0 },
      meta: { page: 1, limit, total: 0, totalPages: 0 },
    };
  }
}

export class ApiRequestError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

export async function fetchWishlist(): Promise<WishlistItem[]> {
  const res = await fetch(`${SERVER_BASE_URL}/api/v1/wishlist`, {
    credentials: "include",
    cache: "no-store",
  });

  if (res.status === 401) {
    return [];
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new ApiRequestError(
      res.status,
      text || "Failed to load wishlist"
    );
  }

  const json = (await res.json()) as ApiResponse<WishlistItem[]>;
  return Array.isArray(json.data) ? json.data : [];
}

export async function addWishlistItem(
  listingId: string
): Promise<WishlistItem> {
  const res = await fetch(
    `${SERVER_BASE_URL}/api/v1/wishlist/${encodeURIComponent(listingId)}`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<WishlistItem>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not add listing to wishlist."
    );
  }

  if (!json.data) {
    throw new ApiRequestError(500, "Unexpected response from wishlist API.");
  }

  return json.data;
}

export async function removeWishlistItem(
  listingId: string
): Promise<{ listingId: string }> {
  const res = await fetch(
    `${SERVER_BASE_URL}/api/v1/wishlist/${encodeURIComponent(listingId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<{ listingId: string }>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not remove listing from wishlist."
    );
  }

  return { listingId: json.data?.listingId ?? listingId };
}
