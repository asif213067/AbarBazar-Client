import type { ReactNode } from "react";
import {
  AlertCircle,
  Inbox,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function AdminLoadingState({
  rows = 4,
  label = "Loading data",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="rounded-2xl border border-border bg-card p-5 sm:p-6"
    >
      <span className="sr-only">{label}</span>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="h-11 animate-pulse rounded-lg bg-surface-container"
          />
        ))}
      </div>
    </div>
  );
}

export function AdminErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  isRetrying = false,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={`flex flex-col items-center justify-center rounded-2xl border border-destructive/25 bg-destructive/5 px-5 py-10 text-center ${className ?? ""}`}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircle className="h-5 w-5" />
      </span>
      <h3 className="mt-3 font-sans text-sm font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
        {message}
      </p>
      {onRetry ? (
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onRetry}
          disabled={isRetrying}
          className="mt-4 h-9 gap-1.5 px-4 text-xs"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${isRetrying ? "animate-spin" : ""}`}
          />
          Try Again
        </Button>
      ) : null}
    </div>
  );
}

export function AdminEmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
}: {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-5 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container text-muted-foreground">
        <Icon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 font-sans text-sm font-semibold text-foreground">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
