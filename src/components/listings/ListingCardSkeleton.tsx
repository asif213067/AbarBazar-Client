export function ListingCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3"
    >
      <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-surface-container" />
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="h-5 w-16 animate-pulse rounded-full bg-surface-container" />
        <div className="h-3.5 w-20 animate-pulse rounded bg-surface-container" />
      </div>
      <div className="mt-2.5 h-4 w-5/6 animate-pulse rounded bg-surface-container" />
      <div className="mt-1.5 h-4 w-3/5 animate-pulse rounded bg-surface-container" />
      <div className="mt-2.5 h-3.5 w-1/2 animate-pulse rounded bg-surface-container" />
      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
        <div className="h-4 w-20 animate-pulse rounded bg-surface-container" />
        <div className="h-8 w-8 animate-pulse rounded-full bg-surface-container" />
      </div>
    </div>
  );
}
