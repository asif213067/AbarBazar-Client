import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Leaf,
  MessageSquare,
  PiggyBank,
  Recycle,
  ScanSearch,
  ShieldCheck,
  Store,
  Truck,
} from "lucide-react";
import { CategoryIcon } from "@/components/home/CategoryIcon";
import { HeroSearchForm } from "@/components/home/HeroSearchForm";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { ProductCard } from "@/components/shared/ProductCard";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import {
  fetchApprovedListings,
  fetchCategories,
  fetchFeaturedListings,
} from "@/lib/api";
import {
  formatBDT,
  formatConditionLabel,
  getConditionBadgeClasses,
} from "@/lib/format";
import type { Listing } from "@/types/marketplace";

export const dynamic = "force-dynamic";

const HOW_IT_WORKS_STEPS = [
  {
    title: "Find Products",
    description:
      "Search by category, neighborhood, or condition with real item photos and transparent BDT pricing.",
    icon: ScanSearch,
  },
  {
    title: "Connect with Sellers",
    description:
      "Message verified local sellers directly, request extra details, and arrange a safe handover or courier.",
    icon: MessageSquare,
  },
  {
    title: "Give Products Another Life",
    description:
      "Complete your exchange, save money, and keep quality goods circulating in your community.",
    icon: Recycle,
  },
];

const WHY_CHOOSE_ITEMS = [
  {
    title: "Affordability",
    description:
      "Save 40–60% on quality laptops, home furniture, books, and everyday essentials without compromising condition.",
    icon: PiggyBank,
  },
  {
    title: "Community Trust",
    description:
      "Real product photos, honest condition badges, and neighborhood seller profiles replace guesswork.",
    icon: ShieldCheck,
  },
  {
    title: "Convenient Shopping",
    description:
      "Filter by city and area for quick local pickup, or arrange trusted nationwide courier delivery.",
    icon: Truck,
  },
  {
    title: "Sustainable Reuse",
    description:
      "Every pre-owned purchase reduces waste and extends the useful life of well-made products.",
    icon: Leaf,
  },
];

function mergeFeaturedAndRecent(
  featured: Listing[],
  recent: Listing[],
  targetCount = 8
): Listing[] {
  const seen = new Set<string>();
  const combined: Listing[] = [];

  for (const item of [...featured, ...recent]) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    combined.push(item);
    if (combined.length >= targetCount) break;
  }

  return combined;
}

export default async function HomePage() {
  const [categories, featuredListings, recentListings] = await Promise.all([
    fetchCategories(),
    fetchFeaturedListings(8),
    fetchApprovedListings(8),
  ]);

  const showcaseListings = mergeFeaturedAndRecent(
    featuredListings,
    recentListings,
    8
  );
  const spotlightListings = showcaseListings.slice(0, 2);
  const visibleCategories = categories.slice(0, 6);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* ── Hero Section ─────────────────────────────────────────────── */}
        <section className="relative overflow-hidden bg-background pb-14 pt-12 sm:pb-16 sm:pt-14">
          {/* Subtle decorative mint orb matching screenshot */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-10 h-64 w-64 rounded-full bg-primary-container/40 blur-2xl"
          />

          <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
                <Recycle className="h-3.5 w-3.5" />
                Bangladesh Community Re-Commerce
              </span>

              <h1 className="mt-5 font-display text-[32px] leading-[1.18] tracking-tight text-foreground sm:text-[44px] lg:text-[48px]">
                Give Good Things Another Life.
              </h1>

              <p className="mt-4 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Buy and sell quality pre-owned products with trusted neighbors
                across Dhaka, Chattogram, Sylhet, and beyond. Honest condition
                tags, fair BDT prices, and sustainable reuse built for
                Bangladesh.
              </p>

              <HeroSearchForm />

              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/listings"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
                >
                  Browse Listings
                </Link>
                <Link
                  href="/register?role=seller"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-surface-low"
                >
                  <Store className="h-4 w-4 text-muted-foreground" />
                  Become a Seller
                </Link>
              </div>
            </div>

            {/* Hero Bento Showcase */}
            <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="overflow-hidden rounded-2xl border border-border bg-card p-2.5 lg:col-span-8">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-surface-low">
                  <Image
                    src="/images/homepage-banner.png"
                    alt="Curated pre-owned desk, camera, headphones, books, and teak chair on AbarBazar"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 66vw"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-4 lg:col-span-4">
                {spotlightListings.length > 0 ? (
                  spotlightListings.map((item) => (
                    <Link
                      key={item.id}
                      href={`/listings/${item.id}`}
                      className="group flex flex-1 items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-outline-variant hover:shadow-sm"
                    >
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface-low">
                        <Image
                          src={
                            item.images[0]?.url || "/images/homepage-banner.png"
                          }
                          alt={item.title}
                          fill
                          sizes="80px"
                          className="object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${getConditionBadgeClasses(item.condition)}`}
                        >
                          {formatConditionLabel(item.condition)}
                        </span>
                        <h2 className="mt-1.5 line-clamp-1 font-sans text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                          {item.title}
                        </h2>
                        <div className="mt-1 flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono font-semibold tabular-nums text-foreground">
                            {formatBDT(item.price)}
                          </span>
                          <span className="truncate text-muted-foreground">
                            {item.location.split(",")[0]}
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))
                ) : (
                  <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center">
                    <p className="text-sm font-medium text-foreground">
                      Fresh community finds arrive daily
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Explore approved listings from verified sellers across
                      Bangladesh.
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between rounded-xl border border-border bg-surface-low px-4 py-3 text-xs font-medium text-foreground">
                  <span className="inline-flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    Verified local sellers
                  </span>
                  <span className="font-mono text-muted-foreground">
                    BDT (৳)
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Popular Categories ───────────────────────────────────────── */}
        <section className="border-y border-border/60 bg-warm-sand py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                Popular Categories
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Explore well-cared-for pre-owned essentials across six everyday
                categories.
              </p>
            </div>

            {visibleCategories.length > 0 ? (
              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                {visibleCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/listings?category=${encodeURIComponent(category.slug)}`}
                    className="group flex flex-col items-center rounded-xl border border-border bg-card px-4 py-6 text-center transition-all duration-150 hover:-translate-y-0.5 hover:border-outline-variant hover:shadow-sm"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-on-primary-container transition-transform duration-150 group-hover:scale-105">
                      <CategoryIcon slug={category.slug} />
                    </span>
                    <h3 className="mt-3.5 font-sans text-sm font-semibold text-foreground transition-colors group-hover:text-primary">
                      {category.name}
                    </h3>
                    <p className="mt-1 line-clamp-1 text-[11px] text-muted-foreground">
                      {category.description || "Pre-owned picks"}
                    </p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
                Categories are being updated. Please check back shortly.
              </div>
            )}
          </div>
        </section>

        {/* ── Featured Listings ────────────────────────────────────────── */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                Featured Listings
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Handpicked pre-owned finds from verified community sellers
                across Bangladesh.
              </p>
            </div>

            {showcaseListings.length > 0 ? (
              <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {showcaseListings.map((listing) => (
                  <ProductCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className="mt-10 rounded-xl border border-border bg-card p-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  No approved listings available yet.
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Be the first verified seller to list a quality pre-owned item
                  on AbarBazar.
                </p>
              </div>
            )}

            <div className="mt-10 flex justify-center">
              <Link
                href="/listings"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
              >
                View All Listings
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── How AbarBazar Works ──────────────────────────────────────── */}
        <section className="bg-surface-low py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                How AbarBazar Works
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Three simple steps to buy with confidence or pass along items
                you no longer need.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-border bg-card p-6 transition-colors duration-150 hover:border-outline-variant"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-primary-container text-on-primary-container">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-sans text-base font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Seller CTA Banner ────────────────────────────────────────── */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 sm:py-14">
              <h2 className="font-display text-[26px] leading-tight sm:text-[36px]">
                Turn Unused Items Into Extra Income.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-primary-foreground/85 sm:text-base">
                Join thousands of trusted community sellers across Bangladesh.
                List electronics, furniture, books, or fashion in minutes with
                zero upfront listing fees.
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-primary-foreground/95">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary-container" />
                  Free to list
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary-container" />
                  Verified seller badge
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary-container" />
                  Direct buyer chat
                </span>
              </div>

              <div className="mt-7">
                <Link
                  href="/register?role=seller"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-card px-6 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-surface-low"
                >
                  <Store className="h-4 w-4" />
                  Become a Seller
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ── Why Choose AbarBazar ─────────────────────────────────────── */}
        <section className="border-t border-border/60 bg-warm-sand py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                Why Choose AbarBazar
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Built around the real needs of Bangladeshi buyers and sellers —
                from clear pricing to safer local handovers.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border bg-card p-6 transition-colors duration-150 hover:border-outline-variant"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 font-sans text-base font-semibold text-foreground">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
