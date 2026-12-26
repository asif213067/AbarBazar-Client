"use client";

import { useState, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, MapPin } from "lucide-react";
import { toast } from "sonner";
import {
  formatBDT,
  formatConditionLabel,
  getConditionBadgeClasses,
} from "@/lib/format";
import { getServerBaseUrl } from "@/lib/api";
import type { Listing } from "@/types/marketplace";

interface ProductCardProps {
  listing: Listing;
}

export function ProductCard({ listing }: ProductCardProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const [pending, setPending] = useState(false);

  const imageUrl =
    listing.images[0]?.url || "/images/homepage-banner.png";

  const handleToggleWishlist = async (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (pending) return;
    setPending(true);

    try {
      const method = wishlisted ? "DELETE" : "POST";
      const res = await fetch(
        `${getServerBaseUrl()}/api/v1/wishlist/${listing.id}`,
        {
          method,
          credentials: "include",
        }
      );

      if (res.status === 401) {
        toast.info("Please log in to save listings to your wishlist.");
        return;
      }

      if (res.status === 409 && !wishlisted) {
        setWishlisted(true);
        toast.info("Already in your wishlist.");
        return;
      }

      if (!res.ok) {
        toast.error("Could not update wishlist. Please try again.");
        return;
      }

      setWishlisted(!wishlisted);
      toast.success(
        wishlisted ? "Removed from wishlist." : "Added to wishlist!"
      );
    } catch {
      toast.error("Unable to reach server right now.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Link
      href={`/listings/${listing.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card p-3 transition-all duration-150 hover:-translate-y-0.5 hover:border-outline-variant hover:shadow-sm"
    >
      {/* Thumbnail */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg bg-surface-low">
        <Image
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
        <button
          type="button"
          onClick={handleToggleWishlist}
          disabled={pending}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors duration-150 ${
            wishlisted
              ? "border-primary bg-primary-container text-primary"
              : "border-border bg-surface-low text-muted-foreground hover:border-primary hover:text-primary"
          }`}
        >
          <Heart className={`h-3.5 w-3.5 ${wishlisted ? "fill-current" : ""}`} />
        </button>
      </div>
    </Link>
  );
}
