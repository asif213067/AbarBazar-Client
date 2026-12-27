import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  MessageSquare,
  PiggyBank,
  Recycle,
  ScanSearch,
  SlidersHorizontal,
  Users,
} from "lucide-react";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export const metadata: Metadata = {
  title: "About Us — AbarBazar",
  description:
    "Learn about AbarBazar's mission to keep quality pre-owned products in circulation across Bangladesh.",
};

const HOW_IT_WORKS = [
  {
    title: "Discover Products",
    description:
      "Browse by category, filter by condition and BDT budget, or use the assistant to surface verified matches near your neighborhood.",
    icon: ScanSearch,
  },
  {
    title: "Connect with Sellers",
    description:
      "Buy from admin-approved local sellers with transparent listing details, real photos, and honest condition tags.",
    icon: MessageSquare,
  },
  {
    title: "Give Products Another Life",
    description:
      "Complete your exchange with confidence, save money on quality items, and keep useful products thriving in a new home.",
    icon: Recycle,
  },
];

const WHY_CHOOSE = [
  {
    title: "Affordable Products",
    description:
      "Stretch your budget further with fair pre-owned pricing in BDT (৳) across everyday essentials and electronics.",
    icon: PiggyBank,
  },
  {
    title: "Community Marketplace",
    description:
      "Buy and sell directly with neighbors, students, and families in your own city or district across Bangladesh.",
    icon: Users,
  },
  {
    title: "Seller Approval & Moderation",
    description:
      "Every seller application and product listing is reviewed to keep spam out and marketplace quality high.",
    icon: ClipboardCheck,
  },
  {
    title: "Convenient Discovery",
    description:
      "Clear condition tags, district filters, and smart search help you find the right pre-owned item fast.",
    icon: SlidersHorizontal,
  },
];

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="bg-background pb-14 pt-6 sm:pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="text-xs text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-foreground">About Us</span>
            </nav>

            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
                <Recycle className="h-3.5 w-3.5" />
                Community Marketplace · Bangladesh
              </span>
              <h1 className="mt-4 font-display text-[32px] leading-tight text-foreground sm:text-[44px]">
                Giving Good Things Another Life.
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                AbarBazar is a Bangladesh-based community marketplace built to
                keep well-made products in circulation—connecting thoughtful
                buyers and verified local sellers across Dhaka, Chattogram,
                Sylhet, and beyond.
              </p>
            </div>

            <div className="mt-10 overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-sm">
              <div className="relative h-60 w-full overflow-hidden rounded-xl bg-surface-low sm:h-80 lg:h-[380px]">
                <Image
                  src="/images/about-banner.png"
                  alt="Warm sunlit home interior with pre-owned teak chair, camera, books, and plants"
                  fill
                  priority
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Our Story */}
        <section className="border-y border-border/60 bg-surface-low py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Our Story
              </p>
              <h2 className="mt-2 font-display text-[28px] leading-tight text-foreground sm:text-[36px]">
                Built for everyday value, thoughtful reuse, and less waste.
              </h2>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                Every household across Bangladesh has laptops, cameras,
                furniture, bicycles, and books that still have years of useful
                life left—yet finding a trustworthy place to pass them on often
                meant sifting through unverified listings or noisy group chats.
              </p>
              <p className="mt-3 text-sm leading-7 text-muted-foreground">
                We started AbarBazar to change that experience. By pairing
                transparent Bangladeshi Taka (৳) pricing with honest condition
                grades, seller verification, and neighborhood-first discovery,
                we make second-hand shopping feel as calm and dependable as
                buying new—while keeping good products out of landfills.
              </p>

              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border/80 pt-6">
                <div>
                  <p className="font-mono text-2xl font-semibold text-foreground">
                    64
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Districts Covered
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-foreground">
                    100%
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Moderated Listings
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold text-foreground">
                    ৳ BDT
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Transparent Pricing
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-border bg-card p-2 shadow-sm">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-low">
                  <Image
                    src="/images/registration-banner.png"
                    alt="Pre-owned camera, watch, books, and canvas bag arranged on a wooden table"
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How AbarBazar Works */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                How AbarBazar Works
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Three straightforward steps to find what you need or pass on
                what you have outgrown.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
              {HOW_IT_WORKS.map((step) => {
                const Icon = step.icon;
                return (
                  <div
                    key={step.title}
                    className="rounded-2xl border border-border bg-warm-sand p-6"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Icon className="h-4 w-4" />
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

        {/* Why Choose AbarBazar */}
        <section className="border-t border-border/60 bg-surface-low py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="mx-auto max-w-xl text-center">
              <h2 className="font-display text-[26px] text-foreground sm:text-[34px]">
                Why Choose AbarBazar
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Designed around the real needs of buyers and sellers across
                Bangladesh.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {WHY_CHOOSE.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-border bg-card p-6"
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

        {/* CTA Banner */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 sm:py-14">
              <h2 className="font-display text-[26px] leading-tight sm:text-[36px]">
                Ready to give good things another life?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-primary-foreground/85">
                Discover verified pre-owned finds across Bangladesh, or apply to
                become a trusted community seller today.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/listings"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-card px-6 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
                >
                  Explore Listings
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/register?role=seller"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-primary-foreground/40 px-6 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-foreground/10"
                >
                  Become a Seller
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
