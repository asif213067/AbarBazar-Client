"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ExternalLink, RotateCcw } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { fetchAdminOrder } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import {
  formatAdminDateTime,
  formatAdminOrderStatus,
  formatAdminPaymentStatus,
  formatMoney,
  formatPaymentMethod,
  formatPaymentRecordStatus,
  getAdminOrderPaymentTone,
  getAdminOrderStatusTone,
  getPaymentRecordTone,
  type AdminPayment,
} from "@/types/admin";
import { AdminBadge } from "./AdminBadge";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";
import { AdminErrorState } from "./AdminStates";

const FALLBACK_IMAGE = "/images/homepage-banner.png";

export function PaymentDetailsDialog({
  payment,
  onClose,
  onViewOrder,
  onRefund,
}: {
  payment: AdminPayment | null;
  onClose: () => void;
  onViewOrder: (orderId: string) => void;
  onRefund: (payment: AdminPayment) => void;
}) {
  if (!payment) return null;
  return (
    <PaymentDetailsContent
      key={payment.id}
      payment={payment}
      onClose={onClose}
      onViewOrder={onViewOrder}
      onRefund={onRefund}
    />
  );
}

function PaymentDetailsContent({
  payment,
  onClose,
  onViewOrder,
  onRefund,
}: {
  payment: AdminPayment;
  onClose: () => void;
  onViewOrder: (orderId: string) => void;
  onRefund: (payment: AdminPayment) => void;
}) {
  const orderQuery = useQuery({
    queryKey: adminKeys.orders.detail(payment.orderId),
    queryFn: () => fetchAdminOrder(payment.orderId),
  });

  const order = orderQuery.data;
  const canRefund = payment.status === "paid";

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Payment details"
      description="Gateway references, settlement state, and the related AbarBazar order."
      className="sm:max-w-3xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 px-4 text-sm"
          >
            Close
          </Button>
          {canRefund ? (
            <Button
              type="button"
              variant="destructive"
              onClick={() => onRefund(payment)}
              className="h-10 gap-1.5 px-4 text-sm font-semibold"
            >
              <RotateCcw className="h-4 w-4" />
              Refund Payment
            </Button>
          ) : null}
        </>
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-low p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Payment amount
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-primary">
              {formatMoney(payment.amount, payment.currency)}
            </p>
            <p className="mt-1 break-all font-mono text-[11px] text-muted-foreground">
              {payment.transactionId}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AdminBadge tone={getPaymentRecordTone(payment.status)}>
              {formatPaymentRecordStatus(payment.status)}
            </AdminBadge>
            <AdminBadge tone="neutral">
              {formatPaymentMethod(payment.method)}
            </AdminBadge>
          </div>
        </div>

        {canRefund ? (
          <div className="flex items-start gap-2.5 rounded-xl border border-tertiary/30 bg-tertiary-container/40 px-4 py-3 text-xs leading-5 text-tertiary">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <p>
              Refunding here only marks this payment and its order as refunded
              in AbarBazar records. It does not initiate or complete a refund
              through SSLCommerz or Stripe; any gateway-side refund must be
              handled separately in the provider dashboard.
            </p>
          </div>
        ) : null}

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Payment record
          </h3>
          <AdminDetailGrid>
            <AdminDetailItem label="Payment ID">
              <span className="break-all font-mono text-xs">
                {payment.id}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Order ID">
              <span className="break-all font-mono text-xs">
                {payment.orderId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Buyer ID">
              <span className="break-all font-mono text-xs">
                {payment.buyerId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Transaction ID">
              <span className="break-all font-mono text-xs">
                {payment.transactionId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Gateway session ID">
              {payment.gatewaySessionId ? (
                <span className="break-all font-mono text-xs">
                  {payment.gatewaySessionId}
                </span>
              ) : (
                "—"
              )}
            </AdminDetailItem>
            <AdminDetailItem label="Gateway transaction ID">
              {payment.gatewayTransactionId ? (
                <span className="break-all font-mono text-xs">
                  {payment.gatewayTransactionId}
                </span>
              ) : (
                "—"
              )}
            </AdminDetailItem>
            <AdminDetailItem label="Created">
              {formatAdminDateTime(payment.createdAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Last updated">
              {formatAdminDateTime(payment.updatedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Verified at">
              {formatAdminDateTime(payment.verifiedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Refunded at">
              {formatAdminDateTime(payment.refundedAt)}
            </AdminDetailItem>
            {payment.refundReason ? (
              <AdminDetailItem label="Refund reason" wide>
                {payment.refundReason}
              </AdminDetailItem>
            ) : null}
          </AdminDetailGrid>
        </section>

        <section className="border-t border-border/70 pt-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Related order
          </h3>
          {orderQuery.isLoading ? (
            <div className="h-28 animate-pulse rounded-xl bg-surface-container" />
          ) : orderQuery.isError ? (
            <AdminErrorState
              title="Unable to load related order"
              message={
                orderQuery.error instanceof Error
                  ? orderQuery.error.message
                  : "Could not retrieve the related order."
              }
              onRetry={() => void orderQuery.refetch()}
              isRetrying={orderQuery.isFetching}
            />
          ) : order ? (
            <div className="rounded-xl border border-border bg-surface-low p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
                  <MarketplaceImage
                    src={order.listingSnapshot.imageUrl || FALLBACK_IMAGE}
                    alt={order.listingSnapshot.title}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {order.listingSnapshot.title}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {formatMoney(order.amount)} · Placed{" "}
                    {formatAdminDateTime(order.createdAt)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <AdminBadge tone={getAdminOrderStatusTone(order.status)}>
                      Order: {formatAdminOrderStatus(order.status)}
                    </AdminBadge>
                    <AdminBadge
                      tone={getAdminOrderPaymentTone(order.paymentStatus)}
                    >
                      Payment: {formatAdminPaymentStatus(order.paymentStatus)}
                    </AdminBadge>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => onViewOrder(payment.orderId)}
                  className="h-9 shrink-0 gap-1.5 px-3 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Order
                </Button>
              </div>
              <p className="mt-3 border-t border-border/70 pt-3 text-xs text-muted-foreground">
                Buyer:{" "}
                <span className="font-medium text-foreground">
                  {order.buyer?.name || order.shippingAddress.fullName}
                </span>{" "}
                · Seller:{" "}
                <span className="font-medium text-foreground">
                  {order.seller?.businessName ||
                    order.seller?.name ||
                    "Unavailable"}
                </span>
              </p>
            </div>
          ) : null}
        </section>
      </div>
    </AdminModal>
  );
}
