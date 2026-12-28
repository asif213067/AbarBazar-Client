"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Info, RotateCcw, X } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import {
  formatOrderStatusLabel,
  getOrderStatusBadgeClasses,
  type BuyerOrder,
} from "@/types/buyer";
import {
  formatPaymentMethodLabel,
  formatPaymentRecordStatusLabel,
  getPaymentRecordStatusBadgeClasses,
  type PaymentRecord,
} from "@/types/payment";
import {
  formatRefundReasonLabel,
  formatRefundStatusLabel,
  getRefundStatusBadgeClasses,
  type RefundRequestItem,
} from "@/types/refund";

interface PaymentDetailsDialogProps {
  open: boolean;
  payment: PaymentRecord;
  order?: BuyerOrder | null;
  refund?: RefundRequestItem | null;
  onClose: () => void;
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function PaymentDetailsDialog({
  open,
  payment,
  order,
  refund,
  onClose,
}: PaymentDetailsDialogProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const productTitle =
    order?.listingSnapshot?.title ??
    refund?.order?.listingTitle ??
    "Order Item";
  const productImage =
    order?.listingSnapshot?.imageUrl ??
    refund?.order?.listingImageUrl ??
    "/images/homepage-banner.png";
  const showRefundNotice =
    payment.status === "refunded" || Boolean(refund);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="payment-details-title"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="max-h-[90dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-border bg-card p-6 shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <h3
              id="payment-details-title"
              className="font-display text-xl text-foreground"
            >
              Payment Details
            </h3>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              Payment ID: #{payment.id.slice(-8).toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Product Snapshot */}
        <div className="mt-4 flex items-center gap-3.5 rounded-xl border border-border bg-surface-low p-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
            <MarketplaceImage
              src={productImage}
              alt={productTitle}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-2 text-sm font-semibold text-foreground">
              {productTitle}
            </p>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getPaymentRecordStatusBadgeClasses(payment.status)}`}
              >
                {formatPaymentRecordStatusLabel(payment.status)}
              </span>
              {order ? (
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getOrderStatusBadgeClasses(order.status)}`}
                >
                  Order: {formatOrderStatusLabel(order.status)}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <dl className="mt-4 divide-y divide-border/70 rounded-xl border border-border bg-card text-xs">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Order ID</dt>
            <dd className="font-mono font-semibold text-foreground">
              #{payment.orderId.slice(-8).toUpperCase()}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Payment ID</dt>
            <dd className="truncate font-mono font-medium text-foreground">
              {payment.id}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Transaction ID</dt>
            <dd className="truncate font-mono font-semibold text-foreground">
              {payment.transactionId || "Not available"}
            </dd>
          </div>
          {payment.gatewayTransactionId ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-muted-foreground">Gateway Reference</dt>
              <dd className="truncate font-mono text-foreground">
                {payment.gatewayTransactionId}
              </dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="font-mono text-sm font-semibold text-foreground">
              {formatBDT(payment.amount)}{" "}
              <span className="text-[11px] font-medium text-muted-foreground">
                ({payment.currency || "BDT"})
              </span>
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Payment Gateway</dt>
            <dd className="font-semibold text-foreground">
              {formatPaymentMethodLabel(payment.method)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <dt className="text-muted-foreground">Payment Date</dt>
            <dd className="text-foreground">
              {formatDateTime(payment.createdAt)}
            </dd>
          </div>
          {payment.verifiedAt ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-muted-foreground">Verified At</dt>
              <dd className="text-foreground">
                {formatDateTime(payment.verifiedAt)}
              </dd>
            </div>
          ) : null}
          {payment.refundedAt ? (
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <dt className="text-muted-foreground">Refunded At</dt>
              <dd className="text-foreground">
                {formatDateTime(payment.refundedAt)}
              </dd>
            </div>
          ) : null}
        </dl>

        {/* Refund Information */}
        {refund ? (
          <div className="mt-4 space-y-2 rounded-xl border border-border bg-surface-low p-4 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 font-semibold text-foreground">
                <RotateCcw className="h-3.5 w-3.5 text-primary" />
                Refund Request
              </p>
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getRefundStatusBadgeClasses(refund.status)}`}
              >
                {formatRefundStatusLabel(refund.status)}
              </span>
            </div>
            <p className="text-muted-foreground">
              Reason:{" "}
              <span className="font-medium text-foreground">
                {formatRefundReasonLabel(refund.reason)}
              </span>
            </p>
            {refund.explanation ? (
              <p className="text-muted-foreground">
                Explanation:{" "}
                <span className="text-foreground">{refund.explanation}</span>
              </p>
            ) : null}
            {refund.reviewedAt ? (
              <p className="text-muted-foreground">
                Decision date:{" "}
                <span className="text-foreground">
                  {formatDateTime(refund.reviewedAt)}
                </span>
              </p>
            ) : null}
            {refund.adminNote ? (
              <p className="text-muted-foreground">
                Admin note:{" "}
                <span className="font-medium text-foreground">
                  {refund.adminNote}
                </span>
              </p>
            ) : null}
          </div>
        ) : payment.refundReason ? (
          <div className="mt-4 rounded-xl border border-border bg-surface-low p-4 text-xs">
            <p className="font-semibold text-foreground">Refund Note</p>
            <p className="mt-1 text-muted-foreground">{payment.refundReason}</p>
          </div>
        ) : null}

        {showRefundNotice ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-4 text-amber-900">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <p>
              <strong>In-app / demo refund notice:</strong> Refund approvals
              update status inside AbarBazar only. No real money is returned to
              a bank account or card.
            </p>
          </div>
        ) : null}

        {/* Footer */}
        <div className="mt-5 flex flex-wrap items-center justify-end gap-2 border-t border-border/70 pt-4">
          {order?.listingId ? (
            <Link
              href={`/listings/${order.listingId}`}
              onClick={onClose}
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-4 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              View Listing
            </Link>
          ) : null}
          <Button type="button" onClick={onClose} className="h-9 px-4 text-xs">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
