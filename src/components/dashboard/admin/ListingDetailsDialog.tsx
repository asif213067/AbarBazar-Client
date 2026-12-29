"use client";

import { useState } from "react";
import {
  Ban,
  CheckCircle2,
  Eye,
  MapPin,
  Pencil,
  RotateCcw,
  Star,
  XCircle,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import {
  formatAdminDateTime,
  formatAdminListingStatus,
  formatNumber,
  getAdminListingStatusTone,
  shortId,
  type AdminListing,
} from "@/types/admin";
import { AdminAvatar } from "./AdminAvatar";
import { AdminBadge } from "./AdminBadge";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";

const FALLBACK_IMAGE = "/images/homepage-banner.png";

export function ListingDetailsDialog({
  listing,
  onClose,
  onEdit,
  onApprove,
  onReject,
  onRemove,
  onRestore,
  onToggleFeatured,
}: {
  listing: AdminListing | null;
  onClose: () => void;
  onEdit: (listing: AdminListing) => void;
  onApprove: (listing: AdminListing) => void;
  onReject: (listing: AdminListing) => void;
  onRemove: (listing: AdminListing) => void;
  onRestore: (listing: AdminListing) => void;
  onToggleFeatured: (listing: AdminListing) => void;
}) {
  if (!listing) return null;
  return (
    <ListingDetailsContent
      key={listing.id}
      listing={listing}
      onClose={onClose}
      onEdit={onEdit}
      onApprove={onApprove}
      onReject={onReject}
      onRemove={onRemove}
      onRestore={onRestore}
      onToggleFeatured={onToggleFeatured}
    />
  );
}

function ListingDetailsContent({
  listing,
  onClose,
  onEdit,
  onApprove,
  onReject,
  onRemove,
  onRestore,
  onToggleFeatured,
}: {
  listing: AdminListing;
  onClose: () => void;
  onEdit: (listing: AdminListing) => void;
  onApprove: (listing: AdminListing) => void;
  onReject: (listing: AdminListing) => void;
  onRemove: (listing: AdminListing) => void;
  onRestore: (listing: AdminListing) => void;
  onToggleFeatured: (listing: AdminListing) => void;
}) {
  const [activeImage, setActiveImage] = useState(0);
  const images = listing.images ?? [];
  const activeImageUrl = images[activeImage]?.url || FALLBACK_IMAGE;
  const isSold = listing.status === "sold";
  const isPending = listing.status === "pending";
  const isApproved =
    listing.status === "approved" || listing.status === "active";
  const isRejected = listing.status === "rejected";
  const isRemoved = listing.status === "removed";
  const canApprove = isPending || isRejected;
  const canReject = isPending || isApproved;
  const canRemove = isApproved;
  const canRestore = isRemoved;
  const canToggleFeatured = !isSold && !isRemoved && (isApproved || listing.isFeatured);

  const footer = (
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
        variant="outline"
        onClick={() => onEdit(listing)}
        className="h-10 gap-1.5 px-4 text-sm font-semibold"
      >
        <Pencil className="h-4 w-4" />
        Edit Listing
      </Button>
      {canToggleFeatured ? (
        <Button
          type="button"
          variant="outline"
          onClick={() => onToggleFeatured(listing)}
          className="h-10 gap-1.5 border-tertiary/40 px-4 text-sm font-semibold text-tertiary hover:bg-tertiary-container/40"
        >
          <Star
            className={`h-4 w-4 ${listing.isFeatured ? "fill-tertiary" : ""}`}
          />
          {listing.isFeatured ? "Unfeature" : "Feature"}
        </Button>
      ) : null}
      {canRestore ? (
        <Button
          type="button"
          onClick={() => onRestore(listing)}
          className="h-10 gap-1.5 px-4 text-sm font-semibold"
        >
          <RotateCcw className="h-4 w-4" />
          Restore Listing
        </Button>
      ) : null}
      {canRemove ? (
        <Button
          type="button"
          variant="destructive"
          onClick={() => onRemove(listing)}
          className="h-10 gap-1.5 px-4 text-sm font-semibold"
        >
          <Ban className="h-4 w-4" />
          Remove Listing
        </Button>
      ) : null}
      {canReject ? (
        <Button
          type="button"
          variant="destructive"
          onClick={() => onReject(listing)}
          className="h-10 gap-1.5 px-4 text-sm font-semibold"
        >
          <XCircle className="h-4 w-4" />
          Reject Listing
        </Button>
      ) : null}
      {canApprove ? (
        <Button
          type="button"
          onClick={() => onApprove(listing)}
          className="h-10 gap-1.5 px-4 text-sm font-semibold"
        >
          <CheckCircle2 className="h-4 w-4" />
          Approve Listing
        </Button>
      ) : null}
    </>
  );

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Listing details"
      description="Review listing content, seller information, and moderation history."
      className="sm:max-w-3xl"
      footer={footer}
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-border bg-surface-low">
              <MarketplaceImage
                src={activeImageUrl}
                alt={listing.title}
                fill
                sizes="(max-width: 640px) 100vw, 260px"
                className="object-cover"
              />
              {listing.isFeatured ? (
                <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2.5 py-0.5 text-[10px] font-semibold text-tertiary shadow-sm">
                  <Star className="h-3 w-3 fill-tertiary" />
                  Featured
                </span>
              ) : null}
            </div>
            {images.length > 1 ? (
              <div className="mt-2.5 flex gap-2 overflow-x-auto pb-1">
                {images.map((image, index) => (
                  <button
                    key={`${image.url}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View image ${index + 1} of ${images.length}`}
                    aria-pressed={index === activeImage}
                    className={`relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-colors ${
                      index === activeImage
                        ? "border-primary"
                        : "border-transparent opacity-75 hover:opacity-100"
                    }`}
                  >
                    <MarketplaceImage
                      src={image.url || FALLBACK_IMAGE}
                      alt={`${listing.title} image ${index + 1}`}
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            ) : null}
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <AdminBadge tone={getAdminListingStatusTone(listing.status)}>
                {formatAdminListingStatus(listing.status)}
              </AdminBadge>
              <AdminBadge tone="neutral">
                {formatConditionLabel(listing.condition)}
              </AdminBadge>
              {listing.isFeatured ? (
                <AdminBadge tone="featured">Featured</AdminBadge>
              ) : null}
            </div>

            <h3 className="mt-2.5 font-sans text-lg font-semibold leading-snug text-foreground">
              {listing.title}
            </h3>
            <p className="mt-1 font-mono text-2xl font-semibold text-primary">
              {formatBDT(listing.price)}
            </p>

            <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {listing.location || "Location not provided"}
              </p>
              <p className="flex items-center gap-1.5">
                <Eye className="h-3.5 w-3.5 shrink-0" />
                {formatNumber(listing.views)} views
              </p>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-surface-low p-3">
              <AdminAvatar
                name={listing.seller?.name || "Seller"}
                email=""
                image={listing.seller?.profileImage}
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {listing.seller?.businessName ||
                    listing.seller?.name ||
                    "Seller account unavailable"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {listing.seller?.businessName && listing.seller?.name
                    ? listing.seller.name
                    : listing.seller?.name
                      ? "AbarBazar seller"
                      : listing.sellerId}
                </p>
              </div>
            </div>
          </div>
        </div>

        <section>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Description
          </h3>
          <p className="whitespace-pre-wrap rounded-xl border border-border bg-surface-low p-4 text-sm leading-6 text-foreground">
            {listing.description || "No description was provided."}
          </p>
        </section>

        <section className="border-t border-border/70 pt-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Listing record
          </h3>
          <AdminDetailGrid>
            <AdminDetailItem label="Category">
              {listing.category?.name || "Uncategorized"}
              {listing.category?.slug ? (
                <span className="ml-1.5 text-xs text-muted-foreground">
                  ({listing.category.slug})
                </span>
              ) : null}
            </AdminDetailItem>
            <AdminDetailItem label="Listing ID">
              <span className="break-all font-mono text-xs">
                {listing.id}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Seller ID">
              <span className="break-all font-mono text-xs">
                {listing.sellerId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Category ID">
              <span className="break-all font-mono text-xs">
                {listing.categoryId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Created">
              {formatAdminDateTime(listing.createdAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Last updated">
              {formatAdminDateTime(listing.updatedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Reviewed at">
              {formatAdminDateTime(listing.reviewedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Reviewed by">
              {listing.reviewedBy ? (
                <span className="break-all font-mono text-xs">
                  {listing.reviewedBy}
                </span>
              ) : (
                "—"
              )}
            </AdminDetailItem>
            {listing.rejectionReason ? (
              <AdminDetailItem label="Rejection reason" wide>
                {listing.rejectionReason}
              </AdminDetailItem>
            ) : null}
            {listing.removalReason ? (
              <AdminDetailItem label="Removal reason" wide>
                {listing.removalReason}
              </AdminDetailItem>
            ) : null}
            {listing.removedAt ? (
              <AdminDetailItem label="Removed at">
                {formatAdminDateTime(listing.removedAt)}
              </AdminDetailItem>
            ) : null}
            {listing.removedBy ? (
              <AdminDetailItem label="Removed by (admin ID)">
                <span className="break-all font-mono text-xs">
                  {listing.removedBy}
                </span>
              </AdminDetailItem>
            ) : null}
            {listing.restoredAt ? (
              <AdminDetailItem label="Restored at">
                {formatAdminDateTime(listing.restoredAt)}
              </AdminDetailItem>
            ) : null}
            {listing.restoredBy ? (
              <AdminDetailItem label="Restored by (admin ID)">
                <span className="break-all font-mono text-xs">
                  {listing.restoredBy}
                </span>
              </AdminDetailItem>
            ) : null}
          </AdminDetailGrid>
        </section>

        <p className="text-[11px] text-muted-foreground">
          Reference: {shortId(listing.id)} · Moderation actions notify the
          seller in-app.
        </p>
      </div>
    </AdminModal>
  );
}
