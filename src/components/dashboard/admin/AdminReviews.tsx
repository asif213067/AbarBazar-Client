"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Eye,
  Loader2,
  MessageSquare,
  RefreshCw,
  Star,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { deleteAdminReview, fetchAdminReviews } from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import {
  formatAdminDate,
  formatNumber,
  shortId,
  type AdminReview,
  type AdminReviewsParams,
} from "@/types/admin";
import { AdminAvatar } from "./AdminAvatar";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminStarRating } from "./AdminStarRating";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import { ReviewDetailsDialog } from "./ReviewDetailsDialog";

const PAGE_SIZE = 10;

export function AdminReviews() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [selectedReview, setSelectedReview] = useState<AdminReview | null>(
    null
  );
  const [deleteTarget, setDeleteTarget] = useState<AdminReview | null>(null);

  const params: AdminReviewsParams = {
    page,
    limit: PAGE_SIZE,
  };

  const reviewsQuery = useQuery({
    queryKey: adminKeys.reviews.list(params),
    queryFn: () => fetchAdminReviews(params),
    placeholderData: keepPreviousData,
  });

  const deleteMutation = useMutation({
    mutationFn: (reviewId: string) => deleteAdminReview(reviewId),
  });

  const reviews = reviewsQuery.data?.reviews ?? [];
  const summary = reviewsQuery.data?.summary ?? {
    averageRating: 0,
    totalReviews: 0,
  };
  const meta = reviewsQuery.data?.meta;

  const requestDelete = (review: AdminReview) => {
    setSelectedReview(null);
    setDeleteTarget(review);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    await deleteMutation.mutateAsync(target.id);
    if (reviews.length === 1 && page > 1) {
      setPage(page - 1);
    }
    await invalidateAdminQueries(queryClient);
    toast.success("Review permanently deleted.");
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Review Moderation"
        description="Inspect buyer reviews and remove content that violates marketplace standards. Reviews are listed newest first. Moderation supports permanent deletion only — there are no search filters, flags, or restore actions."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void reviewsQuery.refetch()}
            disabled={reviewsQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                reviewsQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:max-w-2xl">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Total reviews
            </p>
            <p className="mt-1 font-mono text-2xl font-semibold text-foreground">
              {reviewsQuery.isLoading
                ? "—"
                : formatNumber(summary.totalReviews)}
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container text-secondary">
            <MessageSquare className="h-5 w-5" />
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-card p-5">
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Average rating
            </p>
            <div className="mt-1 flex items-center gap-2">
              <p className="font-mono text-2xl font-semibold text-foreground">
                {reviewsQuery.isLoading
                  ? "—"
                  : summary.totalReviews > 0
                    ? summary.averageRating.toFixed(2)
                    : "—"}
              </p>
              {!reviewsQuery.isLoading && summary.totalReviews > 0 ? (
                <AdminStarRating rating={summary.averageRating} size="md" />
              ) : null}
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Out of 5 stars across all reviews
            </p>
          </div>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-container text-tertiary">
            <Star className="h-5 w-5 fill-tertiary" />
          </span>
        </div>
      </section>

      {reviewsQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading reviews" />
      ) : reviewsQuery.isError ? (
        <AdminErrorState
          title="Unable to load reviews"
          message={
            reviewsQuery.error instanceof Error
              ? reviewsQuery.error.message
              : "Something went wrong while fetching reviews."
          }
          onRetry={() => void reviewsQuery.refetch()}
          isRetrying={reviewsQuery.isFetching}
        />
      ) : reviews.length === 0 ? (
        <AdminEmptyState
          icon={Star}
          title="No reviews to moderate"
          description="Buyer reviews will appear here after delivered orders are rated. There are currently no reviews in AbarBazar."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {reviews.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? summary.totalReviews}
              </span>{" "}
              reviews
            </span>
            {reviewsQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Reviewer</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Comment</th>
                  <th className="px-4 py-3">Listing / Order</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {reviews.map((review) => {
                  const reviewerName =
                    review.reviewer?.name || "Verified Buyer";
                  return (
                    <tr
                      key={review.id}
                      className="align-middle transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <AdminAvatar
                            name={reviewerName}
                            email=""
                            image={review.reviewer?.profileImage}
                          />
                          <div className="min-w-0">
                            <p className="max-w-[150px] truncate text-sm font-semibold text-foreground">
                              {reviewerName}
                            </p>
                            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                              Review #{shortId(review.id)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <AdminStarRating rating={review.rating} />
                          <span className="font-mono text-xs font-semibold text-foreground">
                            {review.rating.toFixed(1)}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {review.comment ? (
                          <p className="line-clamp-2 max-w-[300px] text-xs leading-5 text-foreground">
                            {review.comment}
                          </p>
                        ) : (
                          <span className="text-xs italic text-muted-foreground">
                            No comment
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-mono text-[11px] text-foreground">
                          Listing #{shortId(review.listingId)}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
                          Order #{shortId(review.orderId)}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {formatAdminDate(review.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedReview(review)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => requestDelete(review)}
                            className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? summary.totalReviews}
            itemLabel="reviews"
            onPageChange={setPage}
            disabled={reviewsQuery.isFetching}
          />
        </div>
      )}

      <ReviewDetailsDialog
        review={selectedReview}
        onClose={() => setSelectedReview(null)}
        onDelete={requestDelete}
      />

      {deleteTarget ? (
        <ConfirmActionDialog
          open
          onClose={() => setDeleteTarget(null)}
          title="Delete review permanently?"
          description={`This ${deleteTarget.rating}-star review by ${
            deleteTarget.reviewer?.name || "a verified buyer"
          } will be permanently deleted and removed from the listing's seller rating. This cannot be undone.`}
          confirmLabel="Delete Review"
          tone="destructive"
          onConfirm={handleDelete}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center gap-2">
              <AdminStarRating rating={deleteTarget.rating} />
              <span className="font-mono font-semibold text-foreground">
                {deleteTarget.rating.toFixed(1)}
              </span>
              <span className="text-muted-foreground">
                · #{shortId(deleteTarget.id)}
              </span>
            </div>
            {deleteTarget.comment ? (
              <p className="mt-2 line-clamp-3 text-muted-foreground">
                &ldquo;{deleteTarget.comment}&rdquo;
              </p>
            ) : (
              <p className="mt-2 italic text-muted-foreground">
                No comment was provided.
              </p>
            )}
          </div>
        </ConfirmActionDialog>
      ) : null}
    </div>
  );
}
