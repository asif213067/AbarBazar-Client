"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react";
import { ProductCard } from "@/components/shared/ProductCard";
import { fetchCategoriesStrict, fetchListings } from "@/lib/api";
import type {
  ListingCondition,
  ListingSortOption,
} from "@/types/marketplace";
import { FiltersSidebar, type FilterDraft } from "./FiltersSidebar";
import { ListingCardSkeleton } from "./ListingCardSkeleton";
import { PaginationBar } from "./PaginationBar";

const PAGE_LIMIT = 12;

const SORT_OPTIONS: Array<{ value: ListingSortOption; label: string }> = [
  { value: "newest", label: "Newest" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "most_viewed", label: "Most Viewed" },
];

function parseSort(value: string | null): ListingSortOption {
  if (
    value === "newest" ||
    value === "price_asc" ||
    value === "price_desc" ||
    value === "most_viewed"
  ) {
    return value;
  }
  return "newest";
}

function parseCondition(value: string | null): ListingCondition | undefined {
  if (
    value === "new" ||
    value === "like-new" ||
    value === "used" ||
    value === "refurbished"
  ) {
    return value;
  }
  return undefined;
}

export function BrowseListingsClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const search = searchParams.get("search")?.trim() ?? "";
  const category = searchParams.get("category")?.trim() ?? "";
  const minPrice = searchParams.get("minPrice")?.trim() ?? "";
  const maxPrice = searchParams.get("maxPrice")?.trim() ?? "";
  const condition = parseCondition(searchParams.get("condition"));
  const location = searchParams.get("location")?.trim() ?? "";
  const sort = parseSort(searchParams.get("sort"));
  const pageRaw = Number(searchParams.get("page") ?? "1");
  const page = Number.isFinite(pageRaw) && pageRaw >= 1 ? Math.floor(pageRaw) : 1;

  const [searchInput, setSearchInput] = useState(search);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const queryParams = {
    search: search || undefined,
    category: category || undefined,
    minPrice: minPrice || undefined,
    maxPrice: maxPrice || undefined,
    condition,
    location: location || undefined,
    sort,
    page,
    limit: PAGE_LIMIT,
  };

  const { data: categories = [] } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategoriesStrict,
  });

  const {
    data,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["listings", queryParams],
    queryFn: () => fetchListings(queryParams),
  });

  const listings = data?.listings ?? [];
  const meta = data?.meta ?? {
    page,
    limit: PAGE_LIMIT,
    total: 0,
    totalPages: 0,
  };

  const updateUrlParams = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (value && value.length > 0) {
        next.set(key, value);
      } else {
        next.delete(key);
      }
    }

    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handleSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    updateUrlParams({
      search: searchInput.trim() || undefined,
      page: undefined,
    });
  };

  const handleApplyFilters = (draft: FilterDraft) => {
    updateUrlParams({
      category: draft.category || undefined,
      minPrice: draft.minPrice || undefined,
      maxPrice: draft.maxPrice || undefined,
      condition: draft.condition || undefined,
      location: draft.location || undefined,
      page: undefined,
    });
    setMobileFiltersOpen(false);
  };

  const handleClearFilters = () => {
    setSearchInput("");
    router.push(pathname);
    setMobileFiltersOpen(false);
  };

  const hasActiveFilters = Boolean(
    search || category || minPrice || maxPrice || condition || location
  );

  const filterKey = `${category}|${minPrice}|${maxPrice}|${condition ?? ""}|${location}`;
  const initialDraft: FilterDraft = {
    category,
    minPrice,
    maxPrice,
    condition: condition ?? "",
    location,
  };

  const startItem = meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1;
  const endItem = Math.min(meta.page * meta.limit, meta.total);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Browse Listings</span>
      </nav>

      {/* Header Row */}
      <div className="mt-4 flex flex-col gap-4 border-b border-border/70 pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-[28px] leading-tight text-foreground sm:text-[34px]">
              {search ? `Results for "${search}"` : "Explore Pre-Owned Products"}
            </h1>
            {!isLoading && !isError && (
              <span className="inline-flex items-center rounded-full bg-primary-container px-3 py-0.5 text-xs font-semibold text-on-primary-container">
                {meta.total} available {meta.total === 1 ? "listing" : "listings"}
              </span>
            )}
          </div>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            Discover verified second-hand electronics, furniture, books,
            fashion, and everyday essentials from trusted community sellers
            across Bangladesh.
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full max-w-md items-center rounded-full border border-border bg-card p-1 shadow-sm focus-within:border-primary"
        >
          <span className="pl-3 pr-2 text-muted-foreground">
            <Search className="h-4 w-4" />
          </span>
          <input
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search laptops, cameras, teak furniture..."
            aria-label="Search listings"
            className="h-9 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-5 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Search
          </button>
        </form>
      </div>

      {/* Main Content Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-22">
            <FiltersSidebar
              key={filterKey}
              categories={categories}
              initialValues={initialDraft}
              onApply={handleApplyFilters}
              onClear={handleClearFilters}
              hasActiveFilters={hasActiveFilters}
            />
          </div>
        </aside>

        {/* Results Column */}
        <section className="lg:col-span-9">
          {/* Toolbar */}
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground lg:hidden"
              >
                <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
                Filters
              </button>

              <p className="text-xs text-muted-foreground">
                {isLoading ? (
                  "Loading listings..."
                ) : isError ? (
                  "Could not load listings"
                ) : (
                  <>
                    Showing{" "}
                    <span className="font-semibold text-foreground">
                      {startItem}–{endItem}
                    </span>{" "}
                    of{" "}
                    <span className="font-semibold text-foreground">
                      {meta.total}
                    </span>{" "}
                    results
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="listings-sort"
                className="text-xs font-medium text-muted-foreground"
              >
                Sort by:
              </label>
              <select
                id="listings-sort"
                value={sort}
                onChange={(e) =>
                  updateUrlParams({
                    sort: e.target.value,
                    page: undefined,
                  })
                }
                className="h-9 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground focus:border-primary focus:outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Mobile Filter Panel */}
          {mobileFiltersOpen && (
            <div className="mb-6 lg:hidden">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Filter Listings
                </span>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  aria-label="Close filters"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-card text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <FiltersSidebar
                key={`mobile-${filterKey}`}
                categories={categories}
                initialValues={initialDraft}
                onApply={handleApplyFilters}
                onClear={handleClearFilters}
                hasActiveFilters={hasActiveFilters}
              />
            </div>
          )}

          {/* Loading / Error / Empty / Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <ListingCardSkeleton key={idx} />
              ))}
            </div>
          ) : isError ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-sans text-base font-semibold text-foreground">
                Unable to load listings
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Please make sure the backend server is reachable and try again.
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                Try Again
              </button>
            </div>
          ) : listings.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                <PackageSearch className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-sans text-base font-semibold text-foreground">
                No matching listings found
              </h2>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Try adjusting your search keywords, price range, or filters to
                discover more pre-owned items.
              </p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="mt-5 inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground hover:bg-surface-low"
                >
                  Clear All Filters
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid grid-cols-1 gap-5 transition-opacity duration-150 sm:grid-cols-2 xl:grid-cols-3 ${
                isFetching ? "opacity-70" : "opacity-100"
              }`}
            >
              {listings.map((listing) => (
                <ProductCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}

          {!isLoading && !isError && (
            <PaginationBar
              page={meta.page}
              totalPages={meta.totalPages}
              total={meta.total}
              onPageChange={(nextPage) => {
                updateUrlParams({ page: String(nextPage) });
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </section>
      </div>
    </div>
  );
}
