import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { ProductDetailsClient } from "@/components/listings/details/ProductDetailsClient";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import {
  fetchApprovedListings,
  fetchListingById,
  fetchListings,
  fetchSellerReviews,
} from "@/lib/api";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const { listing } = await fetchListingById(id);
    if (!listing) {
      return { title: "Listing Not Found — AbarBazar" };
    }
    return {
      title: `${listing.title} — AbarBazar`,
      description: listing.description.slice(0, 155),
    };
  } catch {
    return { title: "Product Details — AbarBazar" };
  }
}

export default async function ProductDetailsPage({ params }: PageProps) {
  const { id } = await params;

  let listingData: Awaited<ReturnType<typeof fetchListingById>>;
  try {
    listingData = await fetchListingById(id);
  } catch {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <SiteHeader />
        <main className="flex flex-1 items-center justify-center px-4 py-20">
          <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <AlertCircle className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-2xl text-foreground">
              Unable to Load Listing
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We couldn&apos;t reach the AbarBazar server right now. Please try
              again in a moment.
            </p>
            <Link
              href="/listings"
              className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              Back to Browse Listings
            </Link>
          </div>
        </main>
        <SiteFooter />
        <FloatingAssistantButton />
      </div>
    );
  }

  if (listingData.notFound || !listingData.listing) {
    notFound();
  }

  const listing = listingData.listing;

  const [reviewsRes, relatedRes] = await Promise.all([
    fetchSellerReviews(listing.sellerId, 6),
    listing.category
      ? fetchListings({
          category: listing.category.slug,
          limit: 5,
          sort: "newest",
        }).catch(() => ({ listings: [], meta: { page: 1, limit: 5, total: 0, totalPages: 0 } }))
      : fetchApprovedListings(5).then((listings) => ({ listings })),
  ]);

  const relatedListings = relatedRes.listings
    .filter((item) => item.id !== listing.id)
    .slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <ProductDetailsClient
          listing={listing}
          relatedListings={relatedListings}
          reviews={reviewsRes.reviews}
          ratingSummary={reviewsRes.summary}
        />
      </main>
      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
