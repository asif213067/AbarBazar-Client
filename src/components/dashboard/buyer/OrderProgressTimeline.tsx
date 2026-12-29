import {
  CheckCircle2,
  Clock,
  PackageCheck,
  RotateCcw,
  Truck,
  XCircle,
} from "lucide-react";
import type { BuyerOrder, OrderStatus } from "@/types/buyer";

const MAIN_STEPS: Array<{
  key: Extract<OrderStatus, "pending" | "confirmed" | "shipped" | "delivered">;
  label: string;
  description: string;
  icon: typeof Clock;
}> = [
  {
    key: "pending",
    label: "Order Placed",
    description: "Order created and awaiting payment confirmation.",
    icon: Clock,
  },
  {
    key: "confirmed",
    label: "Confirmed",
    description: "Payment verified and seller notified to prepare item.",
    icon: PackageCheck,
  },
  {
    key: "shipped",
    label: "Shipped",
    description: "Seller has marked the order as shipped.",
    icon: Truck,
  },
  {
    key: "delivered",
    label: "Delivered",
    description: "Buyer confirmed receipt of the item.",
    icon: CheckCircle2,
  },
];

const STEP_INDEX: Record<OrderStatus, number> = {
  pending: 0,
  confirmed: 1,
  shipped: 2,
  delivered: 3,
  cancelled: -1,
  refunded: -1,
};

function formatDateTime(value: string | null): string | null {
  if (!value) return null;
  return new Date(value).toLocaleString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderProgressTimeline({ order }: { order: BuyerOrder }) {
  const activeIndex = STEP_INDEX[order.status];
  const isCancelled = order.status === "cancelled";
  const isRefunded = order.status === "refunded";

  const stepDates: Record<string, string | null> = {
    pending: formatDateTime(order.createdAt),
    confirmed:
      order.paymentStatus === "paid" || order.status !== "pending"
        ? null
        : null,
    shipped: formatDateTime(order.shippedAt),
    delivered: formatDateTime(order.deliveredAt),
  };

  if (isCancelled || isRefunded) {
    return (
      <div className="rounded-2xl border border-border bg-card p-6">
        <h3 className="font-display text-lg text-foreground">Order Progress</h3>
        <div className="mt-4 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
          {isRefunded ? (
            <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          ) : (
            <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
          )}
          <div>
            <p className="text-sm font-semibold text-destructive">
              {isRefunded ? "Order Refunded" : "Order Cancelled"}
            </p>
            <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
              {isRefunded
                ? "This order has been refunded and is no longer active."
                : "This order was cancelled and the listing reservation was released."}
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span>Placed: {formatDateTime(order.createdAt)}</span>
              {order.cancelledAt ? (
                <span>Cancelled: {formatDateTime(order.cancelledAt)}</span>
              ) : null}
              {order.shippedAt ? (
                <span>Shipped: {formatDateTime(order.shippedAt)}</span>
              ) : null}
              {order.deliveredAt ? (
                <span>Delivered: {formatDateTime(order.deliveredAt)}</span>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-display text-lg text-foreground">Order Progress</h3>
      <ol className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MAIN_STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = idx < activeIndex || order.status === "delivered";
          const isCurrent = idx === activeIndex && order.status !== "delivered";
          const timestamp = stepDates[step.key];

          return (
            <li
              key={step.key}
              className={`relative rounded-xl border p-4 transition-colors ${
                isCurrent
                  ? "border-primary bg-primary/5"
                  : isCompleted
                    ? "border-primary/30 bg-primary-container/30"
                    : "border-border bg-surface-low/50"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isCompleted || isCurrent
                      ? "bg-primary text-primary-foreground"
                      : "bg-surface-container text-muted-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span
                  className={`text-sm font-semibold ${
                    isCompleted || isCurrent
                      ? "text-foreground"
                      : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
              </div>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                {step.description}
              </p>
              {timestamp ? (
                <p className="mt-1.5 font-mono text-[11px] text-foreground">
                  {timestamp}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
