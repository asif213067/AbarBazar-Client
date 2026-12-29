"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Loader2,
  LogIn,
  Package,
  RefreshCw,
  ShoppingBag,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { ApiRequestError } from "@/lib/api";
import { formatBDT } from "@/lib/format";
import {
  fetchMyLatestPaymentForOrder,
  fetchOrderById,
  initiateOrderPayment,
} from "@/lib/payment-api";
import { canUserPurchase } from "@/types/auth";
import { formatOrderStatusLabel } from "@/types/buyer";
import {
  formatPaymentMethodLabel,
  formatPaymentRecordStatusLabel,
  isValidObjectId,
  type PaymentGateway,
} from "@/types/payment";
import {
  PaymentResultCard,
  type PaymentSummaryRow,
} from "./PaymentResultCard";

const MAX_AUTO_POLLS = 6;
const POLL_INTERVAL_MS = 2500;

interface PaymentResultClientProps {
  mode: "success" | "failed";
}

function parseGatewayParam(value: string | null): PaymentGateway | null {
  if (value === "stripe" || value === "sslcommerz") return value;
  return null;
}

export function PaymentResultClient({ mode }: PaymentResultClientProps) {
  const { user } = useCurrentUser();
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId")?.trim() || "";
  const gatewayParam = parseGatewayParam(searchParams.get("gateway"));
  const reasonParam = searchParams.get("reason")?.trim().toLowerCase() || "";
  const validOrderId = isValidObjectId(orderId);

  const [retryGateway, setRetryGateway] = useState<PaymentGateway>(
    gatewayParam ?? "sslcommerz"
  );
  const [retrying, setRetrying] = useState(false);
  const [pollCount, setPollCount] = useState(0);

  const orderQuery = useQuery({
    queryKey: ["payment-result-order", orderId],
    queryFn: () => fetchOrderById(orderId),
    enabled: validOrderId,
    retry: (failureCount, error) => {
      if (
        error instanceof ApiRequestError &&
        (error.status === 401 || error.status === 403 || error.status === 404)
      ) {
        return false;
      }
      return failureCount < 1;
    },
  });

  const paymentQuery = useQuery({
    queryKey: ["payment-result-record", orderId],
    queryFn: () => fetchMyLatestPaymentForOrder(orderId),
    enabled: validOrderId && orderQuery.isSuccess,
    retry: false,
  });

  const order = orderQuery.data;
  const payment = paymentQuery.data;

  const isManualReview = Boolean(payment?.requiresManualReview);
  const isConfirmedPaid =
    order?.paymentStatus === "paid" || payment?.status === "paid";
  const isDefinitelyFailed =
    isManualReview ||
    order?.paymentStatus === "failed" ||
    payment?.status === "failed" ||
    payment?.status === "cancelled" ||
    order?.status === "cancelled";

  // Stripe webhook confirmation can arrive shortly after redirect.
  const shouldPollForConfirmation =
    mode === "success" &&
    validOrderId &&
    orderQuery.isSuccess &&
    !isConfirmedPaid &&
    !isDefinitelyFailed &&
    pollCount < MAX_AUTO_POLLS;

  useEffect(() => {
    if (!shouldPollForConfirmation) return;

    const timer = window.setTimeout(() => {
      setPollCount((prev) => prev + 1);
      void Promise.all([orderQuery.refetch(), paymentQuery.refetch()]);
    }, POLL_INTERVAL_MS);

    return () => window.clearTimeout(timer);
  }, [shouldPollForConfirmation, orderQuery, paymentQuery]);

  const handleRetryPayment = async () => {
    if (!validOrderId || retrying) return;
    setRetrying(true);
    try {
      const checkoutUrl = await initiateOrderPayment(orderId, retryGateway);
      window.location.assign(checkoutUrl);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not restart payment. Please try again from My Orders."
      );
      setRetrying(false);
    }
  };

  const rows: PaymentSummaryRow[] = [];
  if (order) {
    rows.push({
      label: "Order ID",
      value: `#${order.id.slice(-8).toUpperCase()}`,
      mono: true,
    });
    if (order.listingSnapshot?.title) {
      rows.push({
        label: "Item",
        value: order.listingSnapshot.title,
      });
    }
    rows.push({
      label: "Payment Method",
      value: formatPaymentMethodLabel(payment?.method ?? gatewayParam),
    });
    rows.push({
      label: "Amount",
      value: formatBDT(payment?.amount ?? order.amount),
      mono: true,
    });
    rows.push({
      label: "Payment Status",
      value: formatPaymentRecordStatusLabel(
        payment?.status ?? order.paymentStatus
      ),
    });
    rows.push({
      label: "Order Status",
      value: formatOrderStatusLabel(order.status),
    });
  } else if (validOrderId) {
    rows.push({
      label: "Order ID",
      value: `#${orderId.slice(-8).toUpperCase()}`,
      mono: true,
    });
    if (gatewayParam) {
      rows.push({
        label: "Payment Method",
        value: formatPaymentMethodLabel(gatewayParam),
      });
    }
  }

  const baseActions = (
    <>
      <Link
        href="/dashboard/buyer/orders"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        <Package className="h-4 w-4" />
        View My Orders
      </Link>
      <Link
        href="/listings"
        className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
      >
        <ShoppingBag className="h-4 w-4" />
        Continue Shopping
      </Link>
    </>
  );

  // Invalid / missing order ID
  if (!validOrderId) {
    return (
      <PaymentResultCard
        tone={reasonParam === "cancelled" ? "cancelled" : "failed"}
        title={
          reasonParam === "cancelled"
            ? "Payment Cancelled"
            : "Payment Could Not Be Verified"
        }
        description="We could not find a valid order reference for this payment. Please check your order history to verify the latest status."
        actions={baseActions}
      />
    );
  }

  // Loading state
  if (orderQuery.isLoading) {
    return (
      <PaymentResultCard
        tone="loading"
        title="Verifying Payment Status"
        description="Checking your order and payment records with AbarBazar..."
      />
    );
  }

  // Auth / error state
  if (orderQuery.isError) {
    const status =
      orderQuery.error instanceof ApiRequestError
        ? orderQuery.error.status
        : 0;

    if (status === 401) {
      return (
        <PaymentResultCard
          tone="pending"
          title="Sign In to Verify Payment"
          description="For your security, please sign in to view your verified order and payment status."
          rows={rows}
          actions={
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <LogIn className="h-4 w-4" />
                Log In
              </Link>
              <Link
                href="/listings"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
              >
                <ShoppingBag className="h-4 w-4" />
                Continue Shopping
              </Link>
            </>
          }
        />
      );
    }

    return (
      <PaymentResultCard
        tone="failed"
        title="Unable to Verify Order"
        description={
          orderQuery.error instanceof Error
            ? orderQuery.error.message
            : "We could not load this order from the server. Check your order history for the latest status."
        }
        rows={rows}
        actions={baseActions}
      />
    );
  }

  // Authoritative backend check: only report success when DB confirms paid!
  if (isConfirmedPaid) {
    return (
      <PaymentResultCard
        tone="success"
        title="Payment Successful"
        description="Thank you! Your payment has been verified and your order is confirmed."
        rows={rows}
        actions={baseActions}
      />
    );
  }

  // Pending / awaiting webhook confirmation (e.g. Stripe redirect arrived first)
  if (mode === "success" && !isDefinitelyFailed) {
    return (
      <PaymentResultCard
        tone="pending"
        title="Payment Confirmation Pending"
        description="We have not yet received final payment confirmation from the gateway. This usually takes a few seconds for card payments."
        rows={rows}
        notice={
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
            Your order will only be marked as paid after backend verification
            completes. You can refresh this page or check My Orders anytime.
          </div>
        }
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void Promise.all([orderQuery.refetch(), paymentQuery.refetch()]);
              }}
              disabled={orderQuery.isFetching || paymentQuery.isFetching}
              className="h-10 gap-2 px-5 text-sm font-semibold"
            >
              <RefreshCw
                className={`h-4 w-4 ${
                  orderQuery.isFetching || paymentQuery.isFetching
                    ? "animate-spin"
                    : ""
                }`}
              />
              Refresh Status
            </Button>
            {baseActions}
          </>
        }
      />
    );
  }

  // Manual-review state (must NOT expose automatic Retry Payment)
  if (isManualReview) {
    return (
      <PaymentResultCard
        tone="pending"
        title="Payment Under Manual Review"
        description="Your payment attempt needs manual review by our support team before any further payment can be initiated for this order."
        rows={rows}
        notice={
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
            Please do not submit another payment for this order while it is
            being reviewed. You can check the latest status in My Orders.
          </div>
        }
        actions={baseActions}
      />
    );
  }

  // Failed / Cancelled state with Retry Payment
  const isCancelled =
    reasonParam === "cancelled" || payment?.status === "cancelled";
  const canRetry =
    canUserPurchase(user) &&
    Boolean(order) &&
    order?.status === "pending" &&
    order?.paymentStatus !== "paid" &&
    order?.paymentStatus !== "refunded";

  return (
    <PaymentResultCard
      tone={isCancelled ? "cancelled" : "failed"}
      title={isCancelled ? "Payment Cancelled" : "Payment Unsuccessful"}
      description={
        isCancelled
          ? "Your payment was cancelled before completion. No confirmed charge was recorded for this order."
          : "Your payment could not be completed. Please try again with another attempt or payment method."
      }
      rows={rows}
      notice={
        canRetry ? (
          <div className="space-y-3 rounded-xl border border-border bg-surface-low p-4">
            <p className="text-xs font-semibold text-foreground">
              Choose a payment method to retry:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  { id: "sslcommerz", label: "SSLCommerz" },
                  { id: "stripe", label: "Stripe (Card)" },
                ] as const
              ).map((option) => {
                const active = retryGateway === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={retrying}
                    onClick={() => setRetryGateway(option.id)}
                    className={`flex h-10 items-center justify-center gap-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                      active
                        ? "border-primary bg-primary-container/40 text-on-primary-container"
                        : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
                    }`}
                  >
                    <CreditCard className="h-3.5 w-3.5" />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        ) : null
      }
      actions={
        <>
          {canRetry ? (
            <Button
              type="button"
              disabled={retrying}
              onClick={() => void handleRetryPayment()}
              className="h-10 gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {retrying ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CreditCard className="h-4 w-4" />
              )}
              {retrying ? "Redirecting..." : "Retry Payment"}
            </Button>
          ) : null}
          {baseActions}
        </>
      }
    />
  );
}
