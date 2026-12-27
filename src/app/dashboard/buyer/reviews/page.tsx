"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2, Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ReviewDialog } from "@/components/dashboard/buyer/ReviewDialog";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { deleteMyReview, fetchMyReviews } from "@/lib/buyer-api";
import type { ReviewItem } from "@/types/marketplace";

export default function BuyerReviewsPage() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [editingReview, setEditingReview] = useState<ReviewItem | null>(null);

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["buyer-reviews", user?.id],
    queryFn: () => fetchMyReviews(1, 50),
    enabled: Boolean(user?.id),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMyReview,
    onSuccess: () => {
      toast.success("Review deleted.");
      void queryClient.invalidateQueries({
        queryKey: ["buyer-reviews", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["buyer-orders", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["seller-reviews"],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not delete review."
      );
    },
  });

  const reviews = data?.reviews ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">My Reviews</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage the reviews you have written for delivered orders.
        </p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 animate-pulse rounded-2xl border border-border bg-card"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Failed to load your reviews
          </p>
          <button
            type="button"
            onClick={() => void refetch()}
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Try Again
          </button>
        </div>
      ) : reviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card p-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <Star className="h-6 w-6" />
          </span>
          <p className="mt-3 text-sm font-semibold text-foreground">
            No reviews submitted yet
          </p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Once an order is marked delivered, you can share your experience
            with the seller.
          </p>
          <Link
            href="/dashboard/buyer/orders"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
          >
            View My Orders
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => {
            const isDeleting =
              deleteMutation.isPending &&
              deleteMutation.variables === review.id;
            return (
              <article
                key={review.id}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-border"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {new Date(review.createdAt).toLocaleDateString("en-BD", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/listings/${review.listingId}`}
                      className="inline-flex h-8 items-center rounded-lg border border-border bg-surface-low px-3 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
                    >
                      View Listing
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEditingReview(review)}
                      aria-label="Edit review"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-card px-2.5 text-xs font-medium text-foreground hover:border-primary hover:text-primary"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => deleteMutation.mutate(review.id)}
                      aria-label="Delete review"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-destructive/30 px-2.5 text-xs font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      Delete
                    </button>
                  </div>
                </div>
                <p className="mt-3 text-sm leading-6 text-foreground">
                  {review.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {editingReview ? (
        <ReviewDialog
          key={`edit-review-${editingReview.id}`}
          open
          onClose={() => setEditingReview(null)}
          mode="edit"
          initialReview={editingReview}
        />
      ) : null}
    </div>
  );
}
