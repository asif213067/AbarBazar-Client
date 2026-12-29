"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircle,
  Edit3,
  Eye,
  Loader2,
  Plus,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import {
  deleteSellerListing,
  fetchMySellerListings,
} from "@/lib/seller-api";
import type { ListingStatus } from "@/types/marketplace";
import {
  formatListingStatusLabel,
  getListingStatusBadgeClasses,
} from "@/types/seller";

const STATUS_TABS: Array<{ value: ListingStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

export default function SellerListingsPage() {
  const { user } = useCurrentUser();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<ListingStatus | "all">(
    "all"
  );

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["seller-listings", user?.id, statusFilter],
    queryFn: () =>
      fetchMySellerListings({
        page: 1,
        limit: 50,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
    enabled: Boolean(user?.id),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSellerListing,
    onSuccess: () => {
      toast.success("Listing deleted.");
      void queryClient.invalidateQueries({
        queryKey: ["seller-listings", user?.id],
      });
      void queryClient.invalidateQueries({
        queryKey: ["seller-overview", user?.id],
      });
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not delete listing."
      );
    },
  });

  const listings = data?.listings ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl text-foreground">My Listings</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage your product listings, track admin approval, and update
            details.
          </p>
        </div>

        <Link
          href="/dashboard/seller/listings/new"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Add New Listing
        </Link>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => {
          const active = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              className={`inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Listings Table / List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Failed to load your listings
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
            >
              Try Again
            </button>
          </div>
        ) : listings.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
              <Tag className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              No listings found
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {statusFilter === "all"
                ? "Create your first pre-owned listing to start selling."
                : `You have no ${statusFilter} listings right now.`}
            </p>
            <Link
              href="/dashboard/seller/listings/new"
              className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Add New Listing
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-border/70">
            {listings.map((listing) => {
              const isSold = listing.status === "sold";
              const isRemoved = listing.status === "removed";
              const isDeleting =
                deleteMutation.isPending &&
                deleteMutation.variables === listing.id;
              const isPublic =
                listing.status === "approved" ||
                listing.status === "active" ||
                listing.status === "sold";

              return (
                <div
                  key={listing.id}
                  className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-border bg-surface-low">
                      <MarketplaceImage
                        src={
                          listing.images[0]?.url || "/images/homepage-banner.png"
                        }
                        alt={listing.title}
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="line-clamp-1 font-sans text-sm font-semibold text-foreground">
                        {listing.title}
                      </p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {listing.category?.name ?? "Marketplace"} ·{" "}
                        {formatConditionLabel(listing.condition)} ·{" "}
                        {listing.location}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getListingStatusBadgeClasses(listing.status)}`}
                        >
                          {formatListingStatusLabel(listing.status)}
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-foreground">
                          {formatBDT(listing.price)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Eye className="h-3 w-3" />
                          {listing.views}
                        </span>
                      </div>
                      {isRemoved && listing.removalReason ? (
                        <p className="mt-2 rounded-lg border border-destructive/20 bg-destructive/5 px-2.5 py-1.5 text-[11px] leading-4 text-destructive">
                          <span className="font-semibold">Removed by admin:</span>{" "}
                          {listing.removalReason}
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                    {isPublic && (
                      <Link
                        href={`/listings/${listing.id}`}
                        className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        View
                      </Link>
                    )}

                    {!isSold && !isRemoved && (
                      <>
                        <Link
                          href={`/dashboard/seller/listings/${listing.id}/edit`}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          disabled={isDeleting}
                          onClick={() => deleteMutation.mutate(listing.id)}
                          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-destructive/30 px-3 text-xs font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:opacity-50"
                        >
                          {isDeleting ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
