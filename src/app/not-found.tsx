import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
            <Compass className="h-7 w-7" />
          </span>

          <p className="mt-5 font-mono text-xs font-semibold uppercase tracking-widest text-primary">
            Error 404
          </p>
          <h1 className="mt-2 font-display text-3xl text-foreground sm:text-4xl">
            Page Not Found
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
            The page you are looking for may have been moved, removed, or the
            link might be incorrect.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Home className="h-4 w-4" />
              Go to Homepage
            </Link>
            <Link
              href="/listings"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Search className="h-4 w-4" />
              Browse Listings
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
