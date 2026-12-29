"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Heart,
  Package,
  Search,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { ProductCard } from "@/components/shared/ProductCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useWishlist } from "@/hooks/useWishlist";
import { fetchListings } from "@/lib/api";
import {
  fetchBuyerOverviewAnalytics,
  fetchMyOrders,
  fetchMyReviews,
} from "@/lib/buyer-api";
import { formatBDT } from "@/lib/format";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
  type OrderStatus,
} from "@/types/buyer";

const STATUS_SUMMARY_ORDER: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
];

export default function BuyerOverviewPage() {
  const { user } = useCurrentUser();
  const { items: wishlistItems } = useWishlist();

  const {
    data: analytics,
    isLoading: analyticsLoading,
    isError: analyticsError,
  } = useQuery({
    queryKey: ["buyer-analytics", user?.id],
    queryFn: fetchBuyerOverviewAnalytics,
    enabled: Boolean(user?.id),
  });

  const {
    data: ordersData,
    isLoading: ordersLoading,
    isError: ordersError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ["buyer-orders", user?.id, "summary"],
    queryFn: () => fetchMyOrders({ page: 1, limit: 5 }),
    enabled: Boolean(user?.id),
  });

  const {
    data: reviewsData,
    isLoading: reviewsLoading,
    isError: reviewsError,
    refetch: refetchReviews,
  } = useQuery({
    queryKey: ["buyer-reviews", user?.id, "recent"],
    queryFn: () => fetchMyReviews(1, 3),
    enabled: Boolean(user?.id),
  });

  const { data: recommendedData } = useQuery({
    queryKey: ["listings", "buyer-recommended"],
    queryFn: () => fetchListings({ page: 1, limit: 4, sort: "newest" }),
  });

  const recentOrders = ordersData?.orders ?? [];
  const recentReviews = reviewsData?.reviews ?? [];
  const recommended = recommendedData?.listings ?? [];

  const totalOrders = analytics?.orders.total ?? 0;
  const activeOrders = analytics?.orders.active ?? 0;
  const completedOrders = analytics?.orders.delivered ?? 0;
  const totalSpent = analytics?.spending.totalPaid ?? 0;
  const statusCounts = analytics?.orders.byStatus;

  const statCards = [
    {
      label: "Total Orders",
      value: String(totalOrders),
      icon: Package,
      iconClass: "bg-surface-container text-foreground",
    },
    {
      label: "Total Spent",
      value: formatBDT(totalSpent),
      icon: Wallet,
      iconClass: "bg-primary-container text-on-primary-container",
      isMoney: true,
    },
    {
      label: "Active Orders",
      value: String(activeOrders),
      icon: Truck,
      iconClass: "bg-tertiary-container text-tertiary",
    },
    {
      label: "Completed Orders",
      value: String(completedOrders),
      icon: CheckCircle2,
      iconClass: "bg-primary-container text-on-primary-container",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-warm-sand p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <h2 className="font-display text-2xl text-foreground sm:text-3xl">
            Welcome back, {user?.name || "AbarBazar Buyer"}
          </h2>
          <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
            Track your active pre-owned orders, saved wishlist items, and
            verified seller updates across Bangladesh.
          </p>
        </div>
        <Link
          href="/listings"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Search className="h-4 w-4" />
          Browse Listings
        </Link>
      </section>

      {/* KPI Summary Cards */}
      <section className="space-y-3">
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="flex items-center justify-between gap-2 rounded-2xl border border-border bg-card p-5"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-muted-foreground">
                    {stat.label}
                  </p>
                  <p
                    className={`mt-1 truncate font-mono font-semibold text-foreground ${
                      stat.isMoney ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"
                    }`}
                  >
                    {analyticsLoading || analyticsError ? "—" : stat.value}
                  </p>
                </div>
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}
                >
                  <Icon className="h-5 w-5" />
                </span>
              </div>
            );
          })}
        </div>

        {/* Order Status Breakdown & Wishlist Link */}
        {statusCounts ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-4 py-3 text-xs">
            <span className="mr-1 font-semibold text-foreground">
              Order Breakdown:
            </span>
            {STATUS_SUMMARY_ORDER.map((status) => (
              <Link
                key={status}
                href="/dashboard/buyer/orders"
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold transition-opacity hover:opacity-80 ${getOrderStatusBadgeClasses(status)}`}
              >
                <span>{formatOrderStatusLabel(status)}</span>
                <span className="font-mono">{statusCounts[status] ?? 0}</span>
              </Link>
            ))}
            <Link
              href="/dashboard/buyer/wishlist"
              className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-surface-low px-2.5 py-0.5 text-[11px] font-semibold text-foreground hover:text-primary"
            >
              <Heart className="h-3 w-3 text-primary" />
              <span>Wishlist: {wishlistItems.length}</span>
            </Link>
          </div>
        ) : analyticsError ? (
          <p className="text-xs text-destructive">
            Could not load accurate order statistics right now.
          </p>
        ) : null}
      </section>

      {/* Recent Orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/dashboard/buyer/orders"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all orders
          </Link>
        </div>

        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {ordersLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-12 animate-pulse rounded-lg bg-surface-container"
                />
              ))}
            </div>
          ) : ordersError ? (
            <div className="flex flex-col items-center p-8 text-center">
              <p className="text-sm text-destructive">
                Could not load your recent orders. Please try again.
              </p>
              <button
                type="button"
                onClick={() => void refetchOrders()}
                className="mt-3 inline-flex h-8 items-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground"
              >
                Try Again
              </button>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="p-10 text-center">
              <p className="text-sm font-semibold text-foreground">
                You haven&apos;t placed any orders yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Explore approved pre-owned listings to find your first great
                deal.
              </p>
              <Link
                href="/listings"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Browse Listings
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-4 py-3">Order Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {recentOrders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface-low">
                            <MarketplaceImage
                              src={
                                order.listingSnapshot.imageUrl ||
                                "/images/homepage-banner.png"
                              }
                              alt={order.listingSnapshot.title}
                              fill
                              sizes="40px"
                              className="object-cover"
                            />
                          </div>
                          <span className="max-w-[220px] truncate font-medium text-foreground">
                            {order.listingSnapshot.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-foreground">
                        {formatBDT(order.amount)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatPaymentStatusLabel(order.paymentStatus)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderStatusBadgeClasses(order.status)}`}
                        >
                          {formatOrderStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Link
                          href={`/dashboard/buyer/orders/${order.id}`}
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Recent Reviews */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl text-foreground">
            Recent Reviews
          </h2>
          <Link
            href="/dashboard/buyer/reviews"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all reviews
          </Link>
        </div>

        <div className="rounded-2xl border border-border bg-card">
          {reviewsLoading ? (
            <div className="space-y-3 p-6">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-16 animate-pulse rounded-lg bg-surface-container"
                />
              ))}
            </div>
          ) : reviewsError ? (
            <div className="flex flex-col items-center p-8 text-center">
              <p className="text-sm text-destructive">
                Could not load your recent reviews.
              </p>
              <button
                type="button"
                onClick={() => void refetchReviews()}
                className="mt-3 inline-flex h-8 items-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground"
              >
                Try Again
              </button>
            </div>
          ) : recentReviews.length === 0 ? (
            <div className="p-8 text-center">
              <p className="text-sm font-semibold text-foreground">
                No reviews submitted yet
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Once an order is delivered, you can rate and review the seller.
              </p>
              <Link
                href="/dashboard/buyer/orders"
                className="mt-4 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
              >
                View My Orders
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {recentReviews.map((review) => (
                <article
                  key={review.id}
                  className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {new Date(review.createdAt).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <p className="mt-1.5 line-clamp-2 text-sm text-foreground">
                      {review.comment}
                    </p>
                  </div>
                  <Link
                    href={`/listings/${review.listingId}`}
                    className="inline-flex h-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-low px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                  >
                    View Listing
                  </Link>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recommended for You */}
      {recommended.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-xl text-foreground">
              Recommended for You
            </h2>
            <Link
              href="/listings"
              className="text-xs font-semibold text-primary hover:underline"
            >
              Explore more
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {recommended.map((listing) => (
              <ProductCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
