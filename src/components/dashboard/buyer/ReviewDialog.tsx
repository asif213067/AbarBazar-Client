"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Star, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { createReview, deleteMyReview, updateMyReview } from "@/lib/buyer-api";
import type { ReviewItem } from "@/types/marketplace";

const reviewSchema = z.object({
  rating: z
    .number()
    .int("Please select a star rating")
    .min(1, "Please select a rating between 1 and 5 stars")
    .max(5, "Rating must be between 1 and 5 stars"),
  comment: z
    .string()
    .trim()
    .min(3, "Comment must be at least 3 characters")
    .max(1000, "Comment cannot exceed 1000 characters"),
});

export interface ReviewDialogProps {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  orderId?: string;
  initialReview?: ReviewItem | null;
  listingTitle?: string;
  sellerName?: string;
}

export function ReviewDialog({
  open,
  onClose,
  mode,
  orderId,
  initialReview,
  listingTitle,
  sellerName,
}: ReviewDialogProps) {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();

  const [rating, setRating] = useState<number>(initialReview?.rating ?? 5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [comment, setComment] = useState<string>(initialReview?.comment ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const mutation = useMutation({
    mutationFn: async (parsed: { rating: number; comment: string }) => {
      if (mode === "edit" && initialReview) {
        return updateMyReview(initialReview.id, parsed);
      }
      if (!orderId) {
        throw new Error("Order ID is required to submit a review.");
      }
      return createReview({
        orderId,
        rating: parsed.rating,
        comment: parsed.comment,
      });
    },
    onSuccess: () => {
      toast.success(
        mode === "edit"
          ? "Review updated successfully."
          : "Thank you! Your review has been submitted."
      );
      void queryClient.invalidateQueries({
        queryKey: ["buyer-reviews", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["buyer-orders", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["seller-reviews"],
      });
      onClose();
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : "Could not save your review.";
      setValidationError(msg);
      toast.error(msg);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!initialReview) {
        throw new Error("Review not found.");
      }
      return deleteMyReview(initialReview.id);
    },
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
      onClose();
    },
    onError: (err) => {
      const msg =
        err instanceof Error ? err.message : "Could not delete review.";
      setValidationError(msg);
      toast.error(msg);
    },
  });

  const isBusy = mutation.isPending || deleteMutation.isPending;

  if (!open) return null;

  const displayedRating = hoverRating || rating;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const parsed = reviewSchema.safeParse({ rating, comment });
    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ?? "Please check your review input."
      );
      return;
    }

    mutation.mutate(parsed.data);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isBusy) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3
              id="review-dialog-title"
              className="font-display text-xl text-foreground"
            >
              {mode === "edit" ? "Edit Your Review" : "Rate & Review Seller"}
            </h3>
            {listingTitle ? (
              <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                {listingTitle}
                {sellerName ? ` · ${sellerName}` : ""}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close review dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <span className="block text-xs font-semibold text-foreground">
              Rating *
            </span>
            <div className="mt-2 flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((starValue) => {
                const active = starValue <= displayedRating;
                return (
                  <button
                    key={starValue}
                    type="button"
                    onMouseEnter={() => setHoverRating(starValue)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(starValue)}
                    aria-label={`Rate ${starValue} out of 5 stars`}
                    className="rounded-md p-1 transition-transform hover:scale-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  >
                    <Star
                      className={`h-7 w-7 transition-colors ${
                        active
                          ? "fill-amber-400 text-amber-400"
                          : "text-border"
                      }`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs font-medium text-muted-foreground">
                {displayedRating} / 5
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="review-comment"
              className="block text-xs font-semibold text-foreground"
            >
              Your Review *
            </label>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with the item condition, communication, and delivery..."
              className="mt-1.5 w-full rounded-xl border border-border bg-surface-low px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
            <div className="mt-1 flex items-center justify-between text-[11px] text-muted-foreground">
              <span>Minimum 3 characters</span>
              <span>{comment.trim().length} / 1000</span>
            </div>
          </div>

          {validationError ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
              {validationError}
            </p>
          ) : null}

          {mode === "edit" && initialReview && confirmingDelete ? (
            <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3.5">
              <p className="text-xs font-medium text-destructive">
                Are you sure you want to permanently delete this review?
              </p>
              <div className="mt-3 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setConfirmingDelete(false)}
                  disabled={isBusy}
                >
                  Keep Review
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => deleteMutation.mutate()}
                  className="gap-1.5 bg-destructive text-white hover:bg-destructive/90"
                >
                  {deleteMutation.isPending ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Confirm Delete
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {mode === "edit" && initialReview ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={isBusy}
                  onClick={() => setConfirmingDelete(true)}
                  className="gap-1.5 border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Review
                </Button>
              ) : (
                <span />
              )}

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClose}
                  disabled={isBusy}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isBusy}
                  className="gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  {mutation.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Star className="h-4 w-4" />
                  )}
                  {mode === "edit" ? "Update Review" : "Submit Review"}
                </Button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
