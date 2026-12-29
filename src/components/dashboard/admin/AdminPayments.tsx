"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  AlertTriangle,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { fetchAdminPayments, refundAdminPayment } from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import {
  ADMIN_PAYMENT_METHOD_OPTIONS,
  ADMIN_PAYMENT_RECORD_STATUS_OPTIONS,
  formatAdminDate,
  formatMoney,
  formatPaymentMethod,
  formatPaymentRecordStatus,
  getPaymentRecordTone,
  shortId,
  type AdminPayment,
  type AdminPaymentMethod,
  type AdminPaymentRecordStatus,
  type AdminPaymentsParams,
} from "@/types/admin";
import { AdminBadge } from "./AdminBadge";
import { AdminFormField, adminSelectClass } from "./AdminFormField";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminReasonDialog } from "./AdminReasonDialog";
import { AdminSearchInput } from "./AdminSearchInput";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { OrderDetailsDialog } from "./OrderDetailsDialog";
import { PaymentDetailsDialog } from "./PaymentDetailsDialog";

const PAGE_SIZE = 10;

export function AdminPayments() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState<"all" | AdminPaymentRecordStatus>(() => {
    const param = searchParams.get("status");
    return ADMIN_PAYMENT_RECORD_STATUS_OPTIONS.some(
      (option) => option.value === param
    )
      ? (param as AdminPaymentRecordStatus)
      : "all";
  });
  const [method, setMethod] = useState<"all" | AdminPaymentMethod>("all");
  const [reviewFilter, setReviewFilter] = useState<"all" | "manual">("all");
  const [page, setPage] = useState(1);
  const [selectedPayment, setSelectedPayment] = useState<AdminPayment | null>(
    null
  );
  const [refundTarget, setRefundTarget] = useState<AdminPayment | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const params: AdminPaymentsParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    status: status === "all" ? undefined : status,
    method: method === "all" ? undefined : method,
    requiresManualReview: reviewFilter === "manual" ? true : undefined,
  };

  const paymentsQuery = useQuery({
    queryKey: adminKeys.payments.list(params),
    queryFn: () => fetchAdminPayments(params),
    placeholderData: keepPreviousData,
  });

  const refundMutation = useMutation({
    mutationFn: ({
      paymentId,
      reason,
    }: {
      paymentId: string;
      reason?: string;
    }) => refundAdminPayment(paymentId, reason),
  });

  const payments = paymentsQuery.data?.payments ?? [];
  const meta = paymentsQuery.data?.meta;

  const handleRefund = async (reason: string | undefined) => {
    if (!refundTarget) return;
    await refundMutation.mutateAsync({
      paymentId: refundTarget.id,
      reason,
    });
    await invalidateAdminQueries(queryClient);
    toast.success(
      "Payment and order marked as refunded in AbarBazar records. No gateway refund was initiated."
    );
    setRefundTarget(null);
  };

  const requestRefund = (payment: AdminPayment) => {
    setSelectedPayment(null);
    setRefundTarget(payment);
  };

  const handleViewOrder = (orderId: string) => {
    setSelectedPayment(null);
    setSelectedOrderId(orderId);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Payment Management"
        description="Inspect SSLCommerz and Stripe payment records, review gateway references, and mark eligible paid records as refunded in AbarBazar. Refund actions do not move funds at the payment gateway."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void paymentsQuery.refetch()}
            disabled={paymentsQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                paymentsQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-tertiary/30 bg-tertiary-container/40 px-4 py-3 text-xs leading-5 text-tertiary">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <span className="font-semibold">Records-only refunds:</span> marking a
          payment as refunded updates the payment and related order in
          AbarBazar&apos;s database only. It does not initiate an SSLCommerz or
          Stripe refund transfer. Complete any actual gateway refund separately
          with the provider.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <AdminFormField label="Search payments" htmlFor="admin-payments-search">
            <AdminSearchInput
              id="admin-payments-search"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Transaction ID, gateway ref, or order ID..."
              ariaLabel="Search payments by transaction ID, gateway reference, or order ID"
            />
          </AdminFormField>

          <AdminFormField label="Payment status" htmlFor="admin-payments-status">
            <select
              id="admin-payments-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as "all" | AdminPaymentRecordStatus);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All payment statuses</option>
              {ADMIN_PAYMENT_RECORD_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Payment method" htmlFor="admin-payments-method">
            <select
              id="admin-payments-method"
              value={method}
              onChange={(event) => {
                setMethod(event.target.value as "all" | AdminPaymentMethod);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All payment methods</option>
              {ADMIN_PAYMENT_METHOD_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Review flag" htmlFor="admin-payments-review">
            <select
              id="admin-payments-review"
              value={reviewFilter}
              onChange={(event) => {
                setReviewFilter(event.target.value as "all" | "manual");
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All records</option>
              <option value="manual">Needs manual review</option>
            </select>
          </AdminFormField>
        </div>
      </div>

      {paymentsQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading payments" />
      ) : paymentsQuery.isError ? (
        <AdminErrorState
          title="Unable to load payments"
          message={
            paymentsQuery.error instanceof Error
              ? paymentsQuery.error.message
              : "Something went wrong while fetching payments."
          }
          onRetry={() => void paymentsQuery.refetch()}
          isRetrying={paymentsQuery.isFetching}
        />
      ) : payments.length === 0 ? (
        <AdminEmptyState
          icon={CreditCard}
          title="No payments found"
          description="No payment records match the selected status and method filters. Try a different combination or clear the filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {payments.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? 0}
              </span>{" "}
              payment records
            </span>
            {paymentsQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Transaction</th>
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {payments.map((payment) => {
                  const canRefund = payment.status === "paid";
                  return (
                    <tr
                      key={payment.id}
                      className="align-middle transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="max-w-[220px] truncate font-mono text-xs font-semibold text-foreground">
                          {payment.transactionId}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          Payment #{shortId(payment.id)}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-xs font-semibold text-foreground">
                          #{shortId(payment.orderId)}
                        </p>
                        <p className="mt-0.5 max-w-[140px] truncate font-mono text-[11px] text-muted-foreground">
                          Buyer #{shortId(payment.buyerId)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-foreground">
                        {formatMoney(payment.amount, payment.currency)}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {formatPaymentMethod(payment.method)}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <AdminBadge tone={getPaymentRecordTone(payment.status)}>
                            {formatPaymentRecordStatus(payment.status)}
                          </AdminBadge>
                          {payment.requiresManualReview ? (
                            <span
                              title={
                                payment.manualReviewReason ??
                                "Flagged for manual review"
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800"
                            >
                              Manual Review
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {formatAdminDate(payment.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedPayment(payment)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          {canRefund ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => requestRefund(payment)}
                              className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Refund
                            </Button>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? 0}
            itemLabel="payments"
            onPageChange={setPage}
            disabled={paymentsQuery.isFetching}
          />
        </div>
      )}

      <PaymentDetailsDialog
        payment={selectedPayment}
        onClose={() => setSelectedPayment(null)}
        onViewOrder={handleViewOrder}
        onRefund={requestRefund}
      />

      {refundTarget ? (
        <AdminReasonDialog
          open
          onClose={() => setRefundTarget(null)}
          title="Mark payment as refunded?"
          description={`Payment ${refundTarget.transactionId} (${formatMoney(
            refundTarget.amount,
            refundTarget.currency
          )}) and its related order will be marked as refunded in AbarBazar records.`}
          reasonLabel="Refund reason (optional)"
          placeholder="Record why this refund is being marked..."
          confirmLabel="Mark as Refunded"
          tone="destructive"
          onConfirm={handleRefund}
          notice={
            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive/5 px-4 py-3 text-xs leading-5 text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                <span className="font-semibold">No gateway refund is sent.</span>{" "}
                This action only updates AbarBazar&apos;s payment and order
                records. Refund the customer separately through SSLCommerz or
                Stripe to return the funds.
              </p>
            </div>
          }
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Method</span>
              <span className="font-medium text-foreground">
                {formatPaymentMethod(refundTarget.method)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="max-w-[240px] truncate font-mono text-[11px] text-foreground">
                {refundTarget.transactionId}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between gap-3">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-mono font-semibold text-foreground">
                {formatMoney(refundTarget.amount, refundTarget.currency)}
              </span>
            </div>
          </div>
        </AdminReasonDialog>
      ) : null}

      <OrderDetailsDialog
        orderId={selectedOrderId}
        onClose={() => setSelectedOrderId(null)}
      />
    </div>
  );
}
