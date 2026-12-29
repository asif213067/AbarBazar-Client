import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type {
  AdminApplicationsParams,
  AdminApplicationsResult,
  AdminCategoriesParams,
  AdminCategory,
  AdminCategoryPayload,
  AdminListing,
  AdminListingsAnalytics,
  AdminListingsParams,
  AdminListingsResult,
  AdminMonthlyOrderPoint,
  AdminMonthlyRevenuePoint,
  AdminOrder,
  AdminOrdersParams,
  AdminOrdersResult,
  AdminOverviewAnalytics,
  AdminPayment,
  AdminPaymentsParams,
  AdminPaymentsResult,
  AdminPopularCategoryStat,
  AdminReviewsParams,
  AdminReviewsResult,
  AdminSellerApplication,
  AdminSellersAnalytics,
  AdminUser,
  AdminUsersParams,
  AdminUsersResult,
} from "@/types/admin";
import type {
  ApiResponse,
  Listing,
  PaginationMeta,
} from "@/types/marketplace";

const base = () => getServerBaseUrl();

interface AdminRequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
}

function buildQuery(params: Record<string, string | number | boolean | undefined>) {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    searchParams.set(key, String(value));
  }
  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

async function adminRequest<T>(
  path: string,
  options: AdminRequestOptions = {}
): Promise<ApiResponse<T>> {
  const { method = "GET", body } = options;
  const headers: Record<string, string> = {};
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${base()}${path}`, {
    method,
    credentials: "include",
    cache: "no-store",
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<T>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "The admin request could not be completed."
    );
  }

  return json as ApiResponse<T>;
}

function metaOrEmpty(meta: PaginationMeta | undefined, fallback: PaginationMeta): PaginationMeta {
  return meta ?? fallback;
}

/* ------------------------------- Analytics -------------------------------- */

export async function fetchAdminOverviewAnalytics(): Promise<AdminOverviewAnalytics> {
  const json = await adminRequest<AdminOverviewAnalytics>(
    "/api/v1/analytics/admin/overview"
  );
  return json.data;
}

export async function fetchAdminRevenueAnalytics(
  months: number
): Promise<AdminMonthlyRevenuePoint[]> {
  const json = await adminRequest<AdminMonthlyRevenuePoint[]>(
    `/api/v1/analytics/admin/revenue${buildQuery({ months })}`
  );
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchAdminOrderAnalytics(
  months: number
): Promise<AdminMonthlyOrderPoint[]> {
  const json = await adminRequest<AdminMonthlyOrderPoint[]>(
    `/api/v1/analytics/admin/orders${buildQuery({ months })}`
  );
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchAdminListingsAnalytics(): Promise<AdminListingsAnalytics> {
  const json = await adminRequest<AdminListingsAnalytics>(
    "/api/v1/analytics/admin/listings"
  );
  return json.data;
}

export async function fetchAdminPopularCategories(): Promise<
  AdminPopularCategoryStat[]
> {
  const json = await adminRequest<AdminPopularCategoryStat[]>(
    "/api/v1/analytics/admin/categories"
  );
  return Array.isArray(json.data) ? json.data : [];
}

export async function fetchAdminSellersAnalytics(
  limit = 5
): Promise<AdminSellersAnalytics> {
  const json = await adminRequest<AdminSellersAnalytics>(
    `/api/v1/analytics/admin/sellers${buildQuery({ limit })}`
  );
  return json.data;
}

/* --------------------------------- Users ---------------------------------- */

export async function fetchAdminUsers(
  params: AdminUsersParams = {}
): Promise<AdminUsersResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<AdminUser[]>(
    `/api/v1/users${buildQuery({
      page,
      limit,
      search: params.search,
      role: params.role,
      sellerStatus: params.sellerStatus,
      isBanned:
        params.isBanned === undefined ? undefined : String(params.isBanned),
    })}`
  );
  return {
    users: Array.isArray(json.data) ? json.data : [],
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function fetchAdminUser(userId: string): Promise<AdminUser> {
  const json = await adminRequest<AdminUser>(
    `/api/v1/users/${encodeURIComponent(userId)}`
  );
  return json.data;
}

export async function banAdminUser(userId: string): Promise<AdminUser> {
  const json = await adminRequest<AdminUser>(
    `/api/v1/users/${encodeURIComponent(userId)}/ban`,
    { method: "PATCH" }
  );
  return json.data;
}

export async function unbanAdminUser(userId: string): Promise<AdminUser> {
  const json = await adminRequest<AdminUser>(
    `/api/v1/users/${encodeURIComponent(userId)}/unban`,
    { method: "PATCH" }
  );
  return json.data;
}

export async function promoteAdminUserToSeller(
  userId: string
): Promise<AdminUser> {
  const json = await adminRequest<AdminUser>(
    `/api/v1/users/${encodeURIComponent(userId)}/promote`,
    { method: "PATCH" }
  );
  return json.data;
}

/* ---------------------------- Seller applications ------------------------- */

export async function fetchAdminSellerApplications(
  params: AdminApplicationsParams = {}
): Promise<AdminApplicationsResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<AdminSellerApplication[]>(
    `/api/v1/sellers/applications${buildQuery({
      page,
      limit,
      status: params.status,
    })}`
  );
  return {
    applications: Array.isArray(json.data) ? json.data : [],
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function approveAdminSellerApplication(
  applicationId: string
): Promise<AdminSellerApplication> {
  const json = await adminRequest<AdminSellerApplication>(
    `/api/v1/sellers/applications/${encodeURIComponent(applicationId)}/approve`,
    { method: "PATCH" }
  );
  return json.data;
}

export async function rejectAdminSellerApplication(
  applicationId: string,
  rejectionReason?: string
): Promise<AdminSellerApplication> {
  const json = await adminRequest<AdminSellerApplication>(
    `/api/v1/sellers/applications/${encodeURIComponent(applicationId)}/reject`,
    {
      method: "PATCH",
      body: rejectionReason ? { rejectionReason } : undefined,
    }
  );
  return json.data;
}

/* -------------------------------- Listings -------------------------------- */

export async function fetchAdminListings(
  params: AdminListingsParams = {}
): Promise<AdminListingsResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<AdminListing[]>(
    `/api/v1/admin/listings${buildQuery({
      page,
      limit,
      search: params.search,
      category: params.category,
      status: params.status,
      isFeatured:
        params.isFeatured === undefined ? undefined : String(params.isFeatured),
      sort: params.sort,
    })}`
  );
  return {
    listings: Array.isArray(json.data) ? json.data : [],
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function updateAdminListing(
  listingId: string,
  payload: Partial<{
    title: string;
    description: string;
    images: { url: string; fileId?: string | null }[];
    price: number;
    categoryId: string;
    condition: Listing["condition"];
    location: string;
  }>
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
  return json.data;
}

export async function approveAdminListing(
  listingId: string
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}/approve`,
    { method: "PATCH" }
  );
  return json.data;
}

export async function rejectAdminListing(
  listingId: string,
  rejectionReason?: string
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}/reject`,
    {
      method: "PATCH",
      body: rejectionReason ? { rejectionReason } : undefined,
    }
  );
  return json.data;
}

export async function removeAdminListing(
  listingId: string,
  removalReason: string
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}/remove`,
    {
      method: "PATCH",
      body: { removalReason },
    }
  );
  return json.data;
}

export async function restoreAdminListing(
  listingId: string
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}/restore`,
    { method: "PATCH" }
  );
  return json.data;
}

export async function featureAdminListing(
  listingId: string,
  isFeatured: boolean
): Promise<Listing> {
  const json = await adminRequest<Listing>(
    `/api/v1/admin/listings/${encodeURIComponent(listingId)}/feature`,
    {
      method: "PATCH",
      body: { isFeatured },
    }
  );
  return json.data;
}

/* --------------------------------- Orders --------------------------------- */

export async function fetchAdminOrders(
  params: AdminOrdersParams = {}
): Promise<AdminOrdersResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<AdminOrder[]>(
    `/api/v1/admin/orders${buildQuery({
      page,
      limit,
      status: params.status,
      paymentStatus: params.paymentStatus,
      search: params.search,
      sort: params.sort,
    })}`
  );
  return {
    orders: Array.isArray(json.data) ? json.data : [],
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function fetchAdminOrder(orderId: string): Promise<AdminOrder> {
  const json = await adminRequest<AdminOrder>(
    `/api/v1/orders/${encodeURIComponent(orderId)}`
  );
  return json.data;
}

/* -------------------------------- Payments -------------------------------- */

export async function fetchAdminPayments(
  params: AdminPaymentsParams = {}
): Promise<AdminPaymentsResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<AdminPayment[]>(
    `/api/v1/admin/payments${buildQuery({
      page,
      limit,
      status: params.status,
      method: params.method,
      search: params.search,
      requiresManualReview:
        params.requiresManualReview === undefined
          ? undefined
          : String(params.requiresManualReview),
    })}`
  );
  return {
    payments: Array.isArray(json.data) ? json.data : [],
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function refundAdminPayment(
  paymentId: string,
  reason?: string
): Promise<AdminPayment> {
  const json = await adminRequest<AdminPayment>(
    `/api/v1/admin/payments/${encodeURIComponent(paymentId)}/refund`,
    {
      method: "PATCH",
      body: reason ? { reason } : undefined,
    }
  );
  return json.data;
}

/* ------------------------------- Categories ------------------------------- */

export async function fetchAdminCategories(
  params: AdminCategoriesParams = {}
): Promise<AdminCategory[]> {
  const json = await adminRequest<AdminCategory[]>(
    `/api/v1/categories/admin${buildQuery({
      search: params.search,
      isActive:
        params.isActive === undefined ? undefined : String(params.isActive),
    })}`
  );
  return Array.isArray(json.data) ? json.data : [];
}

export async function createAdminCategory(
  payload: AdminCategoryPayload
): Promise<AdminCategory> {
  const json = await adminRequest<AdminCategory>("/api/v1/categories", {
    method: "POST",
    body: payload,
  });
  return json.data;
}

export async function updateAdminCategory(
  categoryId: string,
  payload: Partial<AdminCategoryPayload>
): Promise<AdminCategory> {
  const json = await adminRequest<AdminCategory>(
    `/api/v1/categories/${encodeURIComponent(categoryId)}`,
    {
      method: "PATCH",
      body: payload,
    }
  );
  return json.data;
}

export async function updateAdminCategoryStatus(
  categoryId: string,
  isActive: boolean
): Promise<AdminCategory> {
  const json = await adminRequest<AdminCategory>(
    `/api/v1/categories/${encodeURIComponent(categoryId)}/status`,
    {
      method: "PATCH",
      body: { isActive },
    }
  );
  return json.data;
}

export async function deleteAdminCategory(
  categoryId: string
): Promise<AdminCategory> {
  const json = await adminRequest<AdminCategory>(
    `/api/v1/categories/${encodeURIComponent(categoryId)}`,
    { method: "DELETE" }
  );
  return json.data;
}

/* --------------------------------- Reviews -------------------------------- */

export async function fetchAdminReviews(
  params: AdminReviewsParams = {}
): Promise<AdminReviewsResult> {
  const page = params.page ?? 1;
  const limit = params.limit ?? 10;
  const json = await adminRequest<{
    reviews: AdminReviewsResult["reviews"];
    summary: AdminReviewsResult["summary"];
  }>(`/api/v1/admin/reviews${buildQuery({ page, limit })}`);

  return {
    reviews: Array.isArray(json.data?.reviews) ? json.data.reviews : [],
    summary: json.data?.summary ?? { averageRating: 0, totalReviews: 0 },
    meta: metaOrEmpty(json.meta, {
      page,
      limit,
      total: 0,
      totalPages: 0,
    }),
  };
}

export async function deleteAdminReview(reviewId: string): Promise<void> {
  await adminRequest<AdminReviewsResult["reviews"][number]>(
    `/api/v1/admin/reviews/${encodeURIComponent(reviewId)}`,
    { method: "DELETE" }
  );
}
