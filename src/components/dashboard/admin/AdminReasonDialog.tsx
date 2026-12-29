"use client";

import { useState, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { AdminModal } from "./AdminModal";
import { AdminFormField, adminTextareaClass } from "./AdminFormField";

function buildReasonSchema(required: boolean, minLength: number) {
  return z.object({
    reason: z
      .string()
      .trim()
      .max(500, "Reason must be at most 500 characters")
      .refine(
        (value) =>
          required
            ? value.length >= minLength
            : value.length === 0 || value.length >= minLength,
        required
          ? `Reason is required (at least ${minLength} characters)`
          : `Reason must be at least ${minLength} characters when provided`
      ),
  });
}

type ReasonFormValues = { reason: string };

export interface AdminReasonDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description: string;
  children?: ReactNode;
  notice?: ReactNode;
  reasonLabel?: string;
  placeholder?: string;
  required?: boolean;
  minLength?: number;
  confirmLabel: string;
  tone?: "primary" | "destructive";
  onConfirm: (reason: string | undefined) => Promise<void>;
}

export function AdminReasonDialog(props: AdminReasonDialogProps) {
  if (!props.open) {
    return null;
  }
  return <AdminReasonDialogInner {...props} />;
}

function AdminReasonDialogInner({
  onClose,
  title,
  description,
  children,
  notice,
  reasonLabel = "Reason (optional)",
  placeholder = "Add a short note for the record...",
  required = false,
  minLength = 3,
  confirmLabel,
  tone = "primary",
  onConfirm,
}: AdminReasonDialogProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ReasonFormValues>({
    resolver: zodResolver(buildReasonSchema(required, minLength)),
    defaultValues: { reason: "" },
  });

  const onSubmit = handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    try {
      const trimmed = values.reason.trim();
      await onConfirm(trimmed.length > 0 ? trimmed : undefined);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "The action could not be completed."
      );
      setSubmitting(false);
    }
  });

  const isDestructive = tone === "destructive";

  return (
    <AdminModal
      open
      onClose={onClose}
      title={title}
      description={description}
      preventClose={submitting}
      className="sm:max-w-lg"
    >
      <form onSubmit={(event) => void onSubmit(event)} noValidate>
        {children ? <div className="mb-4">{children}</div> : null}
        {notice ? <div className="mb-4">{notice}</div> : null}

        <AdminFormField
          label={reasonLabel}
          htmlFor="admin-reason"
          required={required}
          error={errors.reason?.message}
          hint={
            required
              ? `Required. Between ${minLength} and 500 characters.`
              : `Between ${minLength} and 500 characters if provided.`
          }
        >
          <textarea
            id="admin-reason"
            rows={3}
            maxLength={500}
            placeholder={placeholder}
            className={adminTextareaClass}
            disabled={submitting}
            {...register("reason")}
          />
        </AdminFormField>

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
            disabled={submitting}
            className="h-10 px-4 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting}
            className={cn(
              "h-10 gap-2 px-4 text-sm font-semibold",
              isDestructive &&
                "bg-destructive text-white hover:bg-destructive/90"
            )}
          >
            {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirmLabel}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}
