import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type {
  BuyerOrder,
  BuyerOverviewAnalytics,
  OrderStatus,
  PaginatedOrdersResponse,
  SellerApplicationItem,
  UpdateProfilePayload,
} from "@/types/buyer";
import type { SessionUserProfile } from "@/types/auth";
import type { ApiResponse, ReviewItem, ReviewsResponse } from "@/types/marketplace";

const base = () => getServerBaseUrl();

export async function fetchMyOrders(params?: {
  page?: number;
  limit?: number;
  status?: OrderStatus;
}): Promise<PaginatedOrdersResponse> {
  const url = new URL(`${base()}/api/v1/orders/my-orders`);
  url.searchParams.set("page", String(params?.page ?? 1));
  url.searchParams.set("limit", String(params?.limit ?? 20));
  if (params?.status) {
    url.searchParams.set("status", params.status);
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOrder[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load your orders."
    );
  }

  return {
    orders: Array.isArray(json.data) ? json.data : [],
    meta: json.meta ?? {
      page: params?.page ?? 1,
      limit: params?.limit ?? 20,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function fetchMyOrderById(orderId: string): Promise<BuyerOrder> {
  const res = await fetch(
    `${base()}/api/v1/orders/${encodeURIComponent(orderId)}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOrder>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load order details."
    );
  }

  return json.data;
}

export async function fetchBuyerOverviewAnalytics(): Promise<BuyerOverviewAnalytics> {
  const res = await fetch(`${base()}/api/v1/analytics/buyer/overview`, {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOverviewAnalytics>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load buyer overview statistics."
    );
  }

  return json.data;
}

export async function cancelMyOrder(orderId: string): Promise<BuyerOrder> {
  const res = await fetch(
    `${base()}/api/v1/orders/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOrder>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not cancel order."
    );
  }

  return json.data;
}

export async function confirmMyOrderDelivery(
  orderId: string
): Promise<BuyerOrder> {
  const res = await fetch(
    `${base()}/api/v1/orders/${encodeURIComponent(orderId)}/confirm-delivery`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<BuyerOrder>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not confirm delivery."
    );
  }

  return json.data;
}

export async function fetchMyReviews(
  page = 1,
  limit = 10
): Promise<ReviewsResponse> {
  const res = await fetch(
    `${base()}/api/v1/reviews/my-reviews?page=${page}&limit=${limit}`,
    {
      credentials: "include",
      cache: "no-store",
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<{
      reviews: ReviewsResponse["reviews"];
      summary: ReviewsResponse["summary"];
    }>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load your reviews."
    );
  }

  return {
    reviews: json.data?.reviews ?? [],
    summary: json.data?.summary ?? { averageRating: 0, totalReviews: 0 },
    meta: json.meta ?? { page, limit, total: 0, totalPages: 0 },
  };
}

export async function createReview(payload: {
  orderId: string;
  rating: number;
  comment: string;
}): Promise<ReviewItem> {
  const res = await fetch(`${base()}/api/v1/reviews`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<ReviewItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not submit review."
    );
  }

  return json.data;
}

export async function updateMyReview(
  reviewId: string,
  payload: { rating?: number; comment?: string }
): Promise<ReviewItem> {
  const res = await fetch(
    `${base()}/api/v1/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }
  );
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<ReviewItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not update review."
    );
  }

  return json.data;
}

export async function deleteMyReview(reviewId: string): Promise<void> {
  const res = await fetch(
    `${base()}/api/v1/reviews/${encodeURIComponent(reviewId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );
  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as Partial<
      ApiResponse<unknown>
    >;
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to delete review."
    );
  }
}

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<SessionUserProfile> {
  const res = await fetch(`${base()}/api/v1/users/me`, {
    method: "PATCH",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SessionUserProfile>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not update profile."
    );
  }

  return json.data;
}

export async function fetchMyProfile(): Promise<
  SessionUserProfile & { phone?: string | null; address?: string | null }
> {
  const res = await fetch(`${base()}/api/v1/users/me`, {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<
      SessionUserProfile & { phone?: string | null; address?: string | null }
    >
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load profile."
    );
  }

  return json.data;
}

export async function fetchMySellerApplications(): Promise<
  SellerApplicationItem[]
> {
  const res = await fetch(`${base()}/api/v1/sellers/applications/me`, {
    credentials: "include",
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SellerApplicationItem[]>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load seller applications."
    );
  }

  return Array.isArray(json.data) ? json.data : [];
}

export async function submitSellerApplication(payload: {
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
}): Promise<SellerApplicationItem> {
  const res = await fetch(`${base()}/api/v1/sellers/applications`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<SellerApplicationItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not submit seller application."
    );
  }

  return json.data;
}
