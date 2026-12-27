"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, CheckCircle2, Store, Tag } from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import {
  fetchAdminListings,
  fetchAdminSellerApplications,
} from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { formatBDT } from "@/lib/format";
import {
  formatAdminDate,
  formatNumber,
  type AdminApplicationsParams,
  type AdminListingsParams,
} from "@/types/admin";
import { AdminAvatar } from "../AdminAvatar";
import { AdminBadge } from "../AdminBadge";
import { AdminErrorState } from "../AdminStates";

const PENDING_APPLICATIONS_PARAMS: AdminApplicationsParams = {
  page: 1,
  limit: 5,
  status: "pending",
};

const PENDING_LISTINGS_PARAMS: AdminListingsParams = {
  page: 1,
  limit: 5,
  status: "pending",
  sort: "newest",
};

const FALLBACK_IMAGE = "/images/homepage-banner.png";

function QueueSkeleton({ label }: { label: string }) {
  return (
    <div role="status" aria-live="polite" className="space-y-3 p-4 sm:p-5">
      <span className="sr-only">{label}</span>
      {Array.from({ length: 3 }).map((_, index) => (
        <div
          key={index}
          className="h-14 animate-pulse rounded-xl bg-surface-container"
        />
      ))}
    </div>
  );
}

function QueueClear({
  title,
  description,
  icon: Icon,
}: {
  title: string;
  description: string;
  icon: typeof Store;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-5 py-10 text-center">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
        <Icon className="h-5 w-5" />
      </span>
      <p className="mt-3 text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-sm text-xs leading-5 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}

export function AdminPendingApprovals() {
  const applicationsQuery = useQuery({
    queryKey: adminKeys.applications.list(PENDING_APPLICATIONS_PARAMS),
    queryFn: () => fetchAdminSellerApplications(PENDING_APPLICATIONS_PARAMS),
  });

  const listingsQuery = useQuery({
    queryKey: adminKeys.listings.list(PENDING_LISTINGS_PARAMS),
    queryFn: () => fetchAdminListings(PENDING_LISTINGS_PARAMS),
  });

  const applications = applicationsQuery.data?.applications ?? [];
  const applicationsTotal = applicationsQuery.data?.meta.total ?? 0;
  const listings = listingsQuery.data?.listings ?? [];
  const listingsTotal = listingsQuery.data?.meta.total ?? 0;

  return (
    <section
      aria-labelledby="admin-pending-approvals-heading"
      className="space-y-4"
    >
      <div>
        <h2
          id="admin-pending-approvals-heading"
          className="font-display text-xl text-foreground"
        >
          Pending Approvals
        </h2>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Newest submissions across seller applications and marketplace
          listings that need an admin decision.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Pending seller applications */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-container text-tertiary">
                <Store className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Pending Seller Applications
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {applicationsQuery.isLoading
                    ? "Loading queue..."
                    : applicationsTotal > 0
                      ? `${formatNumber(applicationsTotal)} awaiting review`
                      : "Queue is clear"}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/admin/seller-applications?status=pending"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View queue
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1">
            {applicationsQuery.isLoading ? (
              <QueueSkeleton label="Loading pending seller applications" />
            ) : applicationsQuery.isError ? (
              <div className="p-4 sm:p-5">
                <AdminErrorState
                  title="Unable to load pending applications"
                  message={
                    applicationsQuery.error instanceof Error
                      ? applicationsQuery.error.message
                      : "Something went wrong while fetching pending seller applications."
                  }
                  onRetry={() => void applicationsQuery.refetch()}
                  isRetrying={applicationsQuery.isFetching}
                />
              </div>
            ) : applications.length === 0 ? (
              <QueueClear
                icon={CheckCircle2}
                title="No pending seller applications"
                description="Every seller application has been reviewed. New applications will appear here as soon as buyers submit them."
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {applications.map((application) => (
                  <li
                    key={application.id}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <AdminAvatar
                        name={
                          application.applicant?.name ||
                          application.businessName
                        }
                        email={application.applicant?.email || ""}
                        size="md"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {application.applicant?.name ||
                            "Applicant account unavailable"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {application.businessName}
                          {application.applicant?.email
                            ? ` · ${application.applicant.email}`
                            : ""}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span>
                            Submitted {formatAdminDate(application.createdAt)}
                          </span>
                          {application.applicant?.isBanned ? (
                            <AdminBadge tone="danger">Banned</AdminBadge>
                          ) : null}
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard/admin/seller-applications?status=pending"
                      className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      Review Application
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {!applicationsQuery.isLoading &&
          !applicationsQuery.isError &&
          applicationsTotal > applications.length ? (
            <div className="border-t border-border/70 px-5 py-3 text-[11px] text-muted-foreground">
              + {formatNumber(applicationsTotal - applications.length)} more
              pending{" "}
              {applicationsTotal - applications.length === 1
                ? "application"
                : "applications"}{" "}
              in the queue
            </div>
          ) : null}
        </div>

        {/* Pending listings */}
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
                <Tag className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="font-sans text-base font-semibold text-foreground">
                  Pending Listings
                </h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {listingsQuery.isLoading
                    ? "Loading queue..."
                    : listingsTotal > 0
                      ? `${formatNumber(listingsTotal)} awaiting review`
                      : "Queue is clear"}
                </p>
              </div>
            </div>
            <Link
              href="/dashboard/admin/listings?status=pending"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View queue
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="flex-1">
            {listingsQuery.isLoading ? (
              <QueueSkeleton label="Loading pending listings" />
            ) : listingsQuery.isError ? (
              <div className="p-4 sm:p-5">
                <AdminErrorState
                  title="Unable to load pending listings"
                  message={
                    listingsQuery.error instanceof Error
                      ? listingsQuery.error.message
                      : "Something went wrong while fetching pending listings."
                  }
                  onRetry={() => void listingsQuery.refetch()}
                  isRetrying={listingsQuery.isFetching}
                />
              </div>
            ) : listings.length === 0 ? (
              <QueueClear
                icon={CheckCircle2}
                title="No pending listings"
                description="Every submitted listing has been moderated. New seller submissions will appear here for review."
              />
            ) : (
              <ul className="divide-y divide-border/60">
                {listings.map((listing) => (
                  <li
                    key={listing.id}
                    className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border/70 bg-surface-low">
                        <MarketplaceImage
                          src={listing.images?.[0]?.url || FALLBACK_IMAGE}
                          alt={listing.title}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-[260px] truncate text-sm font-semibold text-foreground">
                          {listing.title}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {listing.seller?.businessName ||
                            listing.seller?.name ||
                            "Unknown seller"}{" "}
                          · {listing.category?.name || "Uncategorized"}
                        </p>
                        <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground">
                          <span className="font-mono font-semibold text-foreground">
                            {formatBDT(listing.price)}
                          </span>
                          <span>
                            · Submitted {formatAdminDate(listing.createdAt)}
                          </span>
                        </p>
                      </div>
                    </div>
                    <Link
                      href="/dashboard/admin/listings?status=pending"
                      className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                    >
                      Review Listing
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {!listingsQuery.isLoading &&
          !listingsQuery.isError &&
          listingsTotal > listings.length ? (
            <div className="border-t border-border/70 px-5 py-3 text-[11px] text-muted-foreground">
              + {formatNumber(listingsTotal - listings.length)} more pending{" "}
              {listingsTotal - listings.length === 1
                ? "listing"
                : "listings"}{" "}
              in the queue
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
