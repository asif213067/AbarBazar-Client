"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Eye, Info, Loader2, Package, RefreshCw } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { fetchAdminOrders } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { formatBDT } from "@/lib/format";
import {
  ADMIN_ORDER_PAYMENT_STATUS_OPTIONS,
  ADMIN_ORDER_STATUS_OPTIONS,
  formatAdminDate,
  formatAdminOrderStatus,
  formatAdminPaymentStatus,
  formatPaymentMethod,
  getAdminOrderPaymentTone,
  getAdminOrderStatusTone,
  shortId,
  type AdminOrderSortOption,
  type AdminOrdersParams,
} from "@/types/admin";
import type { OrderStatus, PaymentStatus } from "@/types/buyer";
import { AdminBadge } from "./AdminBadge";
import { AdminFormField, adminSelectClass } from "./AdminFormField";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminSearchInput } from "./AdminSearchInput";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { OrderDetailsDialog } from "./OrderDetailsDialog";

const PAGE_SIZE = 10;
const FALLBACK_IMAGE = "/images/homepage-banner.png";

export function AdminOrders() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState<"all" | OrderStatus>("all");
  const [paymentStatus, setPaymentStatus] = useState<"all" | PaymentStatus>(
    "all"
  );
  const [sort, setSort] = useState<AdminOrderSortOption>("newest");
  const [page, setPage] = useState(1);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const params: AdminOrdersParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status: status === "all" ? undefined : status,
    paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
    sort,
  };

  const ordersQuery = useQuery({
    queryKey: adminKeys.orders.list(params),
    queryFn: () => fetchAdminOrders(params),
    placeholderData: keepPreviousData,
  });

  const orders = ordersQuery.data?.orders ?? [];
  const meta = ordersQuery.data?.meta;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Order Management"
        description="Monitor marketplace orders across buyers and sellers, inspect payment progress, and open full order records. Order status changes remain with the buyer, seller, and payment workflows."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void ordersQuery.refetch()}
            disabled={ordersQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                ordersQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-secondary/25 bg-secondary-container/50 px-4 py-3 text-xs leading-5 text-on-secondary-container">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          Orders are read-only for administrators. To change an order&apos;s
          payment state, use the Payment Management refund action where
          eligible.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <AdminFormField label="Search orders" htmlFor="admin-orders-search">
            <AdminSearchInput
              id="admin-orders-search"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Order ID, product title, or recipient..."
              ariaLabel="Search orders by ID, product title, or recipient"
            />
          </AdminFormField>

          <AdminFormField label="Order status" htmlFor="admin-orders-status">
            <select
              id="admin-orders-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as "all" | OrderStatus);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All order statuses</option>
              {ADMIN_ORDER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField
            label="Payment status"
            htmlFor="admin-orders-payment-status"
          >
            <select
              id="admin-orders-payment-status"
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value as "all" | PaymentStatus);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All payment statuses</option>
              {ADMIN_ORDER_PAYMENT_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Sort by" htmlFor="admin-orders-sort">
            <select
              id="admin-orders-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as AdminOrderSortOption);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amount_desc">Amount: high to low</option>
              <option value="amount_asc">Amount: low to high</option>
            </select>
          </AdminFormField>
        </div>
      </div>

      {ordersQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading orders" />
      ) : ordersQuery.isError ? (
        <AdminErrorState
          title="Unable to load orders"
          message={
            ordersQuery.error instanceof Error
              ? ordersQuery.error.message
              : "Something went wrong while fetching orders."
          }
          onRetry={() => void ordersQuery.refetch()}
          isRetrying={ordersQuery.isFetching}
        />
      ) : orders.length === 0 ? (
        <AdminEmptyState
          icon={Package}
          title="No orders found"
          description="No orders match the selected status and payment filters. Try a different combination or clear the filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {orders.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? 0}
              </span>{" "}
              orders
            </span>
            {ordersQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Order</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Placed</th>
                  <th className="px-5 py-3 text-right">Actions</th>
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
                          <p className="max-w-[220px] truncate text-sm font-semibold text-foreground">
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
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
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
                      {order.paymentMethod ? (
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {formatPaymentMethod(order.paymentMethod)}
                        </p>
                      ) : null}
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

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? 0}
            itemLabel="orders"
            onPageChange={setPage}
            disabled={ordersQuery.isFetching}
          />
        </div>
      )}

      <OrderDetailsDialog
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
}
