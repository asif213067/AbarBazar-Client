"use client";

import type { MouseEvent } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "@/hooks/useWishlist";

interface WishlistButtonProps {
  listingId: string;
  disabled?: boolean;
  size?: "sm" | "md";
  stopLinkPropagation?: boolean;
  className?: string;
}

export function WishlistButton({
  listingId,
  disabled = false,
  size = "sm",
  stopLinkPropagation = false,
  className = "",
}: WishlistButtonProps) {
  const { isWishlisted, isPendingFor, toggleWishlist } = useWishlist();

  const active = isWishlisted(listingId);
  const pending = isPendingFor(listingId);
  const isDisabled = disabled || pending;

  const sizeClasses = size === "md" ? "h-11 w-11 rounded-lg" : "h-8 w-8 rounded-full";
  const iconSize = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5";

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (stopLinkPropagation) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isDisabled) return;
    toggleWishlist(listingId);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      aria-pressed={active}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      title={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex shrink-0 items-center justify-center border transition-all duration-150 ease-out active:scale-95 disabled:pointer-events-none disabled:opacity-50 ${sizeClasses} ${
        active
          ? "border-primary bg-primary-container text-primary"
          : "border-border bg-surface-low text-muted-foreground hover:border-primary hover:text-primary"
      } ${className}`}
    >
      <Heart
        className={`${iconSize} transition-transform duration-150 ${
          active ? "scale-110 fill-current" : "scale-100"
        }`}
      />
    </button>
  );
}
