import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { AdminTone } from "@/types/admin";

const TONE_CLASSES: Record<AdminTone, string> = {
  success: "bg-primary-container text-on-primary-container",
  warning: "bg-tertiary-container text-tertiary",
  danger: "bg-destructive/10 text-destructive",
  neutral: "bg-surface-container text-secondary",
  info: "bg-secondary-container text-on-secondary-container",
  featured: "bg-tertiary-container text-tertiary",
};

export function AdminBadge({
  tone = "neutral",
  children,
  className,
}: {
  tone?: AdminTone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold leading-5",
        TONE_CLASSES[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
