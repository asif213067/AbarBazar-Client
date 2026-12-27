"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatAdminDateTime,
  shortId,
  type AdminReview,
} from "@/types/admin";
import { AdminAvatar } from "./AdminAvatar";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";
import { AdminStarRating } from "./AdminStarRating";

export function ReviewDetailsDialog({
  review,
  onClose,
  onDelete,
}: {
  review: AdminReview | null;
  onClose: () => void;
  onDelete: (review: AdminReview) => void;
}) {
  if (!review) return null;

  const reviewerName = review.reviewer?.name || "Verified Buyer";

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Review details"
      description="Inspect the full rating and comment before taking moderation action."
      className="sm:max-w-2xl"
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-10 px-4 text-sm"
          >
            Close
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={() => onDelete(review)}
            className="h-10 gap-1.5 px-4 text-sm font-semibold"
          >
            <Trash2 className="h-4 w-4" />
            Delete Review
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        <div className="rounded-xl border border-border bg-surface-low p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <AdminAvatar
                name={reviewerName}
                email=""
                image={review.reviewer?.profileImage}
                size="md"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {reviewerName}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatAdminDateTime(review.createdAt)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <AdminStarRating rating={review.rating} size="md" />
              <span className="font-mono text-sm font-semibold text-foreground">
                {review.rating.toFixed(1)}
              </span>
            </div>
          </div>

          <div className="mt-4 border-t border-border/70 pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Comment
            </p>
            {review.comment ? (
              <p className="mt-1.5 whitespace-pre-wrap text-sm leading-6 text-foreground">
                {review.comment}
              </p>
            ) : (
              <p className="mt-1.5 text-sm italic text-muted-foreground">
                No comment was provided.
              </p>
            )}
          </div>
        </div>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Review record
          </h3>
          <AdminDetailGrid>
            <AdminDetailItem label="Review ID">
              <span className="break-all font-mono text-xs">
                {review.id}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Order ID">
              <span className="break-all font-mono text-xs">
                {review.orderId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Listing ID">
              <span className="break-all font-mono text-xs">
                {review.listingId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Seller ID">
              <span className="break-all font-mono text-xs">
                {review.sellerId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Reviewer ID">
              <span className="break-all font-mono text-xs">
                {review.reviewerId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Review reference">
              <span className="font-mono text-xs">
                #{shortId(review.id)}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Created">
              {formatAdminDateTime(review.createdAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Last updated">
              {formatAdminDateTime(review.updatedAt)}
            </AdminDetailItem>
          </AdminDetailGrid>
        </section>

        <p className="rounded-lg border border-destructive/20 bg-destructive/5 px-3 py-2.5 text-[11px] leading-5 text-destructive">
          Deleting a review is permanent. AbarBazar does not provide review
          restore or soft-delete actions.
        </p>
      </div>
    </AdminModal>
  );
}
