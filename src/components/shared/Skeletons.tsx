export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3">
      <div className="aspect-[4/3] w-full animate-pulse rounded-lg bg-surface-container" />
      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="h-5 w-16 animate-pulse rounded-full bg-surface-container" />
        <div className="h-3.5 w-20 animate-pulse rounded bg-surface-container" />
      </div>
      <div className="mt-2.5 space-y-1.5">
        <div className="h-4 w-full animate-pulse rounded bg-surface-container" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-surface-container" />
      </div>
      <div className="mt-3 h-3.5 w-24 animate-pulse rounded bg-surface-container" />
      <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-3">
        <div className="h-4 w-20 animate-pulse rounded bg-surface-container" />
        <div className="h-8 w-8 animate-pulse rounded-full bg-surface-container" />
      </div>
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function ListingDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      <div className="h-3.5 w-48 animate-pulse rounded bg-surface-container" />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-7">
          <div className="aspect-[4/3] w-full animate-pulse rounded-2xl border border-border bg-surface-container" />
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="aspect-[4/3] animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-5">
          <div className="h-6 w-24 animate-pulse rounded-full bg-surface-container" />
          <div className="h-8 w-5/6 animate-pulse rounded bg-surface-container" />
          <div className="h-9 w-36 animate-pulse rounded bg-surface-container" />
          <div className="h-28 w-full animate-pulse rounded-2xl border border-border bg-surface-container" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-surface-container" />
        </div>
      </div>
    </div>
  );
}

export function CategoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-32 animate-pulse rounded-2xl border border-border bg-surface-container"
        />
      ))}
    </div>
  );
}
