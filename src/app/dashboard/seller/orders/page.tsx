"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShoppingBag,
  Truck,
  User as UserIcon,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { fetchSellerOrders, shipSellerOrder } from "@/lib/seller-api";
import { formatBDT } from "@/lib/format";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
  type OrderStatus,
} from "@/types/buyer";
import type { SellerOrder } from "@/types/seller";

const STATUS_TABS: { label: string; value: OrderStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Confirmed", value: "confirmed" },
  { label: "Shipped", value: "shipped" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

function getPaymentBadgeClasses(status: SellerOrder["paymentStatus"]): string {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "unpaid":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "failed":
      return "bg-red-50 text-red-700 border-red-200";
    case "refunded":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200";
  }
}

export default function SellerOrdersPage() {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const ordersQuery = useQuery({
    queryKey: ["seller-orders", statusFilter, page],
    queryFn: () =>
      fetchSellerOrders({
        page,
        limit: 10,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
  });

  const shipMutation = useMutation({
    mutationFn: (orderId: string) => shipSellerOrder(orderId),
    onSuccess: (updated) => {
      setFeedback({
        type: "success",
        message: `Order #${updated.id.slice(-8).toUpperCase()} marked as shipped.`,
      });
      void queryClient.invalidateQueries({ queryKey: ["seller-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["seller-overview"] });
    },
    onError: (err: unknown) => {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not mark order as shipped. Please try again.",
      });
    },
  });

  const orders = ordersQuery.data?.orders ?? [];
  const meta = ordersQuery.data?.meta;

  const handleFilterChange = (next: OrderStatus | "all") => {
    setStatusFilter(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0F172A]">Orders & Sales</h1>
          <p className="mt-1 text-sm text-[#475569]">
            Track incoming customer orders, verify payment status, and dispatch
            confirmed items.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => void ordersQuery.refetch()}
          disabled={ordersQuery.isFetching}
          className="gap-2 self-start sm:self-auto"
        >
          <RefreshCw
            className={`h-4 w-4 ${ordersQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {feedback ? (
        <div
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-xs font-medium underline"
          >
            Dismiss
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleFilterChange(tab.value)}
              className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#15803D] text-white"
                  : "border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {ordersQuery.isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-36 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : ordersQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
          <h2 className="mt-2 text-base font-semibold text-red-900">
            Unable to load seller orders
          </h2>
          <p className="mt-1 text-sm text-red-700">
            {ordersQuery.error instanceof Error
              ? ordersQuery.error.message
              : "Something went wrong while fetching your orders."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void ordersQuery.refetch()}
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
            No orders found
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            {statusFilter === "all"
              ? "Orders from buyers purchasing your listings will appear here."
              : `You have no orders with "${statusFilter}" status.`}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const canShip =
              order.status === "confirmed" && order.paymentStatus === "paid";
            const isShippingThis =
              shipMutation.isPending && shipMutation.variables === order.id;

            return (
              <div
                key={order.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
              >
                <div className="flex flex-col gap-4 border-b border-[#F1F5F9] pb-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]">
                      {order.listingSnapshot.imageUrl ? (
                        <MarketplaceImage
                          src={order.listingSnapshot.imageUrl}
                          alt={order.listingSnapshot.title}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-[#94A3B8]">
                          <Package className="h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wide text-[#64748B]">
                          Order #{order.id.slice(-8).toUpperCase()}
                        </span>
                        <span className="text-xs text-[#94A3B8]">
                          {new Date(order.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>
                      <h3 className="mt-1 text-base font-semibold text-[#0F172A]">
                        {order.listingSnapshot.title}
                      </h3>
                      <p className="mt-0.5 text-sm font-bold text-[#15803D]">
                        {formatBDT(order.amount)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getOrderStatusBadgeClasses(
                        order.status
                      )}`}
                    >
                      {formatOrderStatusLabel(order.status)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium ${getPaymentBadgeClasses(
                        order.paymentStatus
                      )}`}
                    >
                      Payment: {formatPaymentStatusLabel(order.paymentStatus)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                  <div className="grid gap-2 text-sm text-[#475569] sm:grid-cols-2 md:gap-x-8">
                    <div className="flex items-center gap-2">
                      <UserIcon className="h-4 w-4 shrink-0 text-[#64748B]" />
                      <span>
                        <strong className="font-medium text-[#0F172A]">
                          Buyer:
                        </strong>{" "}
                        {order.buyer?.name ?? order.shippingAddress.fullName}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 shrink-0 text-[#64748B]" />
                      <span>{order.shippingAddress.phone}</span>
                    </div>
                    <div className="flex items-start gap-2 sm:col-span-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#64748B]" />
                      <span>
                        {order.shippingAddress.addressLine},{" "}
                        {order.shippingAddress.city}
                        {order.shippingAddress.postalCode
                          ? ` - ${order.shippingAddress.postalCode}`
                          : ""}
                        {order.shippingAddress.notes
                          ? ` (${order.shippingAddress.notes})`
                          : ""}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {canShip ? (
                      <Button
                        type="button"
                        onClick={() => shipMutation.mutate(order.id)}
                        disabled={isShippingThis}
                        className="gap-2 bg-[#15803D] text-white hover:bg-[#166534]"
                      >
                        <Truck className="h-4 w-4" />
                        {isShippingThis ? "Updating..." : "Mark as Shipped"}
                      </Button>
                    ) : order.status === "pending" ? (
                      <span className="text-xs text-[#64748B]">
                        Awaiting buyer payment confirmation
                      </span>
                    ) : order.shippedAt ? (
                      <span className="text-xs text-[#64748B]">
                        Shipped on{" "}
                        {new Date(order.shippedAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {meta && meta.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-[#E2E8F0] pt-4">
          <p className="text-sm text-[#475569]">
            Page {meta.page} of {meta.totalPages} ({meta.total} orders)
          </p>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
