"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { Category, ListingCondition } from "@/types/marketplace";

const CONDITION_OPTIONS: Array<{ value: ListingCondition; label: string }> = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Gently Used" },
  { value: "refurbished", label: "Refurbished" },
];

const BANGLADESH_LOCATIONS = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Barishal",
  "Rangpur",
  "Mymensingh",
];

export interface FilterDraft {
  category: string;
  minPrice: string;
  maxPrice: string;
  condition: string;
  location: string;
}

interface FiltersSidebarProps {
  categories: Category[];
  initialValues: FilterDraft;
  onApply: (draft: FilterDraft) => void;
  onClear: () => void;
  hasActiveFilters: boolean;
}

export function FiltersSidebar({
  categories,
  initialValues,
  onApply,
  onClear,
  hasActiveFilters,
}: FiltersSidebarProps) {
  const [draft, setDraft] = useState<FilterDraft>(initialValues);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onApply(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-card p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-border/70 pb-3.5">
        <h2 className="font-sans text-base font-semibold text-foreground">
          Filters
        </h2>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClear}
            className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            Clear All Filters
          </button>
        )}
      </div>

      {/* Category */}
      <div className="border-b border-border/70 py-4">
        <h3 className="mb-2.5 font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
          Category
        </h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <input
              type="radio"
              name="filter-category"
              checked={draft.category === ""}
              onChange={() => setDraft((prev) => ({ ...prev, category: "" }))}
              className="h-4 w-4 accent-primary"
            />
            <span>All Categories</span>
          </label>
          {categories.map((cat) => (
            <label
              key={cat.id}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <input
                type="radio"
                name="filter-category"
                checked={draft.category === cat.slug}
                onChange={() =>
                  setDraft((prev) => ({ ...prev, category: cat.slug }))
                }
                className="h-4 w-4 accent-primary"
              />
              <span className="truncate">{cat.name}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="border-b border-border/70 py-4">
        <h3 className="mb-2.5 font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
          Price Range (৳)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label
              htmlFor="filter-min-price"
              className="mb-1 block text-[11px] font-medium text-muted-foreground"
            >
              Min (৳)
            </label>
            <input
              id="filter-min-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="0"
              value={draft.minPrice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, minPrice: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-border bg-surface-low px-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="filter-max-price"
              className="mb-1 block text-[11px] font-medium text-muted-foreground"
            >
              Max (৳)
            </label>
            <input
              id="filter-max-price"
              type="number"
              min={0}
              inputMode="numeric"
              placeholder="Any"
              value={draft.maxPrice}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, maxPrice: e.target.value }))
              }
              className="h-9 w-full rounded-lg border border-border bg-surface-low px-2.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Condition */}
      <div className="border-b border-border/70 py-4">
        <h3 className="mb-2.5 font-sans text-xs font-semibold uppercase tracking-wide text-foreground">
          Condition
        </h3>
        <div className="space-y-2">
          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground">
            <input
              type="radio"
              name="filter-condition"
              checked={draft.condition === ""}
              onChange={() => setDraft((prev) => ({ ...prev, condition: "" }))}
              className="h-4 w-4 accent-primary"
            />
            <span>Any Condition</span>
          </label>
          {CONDITION_OPTIONS.map((option) => (
            <label
              key={option.value}
              className="flex cursor-pointer items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <input
                type="radio"
                name="filter-condition"
                checked={draft.condition === option.value}
                onChange={() =>
                  setDraft((prev) => ({ ...prev, condition: option.value }))
                }
                className="h-4 w-4 accent-primary"
              />
              <span>{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Location */}
      <div className="py-4">
        <label
          htmlFor="filter-location"
          className="mb-2 block font-sans text-xs font-semibold uppercase tracking-wide text-foreground"
        >
          Location
        </label>
        <select
          id="filter-location"
          value={draft.location}
          onChange={(e) =>
            setDraft((prev) => ({ ...prev, location: e.target.value }))
          }
          className="h-9 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
        >
          <option value="">All Bangladesh</option>
          {BANGLADESH_LOCATIONS.map((city) => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <Button
        type="submit"
        className="mt-1 h-10 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
      >
        Apply Filters
      </Button>
    </form>
  );
}
