"use client";

import type { ReactNode } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  XCircle,
} from "lucide-react";

export type PaymentResultTone =
  | "loading"
  | "success"
  | "pending"
  | "failed"
  | "cancelled";

export interface PaymentSummaryRow {
  label: string;
  value: string;
  mono?: boolean;
}

interface PaymentResultCardProps {
  tone: PaymentResultTone;
  title: string;
  description: string;
  rows?: PaymentSummaryRow[];
  notice?: ReactNode;
  actions?: ReactNode;
}

function ToneIcon({ tone }: { tone: PaymentResultTone }) {
  switch (tone) {
    case "loading":
      return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-primary-container/50 text-primary">
          <Loader2 className="h-8 w-8 animate-spin" />
        </span>
      );
    case "success":
      return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-8 w-8" />
        </span>
      );
    case "pending":
      return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <Clock className="h-8 w-8" />
        </span>
      );
    case "cancelled":
      return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-surface-container text-muted-foreground">
          <AlertCircle className="h-8 w-8" />
        </span>
      );
    case "failed":
    default:
      return (
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
          <XCircle className="h-8 w-8" />
        </span>
      );
  }
}

export function PaymentResultCard({
  tone,
  title,
  description,
  rows = [],
  notice,
  actions,
}: PaymentResultCardProps) {
  return (
    <section className="mx-auto w-full max-w-xl rounded-2xl border border-border bg-card p-6 text-center shadow-sm sm:p-8">
      <ToneIcon tone={tone} />

      <h1 className="mt-5 font-display text-2xl text-foreground sm:text-3xl">
        {title}
      </h1>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>

      {rows.length > 0 ? (
        <dl className="mt-6 divide-y divide-border/70 rounded-xl border border-border bg-surface-low text-left">
          {rows.map((row) => (
            <div
              key={row.label}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm"
            >
              <dt className="text-muted-foreground">{row.label}</dt>
              <dd
                className={`max-w-[65%] truncate font-semibold text-foreground ${
                  row.mono ? "font-mono text-xs sm:text-sm" : ""
                }`}
              >
                {row.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {notice ? <div className="mt-5 text-left">{notice}</div> : null}

      {actions ? (
        <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center">
          {actions}
        </div>
      ) : null}
    </section>
  );
}
