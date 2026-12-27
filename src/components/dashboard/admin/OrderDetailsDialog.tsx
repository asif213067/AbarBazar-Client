"use client";

import { useQuery } from "@tanstack/react-query";
import { MapPin, Package, Phone, User as UserIcon } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { fetchAdminOrder } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { formatBDT } from "@/lib/format";
import {
  formatAdminDateTime,
  formatAdminOrderStatus,
  formatAdminPaymentStatus,
  getAdminOrderPaymentTone,
  getAdminOrderStatusTone,
  type AdminOrder,
} from "@/types/admin";
import { AdminBadge } from "./AdminBadge";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";
import { AdminErrorState } from "./AdminStates";

const FALLBACK_IMAGE = "/images/homepage-banner.png";

export function OrderDetailsDialog({
  orderId,
  onClose,
}: {
  orderId: string | null;
  onClose: () => void;
}) {
  if (!orderId) return null;
  return <OrderDetailsContent orderId={orderId} onClose={onClose} />;
}

function OrderDetailsContent({
  orderId,
  onClose,
}: {
  orderId: string;
  onClose: () => void;
}) {
  const orderQuery = useQuery({
    queryKey: adminKeys.orders.detail(orderId),
    queryFn: () => fetchAdminOrder(orderId),
  });

  const order = orderQuery.data;

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Order details"
      description="Full order record, participants, and shipping information (read-only)."
      className="sm:max-w-3xl"
      footer={
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="h-10 px-4 text-sm"
        >
          Close
        </Button>
      }
    >
      {orderQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-11 animate-pulse rounded-lg bg-surface-container"
            />
          ))}
        </div>
      ) : orderQuery.isError ? (
        <AdminErrorState
          title="Unable to load order"
          message={
            orderQuery.error instanceof Error
              ? orderQuery.error.message
              : "Could not retrieve this order's details."
          }
          onRetry={() => void orderQuery.refetch()}
          isRetrying={orderQuery.isFetching}
        />
      ) : order ? (
        <OrderDetailsBody order={order} />
      ) : null}
    </AdminModal>
  );
}

function OrderDetailsBody({ order }: { order: AdminOrder }) {
  const shipping = order.shippingAddress;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-low p-4 sm:flex-row sm:items-center">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border bg-card">
          <MarketplaceImage
            src={order.listingSnapshot.imageUrl || FALLBACK_IMAGE}
            alt={order.listingSnapshot.title}
            fill
            sizes="80px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="font-sans text-base font-semibold leading-snug text-foreground">
            {order.listingSnapshot.title}
          </h3>
          <p className="mt-0.5 font-mono text-xs text-muted-foreground">
            Item price: {formatBDT(order.listingSnapshot.price)}
          </p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <AdminBadge tone={getAdminOrderStatusTone(order.status)}>
              {formatAdminOrderStatus(order.status)}
            </AdminBadge>
            <AdminBadge tone={getAdminOrderPaymentTone(order.paymentStatus)}>
              Payment: {formatAdminPaymentStatus(order.paymentStatus)}
            </AdminBadge>
          </div>
        </div>
        <div className="sm:text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Order amount
          </p>
          <p className="mt-0.5 font-mono text-xl font-semibold text-primary">
            {formatBDT(order.amount)}
          </p>
        </div>
      </div>

      <section>
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <UserIcon className="h-3.5 w-3.5" />
          Buyer &amp; seller
        </h3>
        <AdminDetailGrid>
          <AdminDetailItem label="Buyer">
            {order.buyer?.name ||
              order.shippingAddress.fullName ||
              "Buyer account unavailable"}
            {order.buyer?.businessName ? (
              <span className="block text-xs text-muted-foreground">
                {order.buyer.businessName}
              </span>
            ) : null}
            <span className="mt-0.5 block break-all font-mono text-[11px] text-muted-foreground">
              {order.buyerId}
            </span>
          </AdminDetailItem>
          <AdminDetailItem label="Seller">
            {order.seller?.businessName ||
              order.seller?.name ||
              "Seller account unavailable"}
            {order.seller?.businessName && order.seller?.name ? (
              <span className="block text-xs text-muted-foreground">
                {order.seller.name}
              </span>
            ) : null}
            <span className="mt-0.5 block break-all font-mono text-[11px] text-muted-foreground">
              {order.sellerId}
            </span>
          </AdminDetailItem>
        </AdminDetailGrid>
      </section>

      <section className="border-t border-border/70 pt-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <MapPin className="h-3.5 w-3.5" />
          Shipping address
        </h3>
        <div className="rounded-xl border border-border bg-surface-low p-4 text-sm leading-6 text-foreground">
          <p className="font-semibold">{shipping.fullName}</p>
          <p className="text-muted-foreground">{shipping.addressLine}</p>
          <p className="text-muted-foreground">
            {shipping.city}
            {shipping.postalCode ? `, ${shipping.postalCode}` : ""}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Phone className="h-3.5 w-3.5" />
            {shipping.phone}
          </p>
          {shipping.notes ? (
            <p className="mt-2 border-t border-border/70 pt-2 text-xs text-muted-foreground">
              <span className="font-semibold text-foreground">Notes:</span>{" "}
              {shipping.notes}
            </p>
          ) : null}
        </div>
      </section>

      <section className="border-t border-border/70 pt-5">
        <h3 className="mb-3 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Package className="h-3.5 w-3.5" />
          Order record
        </h3>
        <AdminDetailGrid>
          <AdminDetailItem label="Order ID">
            <span className="break-all font-mono text-xs">{order.id}</span>
          </AdminDetailItem>
          <AdminDetailItem label="Listing ID">
            <span className="break-all font-mono text-xs">
              {order.listingId}
            </span>
          </AdminDetailItem>
          <AdminDetailItem label="Placed at">
            {formatAdminDateTime(order.createdAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Last updated">
            {formatAdminDateTime(order.updatedAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Shipped at">
            {formatAdminDateTime(order.shippedAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Delivered at">
            {formatAdminDateTime(order.deliveredAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Cancelled at">
            {formatAdminDateTime(order.cancelledAt)}
          </AdminDetailItem>
          <AdminDetailItem label="Cancelled by">
            {order.cancelledBy ? (
              <span className="break-all font-mono text-xs">
                {order.cancelledBy}
              </span>
            ) : (
              "—"
            )}
          </AdminDetailItem>
        </AdminDetailGrid>
      </section>

      <p className="rounded-lg border border-border bg-surface-low px-3 py-2.5 text-[11px] leading-5 text-muted-foreground">
        Orders are read-only for administrators. Status changes are handled
        through the buyer, seller, and payment workflows.
      </p>
    </div>
  );
}
