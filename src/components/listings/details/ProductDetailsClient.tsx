"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Eye,
  Heart,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { ProductCard } from "@/components/shared/ProductCard";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { getServerBaseUrl } from "@/lib/api";
import {
  formatBDT,
  formatConditionLabel,
  getConditionBadgeClasses,
} from "@/lib/format";
import type {
  Listing,
  RatingSummary,
  ReviewItem,
} from "@/types/marketplace";
import { BuyNowModal } from "./BuyNowModal";
import { ListingGallery } from "./ListingGallery";
import { SellerInfoCard } from "./SellerInfoCard";
import { SellerReviewsSection } from "./SellerReviewsSection";

interface ProductDetailsClientProps {
  listing: Listing;
  relatedListings: Listing[];
  reviews: ReviewItem[];
  ratingSummary: RatingSummary;
}

export function ProductDetailsClient({
  listing,
  relatedListings,
  reviews,
  ratingSummary,
}: ProductDetailsClientProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useCurrentUser();
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistPending, setWishlistPending] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const isAvailable =
    listing.status === "approved" || listing.status === "active";
  const isSold = listing.status === "sold";
  const isOwnListing = Boolean(user && user.id === listing.sellerId);

  const sellerDisplayName =
    listing.seller?.businessName || listing.seller?.name || "AbarBazar Seller";

  const listedDate = new Date(listing.createdAt).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleToggleWishlist = async () => {
    if (wishlistPending) return;
    setWishlistPending(true);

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
        toast.info("Please log in to save items to your wishlist.");
        router.push("/login");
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
      toast.error("Unable to reach the server right now.");
    } finally {
      setWishlistPending(false);
    }
  };

  const handleBuyNowClick = () => {
    if (!isAuthenticated) {
      toast.info("Please log in to purchase this item.");
      router.push("/login");
      return;
    }

    if (isOwnListing) {
      toast.info("You cannot purchase your own listing.");
      return;
    }

    if (!isAvailable) {
      toast.error("This listing is no longer available for purchase.");
      return;
    }

    setCheckoutOpen(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="text-xs text-muted-foreground">
        <Link href="/" className="transition-colors hover:text-primary">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/listings" className="transition-colors hover:text-primary">
          Browse Listings
        </Link>
        {listing.category && (
          <>
            <span className="mx-2">/</span>
            <Link
              href={`/listings?category=${encodeURIComponent(listing.category.slug)}`}
              className="transition-colors hover:text-primary"
            >
              {listing.category.name}
            </Link>
          </>
        )}
        <span className="mx-2">/</span>
        <span className="font-medium text-foreground">Product Details</span>
      </nav>

      {/* Top Two-Column Hero */}
      <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ListingGallery title={listing.title} images={listing.images} />
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-border bg-card p-6">
            {/* Badges */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getConditionBadgeClasses(listing.condition)}`}
                >
                  {formatConditionLabel(listing.condition)}
                </span>
                {listing.category && (
                  <Link
                    href={`/listings?category=${encodeURIComponent(listing.category.slug)}`}
                    className="inline-flex items-center rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-primary"
                  >
                    {listing.category.name}
                  </Link>
                )}
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  isAvailable
                    ? "bg-primary-container text-on-primary-container"
                    : "bg-destructive/10 text-destructive"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAvailable ? "bg-success" : "bg-destructive"
                  }`}
                />
                {isSold ? "Sold" : isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>

            {/* Title & Price */}
            <h1 className="mt-4 font-display text-[26px] leading-snug text-foreground sm:text-[30px]">
              {listing.title}
            </h1>

            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-mono text-2xl font-semibold tabular-nums text-primary">
                {formatBDT(listing.price)}
              </span>
              <span className="text-xs text-muted-foreground">
                Verified BDT Pricing
              </span>
            </div>

            {/* Meta row */}
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-y border-border/70 py-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5" />
                {listing.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Listed {listedDate}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {listing.views} views
              </span>
            </div>

            {/* Short Description */}
            <p className="mt-4 line-clamp-3 text-sm leading-6 text-muted-foreground">
              {listing.description}
            </p>

            {/* Mini Seller Strip */}
            <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface-low p-3">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                  <span className="truncate">{sellerDisplayName}</span>
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-primary" />
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <span>{listing.location}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5">
                    {ratingSummary.totalReviews > 0
                      ? ratingSummary.averageRating.toFixed(1)
                      : "New"}
                    <Star className="h-3 w-3 fill-warning text-warning" />
                  </span>
                </p>
              </div>
              <a
                href="#seller-details"
                className="shrink-0 text-xs font-semibold text-primary hover:underline"
              >
                Details
              </a>
            </div>

            {/* Actions */}
            <div className="mt-5 flex items-center gap-2.5">
              <Button
                type="button"
                onClick={handleBuyNowClick}
                disabled={!isAvailable || isOwnListing}
                className="h-11 flex-1 gap-2 rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                <ShoppingBag className="h-4 w-4" />
                {isSold
                  ? "Already Sold"
                  : isOwnListing
                    ? "Your Listing"
                    : "Buy Now"}
              </Button>
              <button
                type="button"
                onClick={handleToggleWishlist}
                disabled={wishlistPending || isSold}
                aria-label={
                  wishlisted ? "Remove from wishlist" : "Add to wishlist"
                }
                className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150 ${
                  wishlisted
                    ? "border-primary bg-primary-container text-primary"
                    : "border-border bg-card text-foreground hover:border-primary hover:text-primary"
                } disabled:opacity-50`}
              >
                <Heart
                  className={`h-4 w-4 ${wishlisted ? "fill-current" : ""}`}
                />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Middle Details + Seller Column */}
      <div
        id="seller-details"
        className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="space-y-6 lg:col-span-8">
          {/* Full Description */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Product Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
              {listing.description}
            </p>
          </section>

          {/* Listing Details Grid */}
          <section className="rounded-2xl border border-border bg-card p-6">
            <h2 className="font-sans text-base font-semibold text-foreground">
              Listing Details
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-surface-low px-4 py-3">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Condition
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {formatConditionLabel(listing.condition)}
                </p>
              </div>
              <div className="rounded-xl bg-surface-low px-4 py-3">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Category
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {listing.category?.name ?? "Marketplace"}
                </p>
              </div>
              <div className="rounded-xl bg-surface-low px-4 py-3">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Location
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {listing.location}
                </p>
              </div>
              <div className="rounded-xl bg-surface-low px-4 py-3">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Availability
                </p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">
                  {isSold ? "Sold" : isAvailable ? "Available" : "Unavailable"}
                </p>
              </div>
            </div>
          </section>

          <SellerReviewsSection reviews={reviews} summary={ratingSummary} />
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-22">
            <SellerInfoCard listing={listing} ratingSummary={ratingSummary} />
          </div>
        </aside>
      </div>

      {/* Related Listings */}
      {relatedListings.length > 0 && (
        <section className="mt-16 border-t border-border/70 pt-12">
          <div className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-[26px] text-foreground sm:text-[32px]">
              You May Also Like
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              More verified pre-owned finds from trusted community sellers.
            </p>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedListings.map((item) => (
              <ProductCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      <BuyNowModal
        listing={listing}
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        defaultName={user?.name ?? ""}
      />
    </div>
  );
}
