import Link from "next/link";
import { CheckCircle2, ShieldCheck, Store, Tag } from "lucide-react";

export function AdminWelcomeBanner({
  name,
  pendingApplications,
  pendingListings,
}: {
  name: string;
  pendingApplications: number;
  pendingListings: number;
}) {
  return (
    <section className="rounded-2xl border border-border bg-warm-sand p-6 sm:p-7">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="font-display text-2xl text-foreground sm:text-3xl">
              Welcome back, {name}
            </h2>
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container">
              <ShieldCheck className="h-3 w-3" />
              Platform Admin
            </span>
          </div>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Manage marketplace health, verify Bangladeshi sellers, moderate
            pre-owned listings, and oversee SSLCommerz and Stripe payment
            records.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:flex-row xl:shrink-0">
          <Link
            href="/dashboard/admin/seller-applications?status=pending"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
          >
            <Store className="h-4 w-4 text-primary" />
            Review Applications
            {pendingApplications > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-tertiary-container px-1.5 font-mono text-[10px] font-semibold text-tertiary">
                {pendingApplications > 99 ? "99+" : pendingApplications}
              </span>
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5 text-primary" />
            )}
          </Link>
          <Link
            href="/dashboard/admin/listings?status=pending"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <Tag className="h-4 w-4" />
            Moderate Listings
            {pendingListings > 0 ? (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-foreground/20 px-1.5 font-mono text-[10px] font-semibold text-primary-foreground">
                {pendingListings > 99 ? "99+" : pendingListings}
              </span>
            ) : (
              <CheckCircle2 className="h-3.5 w-3.5" />
            )}
          </Link>
        </div>
      </div>
    </section>
  );
}
