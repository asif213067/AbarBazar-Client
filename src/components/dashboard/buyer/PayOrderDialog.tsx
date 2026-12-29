"use client";

import { useEffect, useState } from "react";
import { AlertCircle, CreditCard, Loader2, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import { initiateOrderPayment } from "@/lib/payment-api";
import {
  formatOrderStatusLabel,
  formatPaymentStatusLabel,
  type BuyerOrder,
} from "@/types/buyer";
import type { PaymentGateway, PaymentRecord } from "@/types/payment";

interface PayOrderDialogProps {
  open: boolean;
  order: BuyerOrder;
  existingPayment?: PaymentRecord | null;
  onClose: () => void;
}

export function PayOrderDialog({
  open,
  order,
  existingPayment,
  onClose,
}: PayOrderDialogProps) {
  const [gateway, setGateway] = useState<PaymentGateway>(
    existingPayment?.method ?? "sslcommerz"
  );
  const [initiating, setInitiating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !initiating) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, initiating, onClose]);

  if (!open) return null;

  const isPendingAttempt = existingPayment?.status === "pending";

  const handleProceed = async () => {
    if (initiating) return;
    setErrorMsg(null);
    setInitiating(true);
    try {
      const redirectUrl = await initiateOrderPayment(order.id, gateway);
      window.location.assign(redirectUrl);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not start payment session. Please try again.";
      setErrorMsg(msg);
      toast.error(msg);
      setInitiating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pay-order-title"
      onClick={(event) => {
        if (event.target === event.currentTarget && !initiating) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 border-b border-border/70 pb-4">
          <div>
            <h3
              id="pay-order-title"
              className="font-display text-xl text-foreground"
            >
              Complete Payment
            </h3>
            <p className="mt-0.5 font-mono text-xs text-muted-foreground">
              Order #{order.id.slice(-8).toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={initiating}
            aria-label="Close payment dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-surface-low p-3.5">
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-card">
            <MarketplaceImage
              src={
                order.listingSnapshot.imageUrl || "/images/homepage-banner.png"
              }
              alt={order.listingSnapshot.title}
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-sm font-semibold text-foreground">
              {order.listingSnapshot.title}
            </p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-primary">
              {formatBDT(order.amount)}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Order: {formatOrderStatusLabel(order.status)} · Payment:{" "}
              {formatPaymentStatusLabel(order.paymentStatus)}
            </p>
          </div>
        </div>

        {isPendingAttempt ? (
          <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-4 text-amber-900">
            A pending {existingPayment.method === "stripe" ? "Stripe" : "SSLCommerz"}{" "}
            payment attempt exists for this order. Continuing with the same
            gateway will resume the active session if it has not expired.
          </p>
        ) : null}

        <div className="mt-4 space-y-2">
          <p className="text-xs font-semibold text-foreground">
            Select payment method
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(
              [
                { id: "sslcommerz", label: "SSLCommerz" },
                { id: "stripe", label: "Stripe (Card)" },
              ] as const
            ).map((option) => {
              const active = gateway === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  disabled={initiating}
                  onClick={() => {
                    setGateway(option.id);
                    setErrorMsg(null);
                  }}
                  className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-xs font-semibold transition-colors disabled:opacity-60 ${
                    active
                      ? "border-primary bg-primary-container/40 text-on-primary-container"
                      : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
                  }`}
                >
                  <CreditCard className="h-4 w-4" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {errorMsg ? (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3 py-2.5 text-xs text-destructive"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        ) : null}

        <div className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-primary" />
          <span>
            Payment amount is verified on the server from your existing order.
          </span>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2 border-t border-border/70 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={initiating}
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={initiating}
            onClick={() => void handleProceed()}
            className="gap-2 bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {initiating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <CreditCard className="h-4 w-4" />
            )}
            {initiating ? "Redirecting..." : "Proceed to Pay"}
          </Button>
        </div>
      </div>
    </div>
  );
}
