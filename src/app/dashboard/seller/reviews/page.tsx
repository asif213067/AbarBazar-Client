"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertCircle, MessageSquare, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchSellerReviews } from "@/lib/api";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-[#CBD5E1]"
          }`}
        />
      ))}
    </div>
  );
}

export default function SellerReviewsPage() {
  const { user } = useCurrentUser();

  const reviewsQuery = useQuery({
    queryKey: ["seller-reviews", user?.id],
    queryFn: () => fetchSellerReviews(user!.id, 50),
    enabled: Boolean(user?.id),
  });

  const reviews = reviewsQuery.data?.reviews ?? [];
  const summary = reviewsQuery.data?.summary ?? {
    averageRating: 0,
    totalReviews: 0,
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Customer Reviews</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Verified feedback from buyers who completed orders from your shop.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
            Average Rating
          </p>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-3xl font-bold text-[#0F172A]">
              {summary.totalReviews > 0
                ? summary.averageRating.toFixed(1)
                : "0.0"}
            </span>
            <StarRating rating={Math.round(summary.averageRating)} />
          </div>
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-[#64748B]">
            Total Reviews
          </p>
          <p className="mt-2 text-3xl font-bold text-[#0F172A]">
            {summary.totalReviews}
          </p>
        </div>
      </div>

      {reviewsQuery.isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl border border-[#E2E8F0] bg-white"
            />
          ))}
        </div>
      ) : reviewsQuery.isError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-red-600" />
          <h2 className="mt-2 text-base font-semibold text-red-900">
            Unable to load reviews
          </h2>
          <p className="mt-1 text-sm text-red-700">
            {reviewsQuery.error instanceof Error
              ? reviewsQuery.error.message
              : "Something went wrong while fetching your reviews."}
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void reviewsQuery.refetch()}
            className="mt-4"
          >
            Try Again
          </Button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-10 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-[#94A3B8]" />
          <h2 className="mt-3 text-base font-semibold text-[#0F172A]">
            No reviews yet
          </h2>
          <p className="mt-1 text-sm text-[#475569]">
            Reviews will appear here once buyers complete orders and rate their
            experience.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const reviewerName = review.reviewer?.name ?? "Verified Buyer";
            return (
              <div
                key={review.id}
                className="rounded-2xl border border-[#E2E8F0] bg-white p-5"
              >
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#DCFCE7] text-sm font-semibold text-[#15803D]">
                      {reviewerName.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0F172A]">
                        {reviewerName}
                      </p>
                      <p className="text-xs text-[#64748B]">
                        {new Date(review.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <StarRating rating={review.rating} />
                </div>
                {review.comment ? (
                  <p className="mt-3 text-sm leading-relaxed text-[#334155]">
                    {review.comment}
                  </p>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
