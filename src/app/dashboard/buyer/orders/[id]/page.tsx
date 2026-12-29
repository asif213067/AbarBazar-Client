"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Pencil,
  RotateCcw,
  Star,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { OrderProgressTimeline } from "@/components/dashboard/buyer/OrderProgressTimeline";
import { PaymentDetailsDialog } from "@/components/dashboard/buyer/PaymentDetailsDialog";
import { PayOrderDialog } from "@/components/dashboard/buyer/PayOrderDialog";
import { RefundRequestDialog } from "@/components/dashboard/buyer/RefundRequestDialog";
import { ReviewDialog } from "@/components/dashboard/buyer/ReviewDialog";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  cancelMyOrder,
  confirmMyOrderDelivery,
  fetchMyOrderById,
  fetchMyReviews,
} from "@/lib/buyer-api";
import { formatBDT } from "@/lib/format";
import { fetchMyPayments } from "@/lib/payment-api";
import { fetchMyRefundRequests } from "@/lib/refunds-api";
import { canUserPurchase } from "@/types/auth";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  getOrderStatusBadgeClasses,
} from "@/types/buyer";
import {
  formatRefundStatusLabel,
  getRefundStatusBadgeClasses,
} from "@/types/refund";
import { formatPaymentMethodLabel } from "@/types/payment";

export default function BuyerOrderDetailsPage() {
  const params = useParams<{ id: string }>();
  const orderId = params?.id ?? "";
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();

  const [reviewMode, setReviewMode] = useState<"create" | "edit" | null>(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const {
    data: order,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["buyer-order-detail", user?.id, orderId],
    queryFn: () => fetchMyOrderById(orderId),
    enabled: Boolean(user?.id && orderId),
  });

  const { data: myReviewsData } = useQuery({
    queryKey: ["buyer-reviews", user?.id],
    queryFn: () => fetchMyReviews(1, 50),
    enabled: Boolean(user?.id),
  });

  const { data: myRefundsData } = useQuery({
    queryKey: ["buyer-refunds", user?.id],
    queryFn: () => fetchMyRefundRequests(1, 50),
    enabled: Boolean(user?.id),
  });

  const { data: myPaymentsData } = useQuery({
    queryKey: ["buyer-payments", user?.id, "orders-lookup"],
    queryFn: () => fetchMyPayments({ page: 1, limit: 100 }),
    enabled: Boolean(user?.id),
  });

  const existingReview = useMemo(
    () =>
      myReviewsData?.reviews.find((review) => review.orderId === orderId) ??
      null,
    [myReviewsData?.reviews, orderId]
  );

  const latestRefund = useMemo(
    () =>
      myRefundsData?.refundRequests.find((req) => req.orderId === orderId) ??
      null,
    [myRefundsData?.refundRequests, orderId]
  );

  const latestPayment = useMemo(
    () =>
      myPaymentsData?.payments.find((payment) => payment.orderId === orderId) ??
      null,
    [myPaymentsData?.payments, orderId]
  );

  const invalidateOrderQueries = () => {
    void queryClient.invalidateQueries({
      queryKey: ["buyer-order-detail", user?.id, orderId],
    });
    void queryClient.invalidateQueries({ queryKey: ["buyer-orders", user?.id] });
    void queryClient.invalidateQueries({
      queryKey: ["buyer-analytics", user?.id],
    });
  };

  const cancelMutation = useMutation({
    mutationFn: cancelMyOrder,
    onSuccess: () => {
      toast.success("Order cancelled and listing released.");
      invalidateOrderQueries();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not cancel order."
      );
    },
  });

  const deliverMutation = useMutation({
    mutationFn: confirmMyOrderDelivery,
    onSuccess: () => {
      toast.success("Delivery confirmed! You can now leave a review.");
      invalidateOrderQueries();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not confirm delivery."
      );
    },
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-6 w-36 animate-pulse rounded bg-surface-container" />
        <div className="h-40 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card lg:col-span-2" />
          <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
        </div>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="space-y-4">
        <Link
          href="/dashboard/buyer/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to My Orders
        </Link>
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Could not load this order
          </p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            {error instanceof Error
              ? error.message
              : "This order may not exist or you may not have access to view it."}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => void refetch()}
              className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              Try Again
            </button>
            <Link
              href="/dashboard/buyer/orders"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              My Orders
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaymentUnderReview = Boolean(latestPayment?.requiresManualReview);
  const canPayNow =
    canUserPurchase(user) &&
    order.status === "pending" &&
    order.paymentStatus !== "paid" &&
    order.paymentStatus !== "refunded" &&
    !isPaymentUnderReview;
  const canCancel =
    order.status === "pending" && order.paymentStatus !== "paid";
  const canConfirmDelivery = order.status === "shipped";
  const isDelivered = order.status === "delivered";
  const hasActiveRefund =
    latestRefund?.status === "pending" || latestRefund?.status === "approved";
  const canRequestRefund =
    order.paymentStatus === "paid" &&
    order.status !== "refunded" &&
    order.status !== "cancelled" &&
    !hasActiveRefund;
  const isActionPending = cancelMutation.isPending || deliverMutation.isPending;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            href="/dashboard/buyer/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to My Orders
          </Link>
          <h2 className="mt-2 font-display text-2xl text-foreground">
            Order Details
          </h2>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Order ID: {order.id}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusBadgeClasses(order.status)}`}
          >
            {formatOrderStatusLabel(order.status)}
          </span>
          <span className="inline-flex items-center rounded-full bg-surface-low px-3 py-1 text-xs font-medium text-muted-foreground">
            Payment: {formatPaymentStatusLabel(order.paymentStatus)}
          </span>
          {latestRefund ? (
            <span
              title={latestRefund.adminNote ?? undefined}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${getRefundStatusBadgeClasses(latestRefund.status)}`}
            >
              <RotateCcw className="h-3 w-3" />
              Refund {formatRefundStatusLabel(latestRefund.status)}
            </span>
          ) : null}
        </div>
      </div>

      {/* Progress Timeline */}
      <OrderProgressTimeline order={order} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Product Snapshot & Actions */}
        <section className="space-y-5 rounded-2xl border border-border bg-card p-6 lg:col-span-2">
          <h3 className="font-display text-lg text-foreground">
            Product Snapshot
          </h3>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-low">
              <MarketplaceImage
                src={
                  order.listingSnapshot.imageUrl ||
                  "/images/homepage-banner.png"
                }
                alt={order.listingSnapshot.title}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <Link
                href={`/listings/${order.listingId}`}
                className="font-sans text-base font-semibold text-foreground hover:text-primary"
              >
                {order.listingSnapshot.title}
              </Link>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Store className="h-3.5 w-3.5 shrink-0" />
                <span>
                  {order.seller?.businessName ||
                    order.seller?.name ||
                    "AbarBazar Seller"}
                </span>
              </div>
              <p className="mt-2 font-mono text-base font-semibold text-foreground">
                {formatBDT(order.amount)}
              </p>
            </div>
          </div>

          {isPaymentUnderReview ? (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-900">
              Your latest payment is currently flagged for manual review. Please
              do not retry payment until an administrator reviews it.
            </div>
          ) : null}

          <div className="flex flex-wrap items-center gap-2 border-t border-border/70 pt-4">
            {canPayNow ? (
              <button
                type="button"
                onClick={() => setShowPayModal(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <CreditCard className="h-3.5 w-3.5" />
                Pay Now
              </button>
            ) : null}

            {canConfirmDelivery ? (
              <button
                type="button"
                disabled={isActionPending}
                onClick={() => deliverMutation.mutate(order.id)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
              >
                {isActionPending ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                )}
                Confirm Delivery
              </button>
            ) : null}

            {isDelivered && !existingReview ? (
              <button
                type="button"
                onClick={() => setReviewMode("create")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Star className="h-3.5 w-3.5" />
                Add Review
              </button>
            ) : null}

            {isDelivered && existingReview ? (
              <button
                type="button"
                onClick={() => setReviewMode("edit")}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Review
              </button>
            ) : null}

            {canRequestRefund ? (
              <button
                type="button"
                onClick={() => setShowRefundModal(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Request Refund
              </button>
            ) : null}

            {canCancel ? (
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
            ) : null}

            {latestPayment ? (
              <button
                type="button"
                onClick={() => setShowPaymentModal(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <CreditCard className="h-3.5 w-3.5" />
                View Payment
              </button>
            ) : null}

            <Link
              href={`/listings/${order.listingId}`}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              View Listing
            </Link>
          </div>
        </section>

        {/* Shipping & Payment Summary */}
        <aside className="space-y-5">
          <div className="rounded-2xl border border-border bg-card p-6">
            <h3 className="font-display text-lg text-foreground">
              Order Summary
            </h3>
            <dl className="mt-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Order Placed</dt>
                <dd className="font-medium text-foreground">
                  {new Date(order.createdAt).toLocaleDateString("en-BD", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Payment Status</dt>
                <dd className="font-medium text-foreground">
                  {formatPaymentStatusLabel(order.paymentStatus)}
                </dd>
              </div>
              {latestPayment ? (
                <div className="flex justify-between gap-2">
                  <dt className="text-muted-foreground">Gateway</dt>
                  <dd className="font-medium text-foreground">
                    {formatPaymentMethodLabel(latestPayment.method)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between gap-2 border-t border-border/70 pt-2.5 text-sm font-semibold">
                <dt className="text-foreground">Total Amount</dt>
                <dd className="font-mono text-foreground">
                  {formatBDT(order.amount)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-2xl border border-border bg-card p-6">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <h3 className="font-display text-lg text-foreground">
                Shipping Details
              </h3>
            </div>
            <div className="mt-3 space-y-1 text-xs leading-5 text-muted-foreground">
              <p className="font-semibold text-foreground">
                {order.shippingAddress.fullName}
              </p>
              <p>{order.shippingAddress.phone}</p>
              <p>{order.shippingAddress.addressLine}</p>
              <p>
                {order.shippingAddress.city}
                {order.shippingAddress.postalCode
                  ? `, ${order.shippingAddress.postalCode}`
                  : ""}
              </p>
              {order.shippingAddress.notes ? (
                <p className="pt-1 italic">
                  Note: {order.shippingAddress.notes}
                </p>
              ) : null}
            </div>
          </div>
        </aside>
      </div>

      {existingReview ? (
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg text-foreground">
              Your Review
            </h3>
            <button
              type="button"
              onClick={() => setReviewMode("edit")}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Review
            </button>
          </div>
          <div className="mt-3 flex items-center gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-4 w-4 ${
                  i < existingReview.rating
                    ? "fill-amber-400 text-amber-400"
                    : "text-border"
                }`}
              />
            ))}
          </div>
          <p className="mt-2 text-sm leading-6 text-foreground">
            {existingReview.comment}
          </p>
        </section>
      ) : null}

      {reviewMode === "create" ? (
        <ReviewDialog
          key={`create-${order.id}`}
          open
          onClose={() => setReviewMode(null)}
          mode="create"
          orderId={order.id}
          listingTitle={order.listingSnapshot.title}
          sellerName={
            order.seller?.businessName || order.seller?.name || undefined
          }
        />
      ) : null}

      {reviewMode === "edit" && existingReview ? (
        <ReviewDialog
          key={`edit-${existingReview.id}`}
          open
          onClose={() => setReviewMode(null)}
          mode="edit"
          orderId={order.id}
          initialReview={existingReview}
          listingTitle={order.listingSnapshot.title}
          sellerName={
            order.seller?.businessName || order.seller?.name || undefined
          }
        />
      ) : null}

      {showRefundModal ? (
        <RefundRequestDialog
          key={`refund-${order.id}`}
          open
          order={order}
          onClose={() => setShowRefundModal(false)}
        />
      ) : null}

      {showPayModal ? (
        <PayOrderDialog
          key={`pay-${order.id}`}
          open
          order={order}
          existingPayment={latestPayment}
          onClose={() => setShowPayModal(false)}
        />
      ) : null}

      {showPaymentModal && latestPayment ? (
        <PaymentDetailsDialog
          key={`payment-${latestPayment.id}`}
          open
          payment={latestPayment}
          order={order}
          refund={latestRefund}
          onClose={() => setShowPaymentModal(false)}
        />
      ) : null}
    </div>
  );
}
