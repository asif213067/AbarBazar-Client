import { Suspense } from "react";
import type { Metadata } from "next";
import { BrowseListingsClient } from "@/components/listings/BrowseListingsClient";
import { ListingCardSkeleton } from "@/components/listings/ListingCardSkeleton";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export const metadata: Metadata = {
  title: "Browse Listings — AbarBazar",
  description:
    "Search, filter, and browse approved pre-owned products from trusted community sellers across Bangladesh.",
};

function BrowseListingsFallback() {
  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <ListingCardSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <Suspense fallback={<BrowseListingsFallback />}>
          <BrowseListingsClient />
        </Suspense>
      </main>
      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
