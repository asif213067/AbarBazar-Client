import type { QueryClient } from "@tanstack/react-query";
import type {
  AdminApplicationsParams,
  AdminCategoriesParams,
  AdminListingsParams,
  AdminOrdersParams,
  AdminPaymentsParams,
  AdminReviewsParams,
  AdminUsersParams,
} from "@/types/admin";

export const adminKeys = {
  all: ["admin"] as const,
  analytics: {
    all: ["admin", "analytics"] as const,
    overview: ["admin", "analytics", "overview"] as const,
    revenue: (months: number) =>
      ["admin", "analytics", "revenue", months] as const,
    orders: (months: number) =>
      ["admin", "analytics", "orders", months] as const,
    listings: ["admin", "analytics", "listings"] as const,
    categories: ["admin", "analytics", "categories"] as const,
    sellers: (limit: number) =>
      ["admin", "analytics", "sellers", limit] as const,
  },
  users: {
    all: ["admin", "users"] as const,
    list: (params: AdminUsersParams) =>
      ["admin", "users", "list", params] as const,
    detail: (userId: string) => ["admin", "users", "detail", userId] as const,
  },
  applications: {
    all: ["admin", "seller-applications"] as const,
    list: (params: AdminApplicationsParams) =>
      ["admin", "seller-applications", "list", params] as const,
  },
  listings: {
    all: ["admin", "listings"] as const,
    list: (params: AdminListingsParams) =>
      ["admin", "listings", "list", params] as const,
  },
  orders: {
    all: ["admin", "orders"] as const,
    list: (params: AdminOrdersParams) =>
      ["admin", "orders", "list", params] as const,
    detail: (orderId: string) => ["admin", "orders", "detail", orderId] as const,
  },
  payments: {
    all: ["admin", "payments"] as const,
    list: (params: AdminPaymentsParams) =>
      ["admin", "payments", "list", params] as const,
  },
  categories: {
    all: ["admin", "categories"] as const,
    list: (params: AdminCategoriesParams) =>
      ["admin", "categories", "list", params] as const,
  },
  reviews: {
    all: ["admin", "reviews"] as const,
    list: (params: AdminReviewsParams) =>
      ["admin", "reviews", "list", params] as const,
  },
};

/**
 * Admin sections share overview counters, analytics, and list data. After any
 * mutation we invalidate the admin namespace; category mutations also refresh
 * the public category query used by the marketplace and seller forms.
 */
export async function invalidateAdminQueries(
  queryClient: QueryClient,
  options: { includePublicCategories?: boolean } = {}
): Promise<void> {
  const invalidations = [
    queryClient.invalidateQueries({ queryKey: adminKeys.all }),
  ];

  if (options.includePublicCategories) {
    invalidations.push(
      queryClient.invalidateQueries({ queryKey: ["categories"] })
    );
  }

  await Promise.all(invalidations);
}
