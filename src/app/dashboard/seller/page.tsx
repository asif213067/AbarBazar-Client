"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Banknote,
  CheckCircle2,
  Clock,
  Plus,
  ShieldCheck,
  Tag,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatBDT, formatConditionLabel, getConditionBadgeClasses } from "@/lib/format";
import {
  fetchMySellerListings,
  fetchSellerOrders,
  fetchSellerOverview,
} from "@/lib/seller-api";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
} from "@/types/buyer";
import {
  formatListingStatusLabel,
  getListingStatusBadgeClasses,
} from "@/types/seller";

export default function SellerOverviewPage() {
  const { user } = useCurrentUser();

  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ["seller-overview", user?.id],
    queryFn: () => fetchSellerOverview(6),
    enabled: Boolean(user?.id),
  });

  const { data: recentOrdersData, isLoading: ordersLoading } = useQuery({
    queryKey: ["seller-orders", user?.id, "overview"],
    queryFn: () => fetchSellerOrders({ page: 1, limit: 4 }),
    enabled: Boolean(user?.id),
  });

  const { data: recentListingsData, isLoading: listingsLoading } = useQuery({
    queryKey: ["seller-listings", user?.id, "overview"],
    queryFn: () => fetchMySellerListings({ page: 1, limit: 4 }),
    enabled: Boolean(user?.id),
  });

  const recentOrders = recentOrdersData?.orders ?? [];
  const recentListings = recentListingsData?.listings ?? [];
  const monthlyRevenue = overview?.revenue.monthly ?? [];

  const avgOrderValue =
    overview && overview.orders.paidOrders > 0
      ? Math.round(overview.revenue.total / overview.orders.paidOrders)
      : 0;

  const statCards = [
    {
      label: "Total Listings",
      value: overview?.listings.total ?? 0,
      icon: Tag,
      iconClass: "bg-surface-container text-foreground",
    },
    {
      label: "Active Listings",
      value: overview?.listings.active ?? 0,
      icon: CheckCircle2,
      iconClass: "bg-primary-container text-on-primary-container",
    },
    {
      label: "Pending Approval",
      value: overview?.listings.pending ?? 0,
      icon: Clock,
      iconClass: "bg-tertiary-container text-tertiary",
    },
    {
      label: "Total Revenue",
      value: formatBDT(overview?.revenue.total ?? 0),
      icon: Banknote,
      iconClass: "bg-primary-container text-on-primary-container",
      isMoney: true,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <section className="flex flex-col justify-between gap-4 rounded-2xl border border-border bg-warm-sand p-6 sm:flex-row sm:items-center sm:p-7">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">
              Welcome back, {user?.businessName || user?.name || "Seller"}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container">
              <ShieldCheck className="h-3 w-3" />
              Verified Seller
            </span>
          </div>
          <p className="mt-1.5 max-w-xl text-sm text-muted-foreground">
            Manage your pre-owned listings, ship confirmed buyer orders, and
            track your BDT sales across Bangladesh.
          </p>
        </div>

        <Link
          href="/dashboard/seller/listings/new"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add New Listing
        </Link>
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {stat.label}
                </p>
                <p
                  className={`mt-1 truncate font-mono font-semibold text-foreground ${
                    stat.isMoney
                      ? "text-lg text-primary sm:text-2xl"
                      : "text-2xl sm:text-3xl"
                  }`}
                >
                  {overviewLoading ? "—" : stat.value}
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

      {/* Sales Performance Chart */}
      <section className="rounded-2xl border border-border bg-card p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/70 pb-4">
          <div>
            <h2 className="font-display text-xl text-foreground">
              Sales Performance
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Monthly paid sales revenue in Bangladeshi Taka (৳) over the last 6
              months.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            <div>
              <span className="text-muted-foreground">Sold Listings: </span>
              <span className="font-mono font-semibold text-foreground">
                {overview?.listings.sold ?? 0}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Total Views: </span>
              <span className="font-mono font-semibold text-foreground">
                {overview?.listings.totalViews ?? 0}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
          <div className="h-60 lg:col-span-9">
            {overviewLoading ? (
              <div className="h-full animate-pulse rounded-xl bg-surface-container" />
            ) : monthlyRevenue.length === 0 ? (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-border bg-surface-low text-xs text-muted-foreground">
                No paid orders recorded in the last 6 months yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#dce3dc" />
                  <XAxis
                    dataKey="label"
                    tick={{ fontSize: 12, fill: "#58615a" }}
                  />
                  <YAxis tick={{ fontSize: 12, fill: "#58615a" }} />
                  <Tooltip
                    formatter={(value) => [
                      formatBDT(Number(value ?? 0)),
                      "Revenue",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    fill="#34694B"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div className="space-y-3 rounded-xl border border-border bg-surface-low p-4 lg:col-span-3">
            <div>
              <p className="text-xs text-muted-foreground">Total Revenue</p>
              <p className="mt-0.5 font-mono text-xl font-semibold text-primary">
                {formatBDT(overview?.revenue.total ?? 0)}
              </p>
            </div>
            <div className="flex items-center justify-between border-t border-border/70 pt-3 text-xs">
              <span className="text-muted-foreground">Paid Orders</span>
              <span className="font-mono font-semibold text-foreground">
                {overview?.orders.paidOrders ?? 0}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Avg. Order Value</span>
              <span className="font-mono font-semibold text-foreground">
                {formatBDT(avgOrderValue)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Seller Rating</span>
              <span className="font-mono font-semibold text-foreground">
                {overview && overview.reviews.total > 0
                  ? `${overview.reviews.averageRating.toFixed(1)} (${overview.reviews.total})`
                  : "New"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Orders */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl text-foreground">
            Recent Orders
          </h2>
          <Link
            href="/dashboard/seller/orders"
            className="text-xs font-semibold text-primary hover:underline"
          >
            Manage all orders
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
          ) : recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No orders received for your listings yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="px-5 py-3">Product</th>
                    <th className="px-4 py-3">Buyer</th>
                    <th className="px-4 py-3">Order Date</th>
                    <th className="px-4 py-3">Amount</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-5 py-3 text-right">Order Status</th>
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
                          <span className="max-w-[200px] truncate font-medium text-foreground">
                            {order.listingSnapshot.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {order.buyer?.name || order.shippingAddress.fullName}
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
                      <td className="px-5 py-3.5 text-right">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderStatusBadgeClasses(order.status)}`}
                        >
                          {formatOrderStatusLabel(order.status)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Recent Listings */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl text-foreground">
            Recent Listings
          </h2>
          <Link
            href="/dashboard/seller/listings"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all listings
          </Link>
        </div>

        {listingsLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-64 animate-pulse rounded-xl border border-border bg-card p-3"
              />
            ))}
          </div>
        ) : recentListings.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center">
            <p className="text-sm font-semibold text-foreground">
              You haven&apos;t created any listings yet
            </p>
            <Link
              href="/dashboard/seller/listings/new"
              className="mt-3 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              Add New Listing
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recentListings.map((listing) => (
              <Link
                key={listing.id}
                href={`/dashboard/seller/listings/${listing.id}/edit`}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3 transition-colors hover:border-outline-variant"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-low">
                  <MarketplaceImage
                    src={
                      listing.images[0]?.url || "/images/homepage-banner.png"
                    }
                    alt={listing.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${getConditionBadgeClasses(listing.condition)}`}
                  >
                    {formatConditionLabel(listing.condition)}
                  </span>
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${getListingStatusBadgeClasses(listing.status)}`}
                  >
                    {formatListingStatusLabel(listing.status)}
                  </span>
                </div>
                <h3 className="mt-2 line-clamp-2 min-h-[2.5rem] font-sans text-sm font-semibold text-foreground group-hover:text-primary">
                  {listing.title}
                </h3>
                <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-2.5 text-xs">
                  <span className="font-mono font-semibold text-foreground">
                    {formatBDT(listing.price)}
                  </span>
                  <span className="font-medium text-primary">Edit</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
