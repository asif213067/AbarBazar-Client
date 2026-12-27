"use client";

import { useState, type ReactNode } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AdminModal } from "./AdminModal";

export interface ConfirmActionDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children?: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "destructive";
  onConfirm: () => Promise<void>;
}

export function ConfirmActionDialog(props: ConfirmActionDialogProps) {
  if (!props.open) {
    return null;
  }
  return <ConfirmActionDialogInner {...props} />;
}

function ConfirmActionDialogInner({
  onClose,
  title,
  description,
  children,
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "primary",
  onConfirm,
}: ConfirmActionDialogProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setPending(true);
    setError(null);
    try {
      await onConfirm();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The action could not be completed."
      );
      setPending(false);
    }
  };

  const isDestructive = tone === "destructive";

  return (
    <AdminModal
      open
      onClose={onClose}
      title={title}
      preventClose={pending}
      className="sm:max-w-md"
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
            isDestructive
              ? "bg-destructive/10 text-destructive"
              : "bg-primary-container text-on-primary-container"
          )}
        >
          {isDestructive ? (
            <AlertTriangle className="h-5 w-5" />
          ) : (
            <CheckCircle2 className="h-5 w-5" />
          )}
        </span>
        <p className="pt-1.5 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>

      {children ? <div className="mt-4">{children}</div> : null}

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : null}

      <div className="mt-5 flex flex-col-reverse gap-2 border-t border-border/70 pt-4 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={pending}
          className="h-10 px-4 text-sm"
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          onClick={() => void handleConfirm()}
          disabled={pending}
          className={cn(
            "h-10 gap-2 px-4 text-sm font-semibold",
            isDestructive &&
              "bg-destructive text-white hover:bg-destructive/90"
          )}
        >
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          {confirmLabel}
        </Button>
      </div>
    </AdminModal>
  );
}
