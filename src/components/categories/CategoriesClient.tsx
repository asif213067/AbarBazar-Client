"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/home/CategoryIcon";
import { fetchCategoriesStrict } from "@/lib/api";

export function CategoriesClient() {
  const {
    data: categories = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategoriesStrict,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Categories</span>
      </nav>

      {/* Centered Hero Header matching categories-listing.PNG */}
      <div className="mx-auto mt-6 max-w-2xl text-center">
        <span className="inline-flex items-center rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
          {isLoading
            ? "Loading categories..."
            : `${categories.length} active ${categories.length === 1 ? "category" : "categories"}`}
        </span>
        <h1 className="mt-3 font-display text-[32px] leading-tight text-foreground sm:text-[40px]">
          Browse by Category
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
          Explore tested pre-owned laptops, furniture, books, bicycles, and
          everyday essentials from trusted community sellers across Bangladesh.
        </p>
      </div>

      {/* Category Banner */}
      <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card p-1.5 shadow-sm">
        <div className="relative h-44 w-full overflow-hidden rounded-xl bg-surface-low sm:h-56 lg:h-64">
          <Image
            src="/images/categorie-banner.png"
            alt="Curated pre-owned marketplace categories on AbarBazar"
            fill
            priority
            sizes="(max-width: 1280px) 100vw, 1280px"
            className="object-cover"
          />
        </div>
      </div>

      {/* Pill Quick-Filter Strip */}
      {!isLoading && !isError && categories.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <Link
            href="/listings"
            className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            All Listings
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/listings?category=${encodeURIComponent(cat.slug)}`}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground transition-colors duration-150 hover:border-primary hover:bg-primary-container/30 hover:text-primary"
            >
              <CategoryIcon slug={cat.slug} />
              <span>{cat.name}</span>
            </Link>
          ))}
        </div>
      )}

      {/* Category Grid */}
      <div className="mt-10">
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                aria-hidden="true"
                className="overflow-hidden rounded-2xl border border-border bg-card p-3"
              >
                <div className="aspect-[16/9] animate-pulse rounded-xl bg-surface-container" />
                <div className="mt-4 h-5 w-1/2 animate-pulse rounded bg-surface-container" />
                <div className="mt-2 h-4 w-5/6 animate-pulse rounded bg-surface-container" />
              </div>
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-6 py-16 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" />
            </span>
            <h2 className="mt-4 font-sans text-base font-semibold text-foreground">
              Unable to load categories
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Please check that the backend server is running and try again.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 inline-flex h-9 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-6 py-16 text-center text-sm text-muted-foreground">
            No active categories available yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => (
              <Link
                key={category.id}
                href={`/listings?category=${encodeURIComponent(category.slug)}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card p-3.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-outline-variant hover:shadow-sm"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface-low">
                  {category.image ? (
                    <Image
                      src={category.image}
                      alt={category.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-primary-container/40 text-on-primary-container">
                      <CategoryIcon slug={category.slug} />
                    </div>
                  )}
                </div>

                <div className="mt-4 flex flex-1 flex-col px-1 pb-1">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                      <CategoryIcon slug={category.slug} />
                    </span>
                    <h2 className="font-display text-xl text-foreground transition-colors group-hover:text-primary">
                      {category.name}
                    </h2>
                  </div>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {category.description ||
                      `Browse approved pre-owned ${category.name.toLowerCase()} listings.`}
                  </p>

                  <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-semibold text-primary">
                    Explore {category.name}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
