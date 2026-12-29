"use client";

import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart3,
  FolderOpen,
  Store,
  type LucideIcon,
} from "lucide-react";
import {
  fetchAdminListingsAnalytics,
  fetchAdminPopularCategories,
  fetchAdminSellersAnalytics,
} from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import {
  formatMoney,
  formatNumber,
  getAdminListingStatusTone,
  getSellerStatusTone,
  formatSellerStatusLabel,
  type AdminStatusCount,
  type AdminTone,
} from "@/types/admin";
import type { SellerStatus } from "@/types/auth";
import { AdminAvatar } from "../AdminAvatar";
import { AdminBadge } from "../AdminBadge";
import { AdminErrorState } from "../AdminStates";

const TOP_SELLERS_LIMIT = 5;

function listingStatusLabel(status: string): string {
  switch (status) {
    case "pending":
      return "Pending";
    case "approved":
      return "Approved";
    case "active":
      return "Active";
    case "rejected":
      return "Rejected";
    case "removed":
      return "Removed";
    case "sold":
      return "Sold";
    default:
      return status;
  }
}

function listingStatusTone(status: string): AdminTone {
  if (
    status === "pending" ||
    status === "approved" ||
    status === "active" ||
    status === "rejected" ||
    status === "removed" ||
    status === "sold"
  ) {
    return getAdminListingStatusTone(status);
  }
  return "neutral";
}

function listingStatusBarClass(status: string): string {
  if (status === "pending") return "bg-tertiary";
  if (status === "approved" || status === "active") return "bg-primary";
  if (status === "rejected" || status === "removed") return "bg-destructive";
  if (status === "sold") return "bg-secondary";
  return "bg-muted-foreground";
}

function conditionLabel(condition: string): string {
  switch (condition) {
    case "like-new":
      return "Like New";
    case "new":
      return "New";
    case "refurbished":
      return "Refurbished";
    case "used":
      return "Gently Used";
    default:
      return condition;
  }
}

function InsightPanel({
  title,
  description,
  icon: Icon,
  isLoading,
  isError,
  errorMessage,
  onRetry,
  isRetrying,
  children,
}: {
  title: string;
  description: string;
  icon: LucideIcon;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  onRetry: () => void;
  isRetrying: boolean;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-2xl border border-border bg-card">
      <div className="flex items-start gap-3 border-b border-border/70 px-5 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
          <Icon className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <h3 className="font-sans text-sm font-semibold text-foreground">
            {title}
          </h3>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
            {description}
          </p>
        </div>
      </div>
      <div className="flex-1 p-5">
        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="space-y-3"
          >
            <span className="sr-only">Loading {title.toLowerCase()}</span>
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-9 animate-pulse rounded-lg bg-surface-container"
              />
            ))}
          </div>
        ) : isError ? (
          <AdminErrorState
            title={`Unable to load ${title.toLowerCase()}`}
            message={errorMessage}
            onRetry={onRetry}
            isRetrying={isRetrying}
          />
        ) : (
          children
        )}
      </div>
    </div>
  );
}

function InlineEmpty({ message }: { message: string }) {
  return (
    <div className="flex h-full min-h-32 items-center justify-center rounded-xl border border-dashed border-border bg-surface-low px-4 py-6 text-center text-xs leading-5 text-muted-foreground">
      {message}
    </div>
  );
}

export function AdminOverviewInsights() {
  const listingsQuery = useQuery({
    queryKey: adminKeys.analytics.listings,
    queryFn: fetchAdminListingsAnalytics,
  });

  const categoriesQuery = useQuery({
    queryKey: adminKeys.analytics.categories,
    queryFn: fetchAdminPopularCategories,
  });

  const sellersQuery = useQuery({
    queryKey: adminKeys.analytics.sellers(TOP_SELLERS_LIMIT),
    queryFn: () => fetchAdminSellersAnalytics(TOP_SELLERS_LIMIT),
  });

  const listingsAnalytics = listingsQuery.data;
  const categories = (categoriesQuery.data ?? []).slice(0, 6);
  const maxCategoryListings = Math.max(
    ...(categoriesQuery.data ?? []).map((category) => category.listingCount),
    1
  );
  const sellersAnalytics = sellersQuery.data;
  const topSellers = sellersAnalytics?.topSellers ?? [];

  const statusRows: AdminStatusCount[] = [...(listingsAnalytics?.byStatus ?? [])].sort(
    (a, b) => b.count - a.count
  );
  const statusTotal = Math.max(listingsAnalytics?.total ?? 0, 1);

  return (
    <section
      aria-labelledby="admin-insights-heading"
      className="space-y-4"
    >
      <div>
        <h2
          id="admin-insights-heading"
          className="font-display text-xl text-foreground"
        >
          Marketplace Insights
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Listing health, category demand, and seller performance from live
          AbarBazar records.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {/* Listing health */}
        <InsightPanel
          title="Listing Health"
          description="Inventory mix by moderation status and item condition."
          icon={BarChart3}
          isLoading={listingsQuery.isLoading}
          isError={listingsQuery.isError}
          errorMessage={
            listingsQuery.error instanceof Error
              ? listingsQuery.error.message
              : "Something went wrong while fetching listing analytics."
          }
          onRetry={() => void listingsQuery.refetch()}
          isRetrying={listingsQuery.isFetching}
        >
          {!listingsAnalytics || listingsAnalytics.total === 0 ? (
            <InlineEmpty message="No listings have been submitted yet. Listing status and condition breakdowns will appear here once sellers add inventory." />
          ) : (
            <div className="space-y-5">
              <dl className="grid grid-cols-3 gap-2.5">
                <div className="rounded-xl border border-border bg-surface-low px-3 py-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Total
                  </dt>
                  <dd className="mt-1 font-mono text-lg font-semibold text-foreground">
                    {formatNumber(listingsAnalytics.total)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-surface-low px-3 py-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Views
                  </dt>
                  <dd className="mt-1 font-mono text-lg font-semibold text-foreground">
                    {formatNumber(listingsAnalytics.totalViews)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-surface-low px-3 py-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                    Featured
                  </dt>
                  <dd className="mt-1 font-mono text-lg font-semibold text-tertiary">
                    {formatNumber(listingsAnalytics.featuredCount)}
                  </dd>
                </div>
              </dl>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  By status
                </p>
                {statusRows.length === 0 ? (
                  <p className="mt-2 text-xs text-muted-foreground">
                    No status data available.
                  </p>
                ) : (
                  <ul className="mt-2.5 space-y-3">
                    {statusRows.map((row) => {
                      const share = (row.count / statusTotal) * 100;
                      return (
                        <li key={row.status}>
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="flex items-center gap-2">
                              <AdminBadge tone={listingStatusTone(row.status)}>
                                {listingStatusLabel(row.status)}
                              </AdminBadge>
                            </span>
                            <span className="font-mono text-[11px] text-muted-foreground">
                              <span className="font-semibold text-foreground">
                                {formatNumber(row.count)}
                              </span>{" "}
                              · {share.toFixed(1)}%
                            </span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-container">
                            <div
                              className={`h-full rounded-full ${listingStatusBarClass(
                                row.status
                              )}`}
                              style={{
                                width: `${Math.max(share, row.count > 0 ? 2 : 0)}%`,
                              }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {listingsAnalytics.byCondition.length > 0 ? (
                <div className="border-t border-border/70 pt-4">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                    By condition
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {listingsAnalytics.byCondition.map((row) => (
                      <li key={row.status}>
                        <AdminBadge tone="neutral">
                          {conditionLabel(row.status)}:{" "}
                          <span className="font-mono">
                            {formatNumber(row.count)}
                          </span>
                        </AdminBadge>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </InsightPanel>

        {/* Popular categories */}
        <InsightPanel
          title="Popular Categories"
          description="Categories ranked by total listings and marketplace views."
          icon={FolderOpen}
          isLoading={categoriesQuery.isLoading}
          isError={categoriesQuery.isError}
          errorMessage={
            categoriesQuery.error instanceof Error
              ? categoriesQuery.error.message
              : "Something went wrong while fetching category analytics."
          }
          onRetry={() => void categoriesQuery.refetch()}
          isRetrying={categoriesQuery.isFetching}
        >
          {categories.length === 0 ? (
            <InlineEmpty message="No category activity yet. Categories will be ranked here once listings reference them." />
          ) : (
            <ol className="space-y-3.5">
              {categories.map((category, index) => (
                <li key={category.categoryId}>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-surface-container font-mono text-[10px] font-semibold text-secondary">
                        {index + 1}
                      </span>
                      <span className="truncate font-medium text-foreground">
                        {category.name}
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {formatNumber(category.listingCount)}
                      </span>{" "}
                      {category.listingCount === 1 ? "listing" : "listings"}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-container">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${Math.max(
                          (category.listingCount / maxCategoryListings) * 100,
                          3
                        )}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {formatNumber(category.availableListings)} available ·{" "}
                    {formatNumber(category.totalViews)} views
                  </p>
                </li>
              ))}
            </ol>
          )}
        </InsightPanel>

        {/* Top sellers */}
        <InsightPanel
          title="Top Sellers"
          description="Ranked by paid, non-cancelled order revenue."
          icon={Store}
          isLoading={sellersQuery.isLoading}
          isError={sellersQuery.isError}
          errorMessage={
            sellersQuery.error instanceof Error
              ? sellersQuery.error.message
              : "Something went wrong while fetching seller analytics."
          }
          onRetry={() => void sellersQuery.refetch()}
          isRetrying={sellersQuery.isFetching}
        >
          {topSellers.length === 0 ? (
            <InlineEmpty message="No paid seller orders yet. Top sellers will be ranked here after buyers complete paid orders." />
          ) : (
            <ol className="space-y-3.5">
              {topSellers.map((seller, index) => (
                <li
                  key={seller.sellerId}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="relative flex shrink-0 items-center">
                      <AdminAvatar
                        name={seller.businessName || seller.name}
                        email=""
                        size="sm"
                      />
                      <span className="absolute -left-1 -top-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-surface-container font-mono text-[9px] font-semibold text-secondary">
                        {index + 1}
                      </span>
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-foreground">
                        {seller.businessName || seller.name}
                      </p>
                      <p className="truncate text-[11px] text-muted-foreground">
                        {seller.businessName ? `${seller.name} · ` : ""}
                        {formatNumber(seller.totalOrders)} paid{" "}
                        {seller.totalOrders === 1 ? "order" : "orders"}
                      </p>
                    </div>
                  </div>
                  <p className="shrink-0 font-mono text-xs font-semibold text-primary">
                    {formatMoney(seller.totalRevenue)}
                  </p>
                </li>
              ))}
            </ol>
          )}

          {sellersAnalytics && sellersAnalytics.applicationsByStatus.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-border/70 pt-4">
              {sellersAnalytics.applicationsByStatus.map((item) => {
                const sellerStatus: SellerStatus | null =
                  item.status === "pending" ||
                  item.status === "approved" ||
                  item.status === "rejected"
                    ? item.status
                    : null;
                return (
                  <AdminBadge
                    key={item.status}
                    tone={
                      sellerStatus ? getSellerStatusTone(sellerStatus) : "neutral"
                    }
                  >
                    {sellerStatus
                      ? formatSellerStatusLabel(sellerStatus)
                      : item.status}{" "}
                    applications:{" "}
                    <span className="font-mono">
                      {formatNumber(item.count)}
                    </span>
                  </AdminBadge>
                );
              })}
            </div>
          ) : null}
        </InsightPanel>
      </div>
    </section>
  );
}
