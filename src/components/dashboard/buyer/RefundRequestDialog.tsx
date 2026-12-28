"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Info, Loader2, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createRefundRequest } from "@/lib/refunds-api";
import { formatBDT } from "@/lib/format";
import {
  REFUND_REASON_OPTIONS,
  type RefundReason,
} from "@/types/refund";
import type { BuyerOrder } from "@/types/buyer";

interface RefundRequestDialogProps {
  order: BuyerOrder;
  open: boolean;
  onClose: () => void;
}

export function RefundRequestDialog({
  order,
  open,
  onClose,
}: RefundRequestDialogProps) {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [reason, setReason] = useState<RefundReason>("item_not_received");
  const [explanation, setExplanation] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const mutation = useMutation({
    mutationFn: () =>
      createRefundRequest({
        orderId: order.id,
        reason,
        explanation: explanation.trim() || undefined,
      }),
    onSuccess: () => {
      toast.success("Refund request submitted for admin review.");
      void queryClient.invalidateQueries({
        queryKey: ["buyer-refunds", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["buyer-orders", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["notifications", user?.id],
      });
      onClose();
    },
    onError: (err) => {
      const msg =
        err instanceof Error
          ? err.message
          : "Could not submit your refund request.";
      setErrorMsg(msg);
      toast.error(msg);
    },
  });

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="refund-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !mutation.isPending) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="refund-dialog-title"
              className="font-display text-xl text-foreground"
            >
              Request a Refund
            </h3>
            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
              {order.listingSnapshot.title} · {formatBDT(order.amount)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            aria-label="Close refund dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-4 text-amber-900">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <p>
            <strong>In-app / demo refund workflow:</strong> Submitting and
            approving a refund updates your order status inside AbarBazar only.
            No real money is transferred to a card or bank account.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setErrorMsg(null);
            mutation.mutate();
          }}
          className="mt-4 space-y-4"
        >
          <div>
            <label
              htmlFor="refund-reason"
              className="block text-xs font-semibold text-foreground"
            >
              Reason for refund *
            </label>
            <select
              id="refund-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value as RefundReason)}
              disabled={mutation.isPending}
              className="mt-1.5 h-10 w-full rounded-xl border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
            >
              {REFUND_REASON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="refund-explanation"
              className="block text-xs font-semibold text-foreground"
            >
              Additional explanation (optional)
            </label>
            <textarea
              id="refund-explanation"
              rows={3}
              maxLength={1000}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              disabled={mutation.isPending}
              placeholder="Share any details that will help the admin review your request..."
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-low px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
            <p className="mt-1 text-right text-[11px] text-muted-foreground">
              {explanation.trim().length} / 1000
            </p>
          </div>

          {errorMsg ? (
            <p
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive"
            >
              {errorMsg}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={mutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={mutation.isPending}
              className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {mutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RotateCcw className="h-4 w-4" />
              )}
              Submit Request
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
