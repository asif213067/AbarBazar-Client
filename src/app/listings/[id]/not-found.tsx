import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export default function ListingNotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-20">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <PackageSearch className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl text-foreground">
            Listing Not Found
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This listing may have been removed, is still awaiting approval, or
            the link is invalid.
          </p>
          <Link
            href="/listings"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Browse All Listings
          </Link>
        </div>
      </main>
      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
