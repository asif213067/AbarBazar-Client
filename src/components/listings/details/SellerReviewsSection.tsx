import { Star } from "lucide-react";
import type { RatingSummary, ReviewItem } from "@/types/marketplace";

interface SellerReviewsSectionProps {
  reviews: ReviewItem[];
  summary: RatingSummary;
}

export function SellerReviewsSection({
  reviews,
  summary,
}: SellerReviewsSectionProps) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-4">
        <h2 className="font-sans text-base font-semibold text-foreground">
          Seller Reviews &amp; Ratings
        </h2>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-low px-3 py-1 text-xs font-medium text-foreground">
          <Star className="h-3.5 w-3.5 fill-warning text-warning" />
          <span className="font-mono font-semibold">
            {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
          </span>
          <span className="text-muted-foreground">
            ({summary.totalReviews}{" "}
            {summary.totalReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          No buyer reviews for this seller yet.
        </p>
      ) : (
        <div className="mt-4 divide-y divide-border/60">
          {reviews.map((review) => (
            <article key={review.id} className="py-4 first:pt-1 last:pb-1">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {review.reviewer?.name || "Verified Buyer"}
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    {new Date(review.createdAt).toLocaleDateString("en-BD", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div
                  aria-label={`${review.rating} out of 5 stars`}
                  className="flex items-center gap-0.5"
                >
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 ${
                        i < review.rating
                          ? "fill-warning text-warning"
                          : "text-border"
                      }`}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {review.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
