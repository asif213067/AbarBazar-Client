"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CheckCircle2,
  Info,
  RefreshCw,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { invalidateAdminQueries } from "@/lib/admin-queries";
import {
  approveAdminRefundRequest,
  fetchAdminRefundRequests,
  rejectAdminRefundRequest,
} from "@/lib/refunds-api";
import { formatBDT } from "@/lib/format";
import {
  formatAdminDateTime,
  shortId,
} from "@/types/admin";
import { formatPaymentMethodLabel } from "@/types/payment";
import {
  formatRefundReasonLabel,
  formatRefundStatusLabel,
  getRefundStatusTone,
  type RefundRequestItem,
  type RefundRequestStatus,
} from "@/types/refund";
import { AdminBadge } from "./AdminBadge";
import { AdminFilterTabs } from "./AdminFilterTabs";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminReasonDialog } from "./AdminReasonDialog";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";

const PAGE_SIZE = 10;

type DecisionTarget = {
  mode: "approve" | "reject";
  request: RefundRequestItem;
};

export function AdminRefundRequests() {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<"all" | RefundRequestStatus>("all");
  const [page, setPage] = useState(1);
  const [decisionTarget, setDecisionTarget] = useState<DecisionTarget | null>(
    null
  );

  const query = useQuery({
    queryKey: ["admin", "refunds", "list", { page, status }],
    queryFn: () =>
      fetchAdminRefundRequests({
        page,
        limit: PAGE_SIZE,
        status: status === "all" ? undefined : status,
      }),
    placeholderData: keepPreviousData,
  });

  const decisionMutation = useMutation({
    mutationFn: async ({
      target,
      adminNote,
    }: {
      target: DecisionTarget;
      adminNote?: string;
    }) => {
      if (target.mode === "approve") {
        return approveAdminRefundRequest(target.request.id, adminNote);
      }
      return rejectAdminRefundRequest(target.request.id, adminNote);
    },
  });

  const handleConfirmDecision = async (reason: string | undefined) => {
    if (!decisionTarget) return;
    await decisionMutation.mutateAsync({
      target: decisionTarget,
      adminNote: reason,
    });
    await invalidateAdminQueries(queryClient);
    toast.success(
      decisionTarget.mode === "approve"
        ? "Refund request approved (in-app order & payment marked refunded)."
        : "Refund request rejected. Original paid status preserved."
    );
    setDecisionTarget(null);
  };

  const requests = query.data?.refundRequests ?? [];
  const meta = query.data?.meta;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Refund Requests"
        description="Review buyer refund requests for paid orders, record decisions with optional notes, and update internal order/payment statuses."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void query.refetch()}
            disabled={query.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                query.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          <strong>In-app / demo refund system only:</strong> Approving a
          request updates internal order and payment records to{" "}
          <span className="font-semibold">refunded</span> and preserves the
          original transaction history. It does <strong>not</strong> call Stripe
          or SSLCommerz refund APIs or transfer real money.
        </p>
      </div>

      <AdminFilterTabs
        ariaLabel="Filter refund requests by status"
        value={status}
        onChange={(next) => {
          setStatus(next as "all" | RefundRequestStatus);
          setPage(1);
        }}
        tabs={[
          { value: "all", label: "All Requests" },
          { value: "pending", label: "Pending" },
          { value: "approved", label: "Approved" },
          { value: "rejected", label: "Rejected" },
        ]}
      />

      {query.isLoading ? (
        <AdminLoadingState label="Loading refund requests..." />
      ) : query.isError ? (
        <AdminErrorState
          title="Could not load refund requests"
          message={
            query.error instanceof Error
              ? query.error.message
              : "Something went wrong while fetching refund requests."
          }
          onRetry={() => void query.refetch()}
        />
      ) : requests.length === 0 ? (
        <AdminEmptyState
          icon={RotateCcw}
          title="No refund requests found"
          description={
            status === "all"
              ? "Buyer refund requests for eligible paid orders will appear here."
              : `There are no ${status} refund requests right now.`
          }
        />
      ) : (
        <div className="space-y-4">
          {requests.map((req) => {
            const isPending = req.status === "pending";
            return (
              <article
                key={req.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-col gap-3 border-b border-border/70 pb-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-muted-foreground">
                        Order #{shortId(req.orderId)}
                      </span>
                      <AdminBadge tone={getRefundStatusTone(req.status)}>
                        {formatRefundStatusLabel(req.status)}
                      </AdminBadge>
                      <span className="text-xs text-muted-foreground">
                        {formatAdminDateTime(req.createdAt)}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-semibold text-foreground">
                      {req.order?.listingTitle ?? "Order Item"}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Amount:{" "}
                      <span className="font-mono font-semibold text-foreground">
                        {formatBDT(req.amount)}
                      </span>{" "}
                      · Method:{" "}
                      <span className="font-semibold text-foreground">
                        {formatPaymentMethodLabel(req.paymentMethod)}
                      </span>
                      {req.payment?.transactionId ? (
                        <>
                          {" "}
                          · Tx:{" "}
                          <span className="font-mono text-[11px]">
                            {req.payment.transactionId}
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>

                  {isPending ? (
                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        onClick={() =>
                          setDecisionTarget({ mode: "approve", request: req })
                        }
                        className="h-8 gap-1.5 px-3 text-xs font-semibold"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Approve
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setDecisionTarget({ mode: "reject", request: req })
                        }
                        className="h-8 gap-1.5 border-destructive/30 px-3 text-xs font-semibold text-destructive hover:bg-destructive/10"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </Button>
                    </div>
                  ) : null}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
                  <div>
                    <p className="text-muted-foreground">Buyer</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {req.buyer?.name || "Unknown buyer"}
                    </p>
                    {req.buyer?.email ? (
                      <p className="text-muted-foreground">{req.buyer.email}</p>
                    ) : null}
                  </div>
                  <div>
                    <p className="text-muted-foreground">Seller</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {req.seller?.businessName ||
                        req.seller?.name ||
                        "Unknown seller"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Reason</p>
                    <p className="mt-0.5 font-semibold text-foreground">
                      {formatRefundReasonLabel(req.reason)}
                    </p>
                  </div>
                </div>

                {req.explanation ? (
                  <div className="mt-3 rounded-xl border border-border/70 bg-surface-low px-3.5 py-2.5 text-xs text-foreground">
                    <span className="font-semibold">Buyer explanation:</span>{" "}
                    {req.explanation}
                  </div>
                ) : null}

                {req.adminNote ? (
                  <div className="mt-2.5 rounded-xl border border-primary/20 bg-primary-container/20 px-3.5 py-2.5 text-xs text-foreground">
                    <span className="font-semibold">Admin note:</span>{" "}
                    {req.adminNote}
                    {req.reviewedAt ? (
                      <span className="ml-2 text-muted-foreground">
                        ({formatAdminDateTime(req.reviewedAt)})
                      </span>
                    ) : null}
                  </div>
                ) : null}
              </article>
            );
          })}

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? 0}
            itemLabel="refund requests"
            onPageChange={setPage}
            disabled={query.isFetching}
          />
        </div>
      )}

      {decisionTarget ? (
        <AdminReasonDialog
          open
          onClose={() => setDecisionTarget(null)}
          title={
            decisionTarget.mode === "approve"
              ? "Approve refund request?"
              : "Reject refund request?"
          }
          description={
            decisionTarget.mode === "approve"
              ? `This will mark Order #${shortId(decisionTarget.request.orderId)} and its payment as refunded inside AbarBazar (demo/in-app only — no real money transfer). Original transaction data is preserved.`
              : `This will reject the refund request for Order #${shortId(decisionTarget.request.orderId)} and keep its payment status as paid.`
          }
          reasonLabel="Admin decision note (optional)"
          placeholder="Add context for the buyer and internal audit history..."
          confirmLabel={
            decisionTarget.mode === "approve"
              ? "Approve Refund"
              : "Reject Request"
          }
          tone={decisionTarget.mode === "approve" ? "primary" : "destructive"}
          onConfirm={handleConfirmDecision}
        />
      ) : null}
    </div>
  );
}
