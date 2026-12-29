"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Loader2,
  Package,
  Pencil,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PaymentDetailsDialog } from "@/components/dashboard/buyer/PaymentDetailsDialog";
import { PayOrderDialog } from "@/components/dashboard/buyer/PayOrderDialog";
import { RefundRequestDialog } from "@/components/dashboard/buyer/RefundRequestDialog";
import { ReviewDialog } from "@/components/dashboard/buyer/ReviewDialog";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  cancelMyOrder,
  confirmMyOrderDelivery,
  fetchMyOrders,
  fetchMyReviews,
} from "@/lib/buyer-api";
import { fetchMyPayments } from "@/lib/payment-api";
import { fetchMyRefundRequests } from "@/lib/refunds-api";
import { formatBDT } from "@/lib/format";
import { canUserPurchase } from "@/types/auth";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
  type BuyerOrder,
  type OrderStatus,
} from "@/types/buyer";
import type { ReviewItem } from "@/types/marketplace";
import type { PaymentRecord } from "@/types/payment";
import {
  formatRefundStatusLabel,
  getRefundStatusBadgeClasses,
  type RefundRequestItem,
} from "@/types/refund";

const STATUS_TABS: Array<{ value: OrderStatus | "all"; label: string }> = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

type ReviewModalState =
  | {
      mode: "create";
      order: BuyerOrder;
    }
  | {
      mode: "edit";
      order: BuyerOrder;
      review: ReviewItem;
    }
  | null;

export default function BuyerOrdersPage() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">("all");
  const [page, setPage] = useState(1);
  const [reviewModal, setReviewModal] = useState<ReviewModalState>(null);
  const [refundOrder, setRefundOrder] = useState<BuyerOrder | null>(null);
  const [payOrder, setPayOrder] = useState<BuyerOrder | null>(null);
  const [paymentModal, setPaymentModal] = useState<{
    payment: PaymentRecord;
    order: BuyerOrder;
  } | null>(null);

  const queryKey = ["buyer-orders", user?.id, statusFilter, page];

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey,
    queryFn: () =>
      fetchMyOrders({
        page,
        limit: 20,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
    enabled: Boolean(user?.id),
  });

  const { data: myReviewsData } = useQuery({
    queryKey: ["buyer-reviews", user?.id],
    queryFn: () => fetchMyReviews(1, 50),
    enabled: Boolean(user?.id),
  });

  const reviewsByOrderId = useMemo(() => {
    const map = new Map<string, ReviewItem>();
    for (const review of myReviewsData?.reviews ?? []) {
      map.set(review.orderId, review);
    }
    return map;
  }, [myReviewsData?.reviews]);

  const { data: myRefundsData } = useQuery({
    queryKey: ["buyer-refunds", user?.id],
    queryFn: () => fetchMyRefundRequests(1, 50),
    enabled: Boolean(user?.id),
  });

  const refundsByOrderId = useMemo(() => {
    const map = new Map<string, RefundRequestItem>();
    for (const req of myRefundsData?.refundRequests ?? []) {
      // List is newest-first; keep the most recent request per order.
      if (!map.has(req.orderId)) {
        map.set(req.orderId, req);
      }
    }
    return map;
  }, [myRefundsData?.refundRequests]);

  const { data: myPaymentsData } = useQuery({
    queryKey: ["buyer-payments", user?.id, "orders-lookup"],
    queryFn: () => fetchMyPayments({ page: 1, limit: 100 }),
    enabled: Boolean(user?.id),
  });

  const paymentsByOrderId = useMemo(() => {
    const map = new Map<string, PaymentRecord>();
    for (const payment of myPaymentsData?.payments ?? []) {
      if (!map.has(payment.orderId)) {
        map.set(payment.orderId, payment);
      }
    }
    return map;
  }, [myPaymentsData?.payments]);

  const invalidateOrders = () => {
    void queryClient.invalidateQueries({ queryKey: ["buyer-orders", user?.id] });
  };

  const cancelMutation = useMutation({
    mutationFn: cancelMyOrder,
    onSuccess: () => {
      toast.success("Order cancelled and listing released.");
      invalidateOrders();
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Could not cancel order.");
    },
  });

  const deliverMutation = useMutation({
    mutationFn: confirmMyOrderDelivery,
    onSuccess: () => {
      toast.success("Delivery confirmed! You can now leave a review.");
      invalidateOrders();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not confirm delivery."
      );
    },
  });

  const orders = data?.orders ?? [];
  const meta = data?.meta;

  const handleFilterChange = (next: OrderStatus | "all") => {
    setStatusFilter(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">My Orders</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Track order progress, confirm deliveries, review sellers, or cancel
          unpaid pending orders.
        </p>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleFilterChange(tab.value)}
              className={`inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Orders List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Failed to load orders
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              Try Again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
              <Package className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              No orders found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {statusFilter === "all"
                ? "When you buy an item, it will appear here."
                : `You have no ${statusFilter} orders right now.`}
            </p>
            <Link
              href="/listings"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Browse Listings
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {orders.map((order) => {
              const canCancel =
                order.status === "pending" && order.paymentStatus !== "paid";
              const canConfirmDelivery = order.status === "shipped";
              const isDelivered = order.status === "delivered";
              const existingReview = reviewsByOrderId.get(order.id);
              const latestRefund = refundsByOrderId.get(order.id);
              const latestPayment = paymentsByOrderId.get(order.id);
              const isPaymentUnderReview = Boolean(
                latestPayment?.requiresManualReview
              );
              const canPayNow =
                canUserPurchase(user) &&
                order.status === "pending" &&
                order.paymentStatus !== "paid" &&
                order.paymentStatus !== "refunded" &&
                !isPaymentUnderReview;
              const hasActiveRefund =
                latestRefund?.status === "pending" ||
                latestRefund?.status === "approved";
              const canRequestRefund =
                order.paymentStatus === "paid" &&
                order.status !== "refunded" &&
                order.status !== "cancelled" &&
                !hasActiveRefund;
              const isActionPending =
                (cancelMutation.isPending &&
                  cancelMutation.variables === order.id) ||
                (deliverMutation.isPending &&
                  deliverMutation.variables === order.id);

              return (
                <div
                  key={order.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-low">
                      <MarketplaceImage
                        src={
                          order.listingSnapshot.imageUrl ||
                          "/images/homepage-banner.png"
                        }
                        alt={order.listingSnapshot.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/listings/${order.listingId}`}
                        className="line-clamp-1 font-sans text-sm font-semibold text-foreground hover:text-primary"
                      >
                        {order.listingSnapshot.title}
                      </Link>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Seller:{" "}
                        {order.seller?.businessName ||
                          order.seller?.name ||
                          "AbarBazar Seller"}{" "}
                        ·{" "}
                        {new Date(order.createdAt).toLocaleDateString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderStatusBadgeClasses(order.status)}`}
                        >
                          {formatOrderStatusLabel(order.status)}
                        </span>
                        <span className="inline-flex items-center rounded-full bg-surface-low px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                          Payment: {formatPaymentStatusLabel(order.paymentStatus)}
                        </span>
                        {existingReview ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                            Reviewed ({existingReview.rating}/5)
                          </span>
                        ) : null}
                        {isPaymentUnderReview ? (
                          <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                            Payment Under Review
                          </span>
                        ) : null}
                        {latestRefund ? (
                          <span
                            title={latestRefund.adminNote ?? undefined}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getRefundStatusBadgeClasses(latestRefund.status)}`}
                          >
                            <RotateCcw className="h-3 w-3" />
                            Refund {formatRefundStatusLabel(latestRefund.status)}
                          </span>
                        ) : null}
                        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          {formatBDT(order.amount)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {canPayNow && (
                      <button
                        type="button"
                        onClick={() => setPayOrder(order)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        Pay Now
                      </button>
                    )}

                    {canConfirmDelivery && (
                      <button
                        type="button"
                        disabled={isActionPending}
                        onClick={() => deliverMutation.mutate(order.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
                      >
                        {isActionPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        Confirm Delivery
                      </button>
                    )}

                    {isDelivered && !existingReview && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewModal({ mode: "create", order })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                      >
                        <Star className="h-3.5 w-3.5" />
                        Add Review
                      </button>
                    )}

                    {isDelivered && existingReview && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewModal({
                            mode: "edit",
                            order,
                            review: existingReview,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit Review
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        disabled={isActionPending}
                        onClick={() => cancelMutation.mutate(order.id)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/5 px-3.5 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-60"
                      >
                        {isActionPending ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <XCircle className="h-3.5 w-3.5" />
                        )}
                        Cancel Order
                      </button>
                    )}

                    {latestPayment && (
                      <button
                        type="button"
                        onClick={() =>
                          setPaymentModal({ payment: latestPayment, order })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        <CreditCard className="h-3.5 w-3.5" />
                        View Payment
                      </button>
                    )}

                    {canRequestRefund && (
                      <button
                        type="button"
                        onClick={() => setRefundOrder(order)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Request Refund
                      </button>
                    )}

                    <Link
                      href={`/dashboard/buyer/orders/${order.id}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      Details
                    </Link>

                    <Link
                      href={`/listings/${order.listingId}`}
                      className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      View Listing
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {meta && meta.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Page {meta.page} of {meta.totalPages} ({meta.total} orders)
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex h-8 items-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}

      {reviewModal ? (
        <ReviewDialog
          key={
            reviewModal.mode === "edit"
              ? `edit-${reviewModal.review.id}`
              : `create-${reviewModal.order.id}`
          }
          open
          onClose={() => setReviewModal(null)}
          mode={reviewModal.mode}
          orderId={reviewModal.order.id}
          initialReview={
            reviewModal.mode === "edit" ? reviewModal.review : undefined
          }
          listingTitle={reviewModal.order.listingSnapshot.title}
          sellerName={
            reviewModal.order.seller?.businessName ||
            reviewModal.order.seller?.name ||
            undefined
          }
        />
      ) : null}
      {refundOrder ? (
        <RefundRequestDialog
          key={`refund-${refundOrder.id}`}
          open
          order={refundOrder}
          onClose={() => setRefundOrder(null)}
        />
      ) : null}

      {payOrder ? (
        <PayOrderDialog
          key={`pay-${payOrder.id}`}
          open
          order={payOrder}
          existingPayment={paymentsByOrderId.get(payOrder.id) ?? null}
          onClose={() => setPayOrder(null)}
        />
      ) : null}

      {paymentModal ? (
        <PaymentDetailsDialog
          key={`payment-${paymentModal.payment.id}`}
          open
          payment={paymentModal.payment}
          order={paymentModal.order}
          refund={refundsByOrderId.get(paymentModal.order.id) ?? null}
          onClose={() => setPaymentModal(null)}
        />
      ) : null}
    </div>
  );
}
