import type { ReactNode } from "react";

export function AdminDetailGrid({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <dl
      className={`grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2 ${className ?? ""}`}
    >
      {children}
    </dl>
  );
}

export function AdminDetailItem({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </dt>
      <dd className="mt-1 break-words text-sm leading-6 text-foreground">
        {children}
      </dd>
    </div>
  );
}
