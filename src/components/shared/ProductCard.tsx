"use client";

import Link from "next/link";
import { MapPin } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import {
  formatBDT,
  formatConditionLabel,
  getConditionBadgeClasses,
} from "@/lib/format";
import type { Listing } from "@/types/marketplace";
import { WishlistButton } from "./WishlistButton";

interface ProductCardProps {
  listing: Listing;
}

export function ProductCard({ listing }: ProductCardProps) {
  const imageUrl = listing.images[0]?.url || "/images/homepage-banner.png";
  const isSold = listing.status === "sold";

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-outline-variant hover:shadow-sm"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-low">
        <MarketplaceImage
          src={imageUrl}
          alt={listing.title}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-200 group-hover:scale-[1.02]"
        />
      </div>

      {/* Condition + Category row */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getConditionBadgeClasses(listing.condition)}`}
        >
          {formatConditionLabel(listing.condition)}
        </span>
        <span className="truncate text-[11px] font-medium text-muted-foreground">
          {listing.category?.name ?? "Marketplace"}
        </span>
      </div>

      {/* Title */}
      <h3 className="mt-2 line-clamp-2 min-h-[2.75rem] font-sans text-[15px] font-semibold leading-snug text-foreground transition-colors duration-150 group-hover:text-primary">
        {listing.title}
      </h3>

      {/* Location */}
      <div className="mt-1.5 flex items-center gap-1 text-xs text-muted-foreground">
        <MapPin className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{listing.location}</span>
      </div>

      {/* Price + Wishlist */}
      <div className="mt-auto flex items-center justify-between border-t border-border/60 pt-3">
        <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
          {formatBDT(listing.price)}
        </span>
        <WishlistButton
          listingId={listing.id}
          disabled={isSold}
          stopLinkPropagation
        />
      </div>
    </Link>
  );
}
