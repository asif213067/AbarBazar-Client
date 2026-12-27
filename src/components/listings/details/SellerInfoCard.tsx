import Link from "next/link";
import { ArrowRight, MapPin, ShieldCheck, Star } from "lucide-react";
import type { Listing, RatingSummary } from "@/types/marketplace";

interface SellerInfoCardProps {
  listing: Listing;
  ratingSummary: RatingSummary;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "S";
}

export function SellerInfoCard({
  listing,
  ratingSummary,
}: SellerInfoCardProps) {
  const sellerName =
    listing.seller?.businessName || listing.seller?.name || "AbarBazar Seller";
  const sellerAvatar = listing.seller?.profileImage;

  return (
    <div className="space-y-4">
      {/* Seller Card */}
      <div className="rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-sans text-base font-semibold text-foreground">
            Seller Information
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container">
            <ShieldCheck className="h-3 w-3" />
            Verified Seller
          </span>
        </div>

        <div className="mt-5 flex items-center gap-3.5">
          {sellerAvatar ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={sellerAvatar}
              alt={sellerName}
              className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
            />
          ) : (
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container text-sm font-semibold text-on-primary-container">
              {getInitials(sellerName)}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-foreground">
              {sellerName}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{listing.location}</span>
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-border/70 pt-4 text-center">
          <div>
            <p className="inline-flex items-center gap-1 font-mono text-base font-semibold text-foreground">
              {ratingSummary.totalReviews > 0
                ? ratingSummary.averageRating.toFixed(1)
                : "New"}
              {ratingSummary.totalReviews > 0 && (
                <Star className="h-3.5 w-3.5 fill-warning text-warning" />
              )}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              {ratingSummary.totalReviews}{" "}
              {ratingSummary.totalReviews === 1 ? "Review" : "Reviews"}
            </p>
          </div>
          <div>
            <p className="font-mono text-base font-semibold text-foreground">
              {listing.views}
            </p>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              Listing Views
            </p>
          </div>
        </div>

        <Link
          href={`/listings?search=${encodeURIComponent(listing.category?.name ?? "")}`}
          className="mt-5 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-border bg-surface-low text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Browse More in {listing.category?.name ?? "Marketplace"}
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Safe Community Exchange Card */}
      <div className="rounded-2xl border border-border bg-surface-low p-5">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div>
            <h3 className="font-sans text-xs font-semibold text-foreground">
              Safe Community Exchange
            </h3>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              Inspect product condition carefully, review seller ratings, and
              complete payments strictly through AbarBazar&apos;s verified
              checkout flow.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
