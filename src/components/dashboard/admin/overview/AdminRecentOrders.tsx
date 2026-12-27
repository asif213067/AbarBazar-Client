"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Eye, Package } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { fetchAdminOrders } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { formatBDT } from "@/lib/format";
import {
  formatAdminDate,
  formatAdminOrderStatus,
  formatAdminPaymentStatus,
  formatNumber,
  getAdminOrderPaymentTone,
  getAdminOrderStatusTone,
  shortId,
  type AdminOrdersParams,
} from "@/types/admin";
import { AdminBadge } from "../AdminBadge";
import { AdminEmptyState, AdminErrorState } from "../AdminStates";
import { OrderDetailsDialog } from "../OrderDetailsDialog";

const RECENT_ORDERS_PARAMS: AdminOrdersParams = { page: 1, limit: 4 };
const FALLBACK_IMAGE = "/images/homepage-banner.png";

export function AdminRecentOrders() {
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const ordersQuery = useQuery({
    queryKey: adminKeys.orders.list(RECENT_ORDERS_PARAMS),
    queryFn: () => fetchAdminOrders(RECENT_ORDERS_PARAMS),
  });

  const orders = ordersQuery.data?.orders ?? [];
  const total = ordersQuery.data?.meta.total ?? 0;

  return (
    <section aria-labelledby="admin-recent-orders-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="admin-recent-orders-heading"
            className="font-display text-xl text-foreground"
          >
            Recent Orders
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Latest orders placed across the marketplace.
          </p>
        </div>
        <Link
          href="/dashboard/admin/orders"
          className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
        >
          View all orders
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {ordersQuery.isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-border bg-card p-5"
        >
          <span className="sr-only">Loading recent orders</span>
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        </div>
      ) : ordersQuery.isError ? (
        <AdminErrorState
          title="Unable to load recent orders"
          message={
            ordersQuery.error instanceof Error
              ? ordersQuery.error.message
              : "Something went wrong while fetching recent orders."
          }
          onRetry={() => void ordersQuery.refetch()}
          isRetrying={ordersQuery.isFetching}
        />
      ) : orders.length === 0 ? (
        <AdminEmptyState
          icon={Package}
          title="No orders yet"
          description="Orders will appear here as soon as buyers start purchasing listings from sellers."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment Status</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Placed</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {orders.map((order) => (
                  <tr
                    key={order.id}
                    className="align-middle transition-colors hover:bg-surface-low/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-surface-low">
                          <MarketplaceImage
                            src={
                              order.listingSnapshot.imageUrl || FALLBACK_IMAGE
                            }
                            alt={order.listingSnapshot.title}
                            fill
                            sizes="44px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[210px] truncate text-sm font-semibold text-foreground">
                            {order.listingSnapshot.title}
                          </p>
                          <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                            #{shortId(order.id)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[140px] truncate text-xs font-medium text-foreground">
                        {order.buyer?.name || order.shippingAddress.fullName}
                      </p>
                      <p className="mt-0.5 max-w-[140px] truncate text-[11px] text-muted-foreground">
                        {order.buyer?.businessName || "Buyer"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="max-w-[150px] truncate text-xs font-medium text-foreground">
                        {order.seller?.businessName ||
                          order.seller?.name ||
                          "Unavailable"}
                      </p>
                      {order.seller?.businessName && order.seller?.name ? (
                        <p className="mt-0.5 max-w-[150px] truncate text-[11px] text-muted-foreground">
                          {order.seller.name}
                        </p>
                      ) : null}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-foreground">
                      {formatBDT(order.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminBadge
                        tone={getAdminOrderPaymentTone(order.paymentStatus)}
                      >
                        {formatAdminPaymentStatus(order.paymentStatus)}
                      </AdminBadge>
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminBadge tone={getAdminOrderStatusTone(order.status)}>
                        {formatAdminOrderStatus(order.status)}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {formatAdminDate(order.createdAt)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="h-8 gap-1.5 px-2.5 text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 px-5 py-3 text-xs text-muted-foreground">
            <span>
              Showing the latest{" "}
              <span className="font-semibold text-foreground">
                {orders.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {formatNumber(total)}
              </span>{" "}
              orders
            </span>
            <Link
              href="/dashboard/admin/orders"
              className="font-semibold text-primary hover:underline"
            >
              Open Order Management
            </Link>
          </div>
        </div>
      )}

      <OrderDetailsDialog
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </section>
  );
}
