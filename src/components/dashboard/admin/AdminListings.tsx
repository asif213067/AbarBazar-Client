"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Ban,
  CheckCircle2,
  Eye,
  Loader2,
  Pencil,
  RefreshCw,
  RotateCcw,
  Star,
  Tag,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { ListingForm } from "@/components/dashboard/seller/ListingForm";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  approveAdminListing,
  featureAdminListing,
  fetchAdminCategories,
  fetchAdminListings,
  rejectAdminListing,
  removeAdminListing,
  restoreAdminListing,
  updateAdminListing,
} from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import {
  ADMIN_LISTING_SORT_OPTIONS,
  ADMIN_LISTING_STATUS_OPTIONS,
  formatAdminDate,
  formatAdminListingStatus,
  formatNumber,
  getAdminListingStatusTone,
  type AdminListing,
  type AdminListingsParams,
} from "@/types/admin";
import type { ListingSortOption, ListingStatus } from "@/types/marketplace";
import type { CreateListingPayload } from "@/types/seller";
import { AdminBadge } from "./AdminBadge";
import { AdminFormField, adminSelectClass } from "./AdminFormField";
import { AdminModal } from "./AdminModal";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminReasonDialog } from "./AdminReasonDialog";
import { AdminSearchInput } from "./AdminSearchInput";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import { ListingDetailsDialog } from "./ListingDetailsDialog";

const PAGE_SIZE = 10;
const FALLBACK_IMAGE = "/images/homepage-banner.png";

type FeaturedFilter = "all" | "featured" | "regular";

type ListingConfirmAction = {
  type: "approve" | "feature" | "unfeature" | "restore";
  listing: AdminListing;
};

type ListingMutationAction =
  | { type: "approve"; listing: AdminListing }
  | { type: "reject"; listing: AdminListing; reason?: string }
  | { type: "remove"; listing: AdminListing; reason: string }
  | { type: "restore"; listing: AdminListing }
  | { type: "feature"; listing: AdminListing; isFeatured: boolean };

function getConfirmCopy(action: ListingConfirmAction) {
  const title = action.listing.title;
  if (action.type === "approve") {
    return {
      title: "Approve listing?",
      description: `"${title}" will be approved and become publicly visible in the marketplace. The seller will receive an in-app notification.`,
      confirmLabel: "Approve Listing",
      tone: "primary" as const,
    };
  }
  if (action.type === "restore") {
    return {
      title: "Restore listing?",
      description: `"${title}" will be restored to Pending status for admin approval before going live again. The original removal reason and history will be preserved.`,
      confirmLabel: "Restore Listing",
      tone: "primary" as const,
    };
  }
  if (action.type === "feature") {
    return {
      title: "Feature this listing?",
      description: `"${title}" will be promoted as a featured listing in the marketplace.`,
      confirmLabel: "Feature Listing",
      tone: "primary" as const,
    };
  }
  return {
    title: "Remove featured status?",
    description: `"${title}" will no longer be promoted as a featured listing.`,
    confirmLabel: "Remove Featured",
    tone: "primary" as const,
  };
}

export function AdminListings() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [status, setStatus] = useState<"all" | ListingStatus>(() => {
    const param = searchParams.get("status");
    return param &&
      ADMIN_LISTING_STATUS_OPTIONS.some((option) => option.value === param)
      ? (param as ListingStatus)
      : "all";
  });
  const [category, setCategory] = useState("all");
  const [featured, setFeatured] = useState<FeaturedFilter>("all");
  const [sort, setSort] = useState<ListingSortOption>("newest");
  const [page, setPage] = useState(1);
  const [selectedListing, setSelectedListing] = useState<AdminListing | null>(
    null
  );
  const [editingListing, setEditingListing] = useState<AdminListing | null>(
    null
  );
  const [confirmAction, setConfirmAction] =
    useState<ListingConfirmAction | null>(null);
  const [rejectTarget, setRejectTarget] = useState<AdminListing | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AdminListing | null>(null);

  const params: AdminListingsParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    category: category === "all" ? undefined : category,
    status: status === "all" ? undefined : status,
    isFeatured:
      featured === "all" ? undefined : featured === "featured",
    sort,
  };

  const listingsQuery = useQuery({
    queryKey: adminKeys.listings.list(params),
    queryFn: () => fetchAdminListings(params),
    placeholderData: keepPreviousData,
  });

  const categoriesQuery = useQuery({
    queryKey: adminKeys.categories.list({}),
    queryFn: () => fetchAdminCategories(),
  });

  const actionMutation = useMutation({
    mutationFn: async (action: ListingMutationAction) => {
      if (action.type === "approve") {
        return approveAdminListing(action.listing.id);
      }
      if (action.type === "reject") {
        return rejectAdminListing(action.listing.id, action.reason);
      }
      if (action.type === "remove") {
        return removeAdminListing(action.listing.id, action.reason);
      }
      if (action.type === "restore") {
        return restoreAdminListing(action.listing.id);
      }
      return featureAdminListing(action.listing.id, action.isFeatured);
    },
  });

  const listings = listingsQuery.data?.listings ?? [];
  const meta = listingsQuery.data?.meta;
  const categories = categoriesQuery.data ?? [];

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const action: ListingMutationAction =
      confirmAction.type === "approve"
        ? { type: "approve", listing: confirmAction.listing }
        : confirmAction.type === "restore"
          ? { type: "restore", listing: confirmAction.listing }
          : {
              type: "feature",
              listing: confirmAction.listing,
              isFeatured: confirmAction.type === "feature",
            };

    await actionMutation.mutateAsync(action);
    await invalidateAdminQueries(queryClient);
    toast.success(
      action.type === "approve"
        ? "Listing approved and published."
        : action.type === "restore"
          ? "Listing restored to pending review. The seller has been notified."
          : action.type === "feature" && action.isFeatured
            ? "Listing marked as featured."
            : "Listing removed from featured."
    );
    setConfirmAction(null);
  };

  const handleReject = async (reason: string | undefined) => {
    if (!rejectTarget) return;
    await actionMutation.mutateAsync({
      type: "reject",
      listing: rejectTarget,
      reason,
    });
    await invalidateAdminQueries(queryClient);
    toast.success("Listing rejected. The seller has been notified.");
    setRejectTarget(null);
  };

  const handleRemove = async (reason: string | undefined) => {
    if (!removeTarget || !reason) return;
    await actionMutation.mutateAsync({
      type: "remove",
      listing: removeTarget,
      reason,
    });
    await invalidateAdminQueries(queryClient);
    toast.success("Listing removed from the marketplace. The seller has been notified.");
    setRemoveTarget(null);
  };

  const requestEdit = (listing: AdminListing) => {
    setSelectedListing(null);
    setEditingListing(listing);
  };

  const handleSaveEdit = async (payload: CreateListingPayload) => {
    if (!editingListing) return;
    await updateAdminListing(editingListing.id, payload);
    await invalidateAdminQueries(queryClient);
    toast.success("Listing updated successfully.");
    setEditingListing(null);
  };

  const requestApprove = (listing: AdminListing) => {
    setSelectedListing(null);
    setConfirmAction({ type: "approve", listing });
  };

  const requestReject = (listing: AdminListing) => {
    setSelectedListing(null);
    setRejectTarget(listing);
  };

  const requestRemove = (listing: AdminListing) => {
    setSelectedListing(null);
    setRemoveTarget(listing);
  };

  const requestRestore = (listing: AdminListing) => {
    setSelectedListing(null);
    setConfirmAction({ type: "restore", listing });
  };

  const requestToggleFeatured = (listing: AdminListing) => {
    setSelectedListing(null);
    setConfirmAction({
      type: listing.isFeatured ? "unfeature" : "feature",
      listing,
    });
  };

  const confirmCopy = confirmAction ? getConfirmCopy(confirmAction) : null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Listing Management"
        description="Moderate seller submissions, approve or reject pending listings with feedback, and curate featured marketplace inventory. Rejecting and approval decisions notify the seller."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void listingsQuery.refetch()}
            disabled={listingsQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                listingsQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))]">
          <AdminFormField label="Search listings" htmlFor="admin-listings-search">
            <AdminSearchInput
              id="admin-listings-search"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search by title or description..."
              ariaLabel="Search listings by title or description"
            />
          </AdminFormField>

          <AdminFormField label="Status" htmlFor="admin-listings-status">
            <select
              id="admin-listings-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as "all" | ListingStatus);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All statuses</option>
              {ADMIN_LISTING_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Category" htmlFor="admin-listings-category">
            <select
              id="admin-listings-category"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                  {item.isActive ? "" : " (inactive)"}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Featured" htmlFor="admin-listings-featured">
            <select
              id="admin-listings-featured"
              value={featured}
              onChange={(event) => {
                setFeatured(event.target.value as FeaturedFilter);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All listings</option>
              <option value="featured">Featured only</option>
              <option value="regular">Not featured</option>
            </select>
          </AdminFormField>

          <AdminFormField label="Sort by" htmlFor="admin-listings-sort">
            <select
              id="admin-listings-sort"
              value={sort}
              onChange={(event) => {
                setSort(event.target.value as ListingSortOption);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              {ADMIN_LISTING_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>
        </div>
      </div>

      {listingsQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading listings" />
      ) : listingsQuery.isError ? (
        <AdminErrorState
          title="Unable to load listings"
          message={
            listingsQuery.error instanceof Error
              ? listingsQuery.error.message
              : "Something went wrong while fetching listings."
          }
          onRetry={() => void listingsQuery.refetch()}
          isRetrying={listingsQuery.isFetching}
        />
      ) : listings.length === 0 ? (
        <AdminEmptyState
          icon={Tag}
          title="No listings found"
          description="No listings match the current filters. Try clearing the search, status, category, or featured filters."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {listings.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? 0}
              </span>{" "}
              listings
            </span>
            {listingsQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[1080px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Listing</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Views</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {listings.map((listing) => {
                  const isSold = listing.status === "sold";
                  const isPending = listing.status === "pending";
                  const isApproved =
                    listing.status === "approved" ||
                    listing.status === "active";
                  const isRejected = listing.status === "rejected";
                  const isRemoved = listing.status === "removed";
                  const canApprove = isPending || isRejected;
                  const canReject = isPending || isApproved;
                  const canRemove = isApproved;
                  const canRestore = isRemoved;
                  const showFeatureButton =
                    !isSold && !isRemoved && (isApproved || listing.isFeatured);
                  return (
                    <tr
                      key={listing.id}
                      className="align-middle transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-surface-low">
                            <MarketplaceImage
                              src={
                                listing.images?.[0]?.url || FALLBACK_IMAGE
                              }
                              alt={listing.title}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-[230px] truncate text-sm font-semibold text-foreground">
                              {listing.title}
                            </p>
                            <p className="mt-0.5 max-w-[220px] truncate text-xs text-muted-foreground">
                              {listing.location || "No location"} ·{" "}
                              {formatConditionLabel(listing.condition)}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted-foreground">
                              {formatAdminDate(listing.createdAt)}
                            </p>
                            {isRemoved && listing.removalReason ? (
                              <p
                                title={listing.removalReason}
                                className="mt-1 max-w-[240px] truncate text-[11px] font-medium text-destructive"
                              >
                                Removed: {listing.removalReason}
                              </p>
                            ) : null}
                            {isRemoved && listing.removedAt ? (
                              <p className="mt-0.5 text-[10px] text-muted-foreground">
                                Removed {formatAdminDate(listing.removedAt)}
                                {listing.removedBy
                                  ? ` · Admin ${listing.removedBy.slice(-6)}`
                                  : ""}
                              </p>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-muted-foreground">
                        {listing.category?.name || "Uncategorized"}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[150px] truncate text-xs font-medium text-foreground">
                          {listing.seller?.businessName ||
                            listing.seller?.name ||
                            "Unavailable"}
                        </p>
                        {listing.seller?.businessName &&
                        listing.seller?.name ? (
                          <p className="mt-0.5 max-w-[150px] truncate text-[11px] text-muted-foreground">
                            {listing.seller.name}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs font-semibold tabular-nums text-foreground">
                        {formatBDT(listing.price)}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminBadge
                          tone={getAdminListingStatusTone(listing.status)}
                        >
                          {formatAdminListingStatus(listing.status)}
                        </AdminBadge>
                      </td>
                      <td className="px-4 py-3.5">
                        {listing.isFeatured ? (
                          <AdminBadge tone="featured">
                            <Star className="h-3 w-3 fill-tertiary" />
                            Featured
                          </AdminBadge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            No
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 font-mono text-xs tabular-nums text-muted-foreground">
                        {formatNumber(listing.views)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedListing(listing)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>

                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => requestEdit(listing)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </Button>

                          {canApprove ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => requestApprove(listing)}
                              className="h-8 gap-1.5 px-2.5 text-xs"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                          ) : null}

                          {canReject ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => requestReject(listing)}
                              className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          ) : null}

                          {canRemove ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => requestRemove(listing)}
                              className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                            >
                              <Ban className="h-3.5 w-3.5" />
                              Remove
                            </Button>
                          ) : null}

                          {canRestore ? (
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => requestRestore(listing)}
                              className="h-8 gap-1.5 px-2.5 text-xs"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Restore
                            </Button>
                          ) : null}

                          {showFeatureButton ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => requestToggleFeatured(listing)}
                              className="h-8 gap-1.5 border-tertiary/35 px-2.5 text-xs text-tertiary hover:bg-tertiary-container/40"
                            >
                              <Star
                                className={`h-3.5 w-3.5 ${
                                  listing.isFeatured ? "fill-tertiary" : ""
                                }`}
                              />
                              {listing.isFeatured ? "Unfeature" : "Feature"}
                            </Button>
                          ) : null}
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
            total={meta?.total ?? 0}
            itemLabel="listings"
            onPageChange={setPage}
            disabled={listingsQuery.isFetching}
          />
        </div>
      )}

      <ListingDetailsDialog
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
        onEdit={requestEdit}
        onApprove={requestApprove}
        onReject={requestReject}
        onRemove={requestRemove}
        onRestore={requestRestore}
        onToggleFeatured={requestToggleFeatured}
      />

      {editingListing ? (
        <AdminModal
          open
          onClose={() => setEditingListing(null)}
          title="Edit listing"
          description="Update listing details without changing its moderation status or existing order history."
          className="sm:max-w-3xl"
        >
          <ListingForm
            key={`admin-edit-${editingListing.id}`}
            mode="edit"
            variant="embedded"
            existingListing={editingListing}
            submitLabel="Save Listing"
            noticeMessage={
              editingListing.status === "rejected"
                ? "Editing this rejected listing keeps its status as Rejected until you explicitly approve it."
                : editingListing.status === "sold"
                  ? "Editing this sold listing updates its details only and does not reactivate it or alter existing orders."
                  : "Editing this listing saves the updated details without changing its current moderation status."
            }
            onSubmitOverride={handleSaveEdit}
            onCancel={() => setEditingListing(null)}
          />
        </AdminModal>
      ) : null}

      {confirmAction && confirmCopy ? (
        <ConfirmActionDialog
          open
          onClose={() => setConfirmAction(null)}
          title={confirmCopy.title}
          description={confirmCopy.description}
          confirmLabel={confirmCopy.confirmLabel}
          tone={confirmCopy.tone}
          onConfirm={handleConfirmAction}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-container">
                <MarketplaceImage
                  src={
                    confirmAction.listing.images?.[0]?.url || FALLBACK_IMAGE
                  }
                  alt={confirmAction.listing.title}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {confirmAction.listing.title}
                </p>
                <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                  {formatBDT(confirmAction.listing.price)}
                </p>
              </div>
            </div>
          </div>
        </ConfirmActionDialog>
      ) : null}

      {rejectTarget ? (
        <AdminReasonDialog
          open
          onClose={() => setRejectTarget(null)}
          title="Reject listing?"
          description={`"${rejectTarget.title}" will be marked as rejected and will not be visible in the marketplace. The seller can review the feedback and resubmit.`}
          reasonLabel="Rejection reason (optional)"
          placeholder="Explain what needs to be changed before resubmitting..."
          confirmLabel="Reject Listing"
          tone="destructive"
          onConfirm={handleReject}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-container">
                <MarketplaceImage
                  src={rejectTarget.images?.[0]?.url || FALLBACK_IMAGE}
                  alt={rejectTarget.title}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {rejectTarget.title}
                </p>
                <p className="mt-0.5 truncate text-muted-foreground">
                  {rejectTarget.seller?.businessName ||
                    rejectTarget.seller?.name ||
                    "Unknown seller"}{" "}
                  · {formatBDT(rejectTarget.price)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-muted-foreground">
              If you provide a reason, it is stored on the listing and included
              in the seller&apos;s in-app notification.
            </p>
          </div>
        </AdminReasonDialog>
      ) : null}
      {removeTarget ? (
        <AdminReasonDialog
          open
          onClose={() => setRemoveTarget(null)}
          title="Remove listing from marketplace?"
          description={`"${removeTarget.title}" will be hidden from all public pages, search results, and checkout. Historical orders, payments, and reviews are preserved, and the seller will be notified.`}
          reasonLabel="Removal reason"
          placeholder="Explain why this listing is being removed (e.g., policy violation, duplicate, prohibited item)..."
          required
          minLength={5}
          confirmLabel="Remove Listing"
          tone="destructive"
          onConfirm={handleRemove}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center gap-3">
              <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-surface-container">
                <MarketplaceImage
                  src={removeTarget.images?.[0]?.url || FALLBACK_IMAGE}
                  alt={removeTarget.title}
                  fill
                  sizes="48px"
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {removeTarget.title}
                </p>
                <p className="mt-0.5 truncate text-muted-foreground">
                  {removeTarget.seller?.businessName ||
                    removeTarget.seller?.name ||
                    "Unknown seller"}{" "}
                  · {formatBDT(removeTarget.price)}
                </p>
              </div>
            </div>
            <p className="mt-2 text-muted-foreground">
              The removal reason is saved for audit history and sent to the
              seller via in-app notification. This does not suspend the seller.
            </p>
          </div>
        </AdminReasonDialog>
      ) : null}
    </div>
  );
}
