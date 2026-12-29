"use client";

import Link from "next/link";
import { AlertCircle, Heart, MapPin } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { WishlistButton } from "@/components/shared/WishlistButton";
import { useWishlist } from "@/hooks/useWishlist";
import {
  formatBDT,
  formatConditionLabel,
  getConditionBadgeClasses,
} from "@/lib/format";

export default function BuyerWishlistPage() {
  const { items, isLoading, isError, refetch } = useWishlist();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">My Wishlist</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Saved listings stay synchronized with product cards and details pages.
        </p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-xl border border-border bg-card p-3"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Unable to load your wishlist right now
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Try Again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <Heart className="h-6 w-6" />
          </span>
          <h3 className="mt-3 font-sans text-base font-semibold text-foreground">
            Your wishlist is empty
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Tap the heart icon on any listing to save it here for quick access
            later.
          </p>
          <Link
            href="/listings"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            Browse Listings
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const listing = item.listing;

            if (item.isDeleted || !listing) {
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-border bg-card p-4"
                >
                  <div>
                    <span className="inline-flex rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
                      Listing Removed
                    </span>
                    <p className="mt-3 text-sm font-semibold text-foreground">
                      Unavailable item
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      This listing was deleted by the seller. You can remove it
                      from your wishlist.
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-end border-t border-border/60 pt-3">
                    <WishlistButton listingId={item.listingId} />
                  </div>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3 transition-colors hover:border-outline-variant"
              >
                <Link href={`/listings/${listing.id}`} className="block">
                  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-low">
                    <MarketplaceImage
                      src={
                        listing.images[0]?.url || "/images/homepage-banner.png"
                      }
                      alt={listing.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className={`object-cover ${
                        !item.isAvailable ? "opacity-60 grayscale" : ""
                      }`}
                    />
                    {!item.isAvailable && (
                      <span className="absolute left-2 top-2 rounded-full bg-destructive px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        {listing.status === "sold" ? "Sold" : "Unavailable"}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getConditionBadgeClasses(listing.condition)}`}
                    >
                      {formatConditionLabel(listing.condition)}
                    </span>
                    <span className="truncate text-[11px] text-muted-foreground">
                      {listing.category?.name ?? "Marketplace"}
                    </span>
                  </div>

                  <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-sans text-[15px] font-semibold leading-snug text-foreground group-hover:text-primary">
                    {listing.title}
                  </h3>

                  <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{listing.location}</span>
                  </div>
                </Link>

                <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3">
                  <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                    {formatBDT(listing.price)}
                  </span>
                  <WishlistButton listingId={item.listingId} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
