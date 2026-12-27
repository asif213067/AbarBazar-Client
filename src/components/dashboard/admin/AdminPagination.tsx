"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

function getVisiblePages(current: number, totalPages: number): number[] {
  const pages: number[] = [];
  const start = Math.max(1, current - 2);
  const end = Math.min(totalPages, current + 2);
  for (let page = start; page <= end; page += 1) {
    pages.push(page);
  }
  return pages;
}

export interface AdminPaginationProps {
  page: number;
  totalPages: number;
  total: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
  disabled?: boolean;
}

export function AdminPagination({
  page,
  totalPages,
  total,
  itemLabel = "records",
  onPageChange,
  disabled = false,
}: AdminPaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const safeTotalPages = Math.max(1, totalPages);
  const visiblePages = getVisiblePages(page, safeTotalPages);
  const buttonClass =
    "inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors disabled:pointer-events-none disabled:opacity-45";

  return (
    <div className="mt-4 flex flex-col items-center justify-between gap-3 rounded-b-2xl border-t border-border/70 bg-card px-4 py-3 sm:flex-row sm:px-5">
      <p className="text-xs text-muted-foreground">
        Page <span className="font-semibold text-foreground">{page}</span> of{" "}
        <span className="font-semibold text-foreground">{totalPages}</span> ·{" "}
        <span className="font-mono font-semibold text-foreground">
          {total.toLocaleString()}
        </span>{" "}
        {itemLabel}
      </p>

      <nav aria-label="Pagination" className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          aria-label="Previous page"
          className={`${buttonClass} border-border bg-card text-foreground hover:bg-surface-low`}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="hidden items-center gap-1 sm:flex">
          {visiblePages.map((pageNumber) => {
            const active = pageNumber === page;
            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() => onPageChange(pageNumber)}
                disabled={disabled}
                aria-current={active ? "page" : undefined}
                className={`${buttonClass} ${
                  active
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-surface-low hover:text-foreground"
                }`}
              >
                {pageNumber}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= safeTotalPages}
          aria-label="Next page"
          className={`${buttonClass} border-border bg-card text-foreground hover:bg-surface-low`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </nav>
    </div>
  );
}
