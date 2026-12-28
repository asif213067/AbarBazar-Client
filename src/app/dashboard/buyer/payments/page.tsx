"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  CreditCard,
  Eye,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { PaymentDetailsDialog } from "@/components/dashboard/buyer/PaymentDetailsDialog";
import { EmptyState } from "@/components/shared/EmptyState";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchMyOrders } from "@/lib/buyer-api";
import { formatBDT } from "@/lib/format";
import { fetchMyPayments } from "@/lib/payment-api";
import { fetchMyRefundRequests } from "@/lib/refunds-api";
import type { BuyerOrder } from "@/types/buyer";
import {
  formatPaymentMethodLabel,
  formatPaymentRecordStatusLabel,
  getPaymentRecordStatusBadgeClasses,
  type PaymentRecord,
  type PaymentRecordStatus,
} from "@/types/payment";
import {
  formatRefundStatusLabel,
  getRefundStatusBadgeClasses,
  type RefundRequestItem,
} from "@/types/refund";

const STATUS_TABS: ReadonlyArray<{
  value: PaymentRecordStatus | "all";
  label: string;
}> = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const PAGE_SIZE = 10;

export default function BuyerPaymentHistoryPage() {
  const { user } = useCurrentUser();
  const [statusFilter, setStatusFilter] = useState<
    PaymentRecordStatus | "all"
  >("all");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<PaymentRecord | null>(
    null
  );

  const paymentsQuery = useQuery({
    queryKey: ["buyer-payments", user?.id, statusFilter, page],
    queryFn: () =>
      fetchMyPayments({
        page,
        limit: PAGE_SIZE,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
    enabled: Boolean(user?.id),
  });

  const ordersQuery = useQuery({
    queryKey: ["buyer-orders", user?.id, "payments-lookup"],
    queryFn: () => fetchMyOrders({ page: 1, limit: 100 }),
    enabled: Boolean(user?.id),
  });

  const refundsQuery = useQuery({
    queryKey: ["buyer-refunds", user?.id],
    queryFn: () => fetchMyRefundRequests(1, 50),
    enabled: Boolean(user?.id),
  });

  const ordersById = useMemo(() => {
    const map = new Map<string, BuyerOrder>();
    for (const order of ordersQuery.data?.orders ?? []) {
      map.set(order.id, order);
    }
    return map;
  }, [ordersQuery.data?.orders]);

  const refundsByOrderId = useMemo(() => {
    const map = new Map<string, RefundRequestItem>();
    for (const req of refundsQuery.data?.refundRequests ?? []) {
      if (!map.has(req.orderId)) {
        map.set(req.orderId, req);
      }
    }
    return map;
  }, [refundsQuery.data?.refundRequests]);

  const payments = paymentsQuery.data?.payments ?? [];
  const meta = paymentsQuery.data?.meta;

  const handleFilterChange = (next: PaymentRecordStatus | "all") => {
    setStatusFilter(next);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            Payment History
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            View all your Stripe and SSLCommerz transactions, statuses, and
            refund details.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={paymentsQuery.isFetching}
          onClick={() => void paymentsQuery.refetch()}
          className="h-9 gap-1.5 self-start px-3 text-xs sm:self-auto"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${
              paymentsQuery.isFetching ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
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

      {/* Records List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {paymentsQuery.isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-20 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        ) : paymentsQuery.isError ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Failed to load payment history
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {paymentsQuery.error instanceof Error
                ? paymentsQuery.error.message
                : "Please try again in a moment."}
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => void paymentsQuery.refetch()}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : payments.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={CreditCard}
              title="No payment records found"
              description={
                statusFilter === "all"
                  ? "Your Stripe and SSLCommerz payment records will appear here once you check out."
                  : `You have no ${statusFilter} payments right now.`
              }
              action={
                <Link
                  href="/listings"
                  className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
                >
                  Browse Listings
                </Link>
              }
            />
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {payments.map((payment) => {
              const order = ordersById.get(payment.orderId);
              const refund = refundsByOrderId.get(payment.orderId);
              const title =
                order?.listingSnapshot?.title ??
                refund?.order?.listingTitle ??
                "Order Payment";
              const imageUrl =
                order?.listingSnapshot?.imageUrl ??
                refund?.order?.listingImageUrl ??
                "/images/homepage-banner.png";

              return (
                <div
                  key={payment.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-low">
                      <MarketplaceImage
                        src={imageUrl}
                        alt={title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 text-sm font-semibold text-foreground">
                        {title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Order{" "}
                        <span className="font-mono font-medium text-foreground">
                          #{payment.orderId.slice(-8).toUpperCase()}
                        </span>{" "}
                        · Payment{" "}
                        <span className="font-mono">
                          #{payment.id.slice(-8).toUpperCase()}
                        </span>{" "}
                        · {formatPaymentMethodLabel(payment.method)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        Tx:{" "}
                        <span className="font-mono">
                          {payment.transactionId || "Not available"}
                        </span>{" "}
                        ·{" "}
                        {new Date(payment.createdAt).toLocaleString("en-BD", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPaymentRecordStatusBadgeClasses(payment.status)}`}
                        >
                          {formatPaymentRecordStatusLabel(payment.status)}
                        </span>
                        {refund ? (
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getRefundStatusBadgeClasses(refund.status)}`}
                          >
                            <RotateCcw className="h-3 w-3" />
                            Refund {formatRefundStatusLabel(refund.status)}
                          </span>
                        ) : null}
                        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          {formatBDT(payment.amount)}{" "}
                          <span className="text-[10px] font-medium text-muted-foreground">
                            {payment.currency || "BDT"}
                          </span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedPayment(payment)}
                      className="h-9 gap-1.5 px-3.5 text-xs font-semibold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Details
                    </Button>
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
            Page {meta.page} of {meta.totalPages} ({meta.total} payments)
          </p>
          <div className="flex items-center gap-2">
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

      {selectedPayment ? (
        <PaymentDetailsDialog
          open
          payment={selectedPayment}
          order={ordersById.get(selectedPayment.orderId) ?? null}
          refund={refundsByOrderId.get(selectedPayment.orderId) ?? null}
          onClose={() => setSelectedPayment(null)}
        />
      ) : null}
    </div>
  );
}
