"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  Heart,
  Package,
  Search,
  Truck,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { ProductCard } from "@/components/shared/ProductCard";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useWishlist } from "@/hooks/useWishlist";
import { fetchListings } from "@/lib/api";
import { fetchMyOrders } from "@/lib/buyer-api";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
} from "@/types/buyer";
import { formatBDT } from "@/lib/format";

export default function BuyerOverviewPage() {
  const { user } = useCurrentUser();
  const { items: wishlistItems } = useWishlist();

  const {
    data: ordersData,
    isLoading: ordersLoading,
    isError: ordersError,
  } = useQuery({
    queryKey: ["buyer-orders", user?.id, "summary"],
    queryFn: () => fetchMyOrders({ page: 1, limit: 20 }),
    enabled: Boolean(user?.id),
  });

  const { data: recommendedData } = useQuery({
    queryKey: ["listings", "buyer-recommended"],
    queryFn: () => fetchListings({ page: 1, limit: 4, sort: "newest" }),
  });

  const orders = ordersData?.orders ?? [];
  const totalOrders = ordersData?.meta.total ?? 0;
  const activeOrders = orders.filter((o) =>
    ["pending", "confirmed", "shipped"].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === "delivered").length;
  const recentOrders = orders.slice(0, 4);
  const recommended = recommendedData?.listings ?? [];

  const statCards = [
    {
      label: "Total Orders",
      value: totalOrders,
      icon: Package,
      iconClass: "bg-surface-container text-foreground",
    },
    {
      label: "Active Orders",
      value: activeOrders,
      icon: Truck,
      iconClass: "bg-primary-container text-on-primary-container",
    },
    {
      label: "Completed Orders",
      value: completedOrders,
      icon: CheckCircle2,
      iconClass: "bg-primary-container text-on-primary-container",
    },
    {
      label: "Wishlist Items",
      value: wishlistItems.length,
      icon: Heart,
      iconClass: "bg-tertiary-container text-tertiary",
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
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between rounded-2xl border border-border bg-card p-5"
            >
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-1 font-mono text-2xl font-semibold text-foreground sm:text-3xl">
                  {ordersLoading && stat.label !== "Wishlist Items"
                    ? "—"
                    : stat.value}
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
            <div className="p-8 text-center text-sm text-destructive">
              Could not load your recent orders. Please try again.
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
                          href={`/listings/${order.listingId}`}
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          View Listing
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
