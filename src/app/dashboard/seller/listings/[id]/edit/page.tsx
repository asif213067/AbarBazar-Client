"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle } from "lucide-react";
import { ListingForm } from "@/components/dashboard/seller/ListingForm";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchMySellerListings } from "@/lib/seller-api";

export default function EditListingPage() {
  const params = useParams<{ id: string }>();
  const { user } = useCurrentUser();

  const { data, isLoading, isError } = useQuery({
    queryKey: ["seller-listings", user?.id, "edit-lookup"],
    queryFn: () => fetchMySellerListings({ page: 1, limit: 50 }),
    enabled: Boolean(user?.id),
  });

  const listing = data?.listings.find((item) => item.id === params.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">Edit Listing</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your listing details, images, or price.
        </p>
      </div>

      {isLoading ? (
        <div className="h-96 max-w-3xl animate-pulse rounded-2xl border border-border bg-card" />
      ) : isError || !listing ? (
        <div className="max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-destructive" />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Listing not found in your account
          </p>
          <Link
            href="/dashboard/seller/listings"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Back to My Listings
          </Link>
        </div>
      ) : listing.status === "sold" ? (
        <div className="max-w-xl rounded-2xl border border-border bg-card p-8 text-center">
          <p className="text-sm font-semibold text-foreground">
            Sold listings cannot be edited
          </p>
          <Link
            href="/dashboard/seller/listings"
            className="mt-4 inline-flex h-9 items-center rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground"
          >
            Back to My Listings
          </Link>
        </div>
      ) : (
        <ListingForm mode="edit" existingListing={listing} />
      )}
    </div>
  );
}
