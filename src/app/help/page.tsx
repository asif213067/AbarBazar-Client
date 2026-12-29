import type { Metadata } from "next";
import Link from "next/link";
import { HelpCircle, MessageSquare } from "lucide-react";
import { HelpCenterContent } from "@/components/help/HelpCenterContent";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export const metadata: Metadata = {
  title: "Help Center — AbarBazar",
  description:
    "Find answers about AbarBazar accounts, buying, orders, selling, payments, refunds, and the AI Shopping Assistant.",
};

export default function HelpCenterPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b border-border/60 bg-warm-sand pb-12 pt-6 sm:pb-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <nav
              aria-label="Breadcrumb"
              className="text-xs text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
              <span className="mx-2">/</span>
              <span className="font-medium text-foreground">Help Center</span>
            </nav>

            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
                <HelpCircle className="h-3.5 w-3.5" />
                Marketplace Help &amp; FAQs
              </span>
              <h1 className="mt-4 font-display text-[36px] leading-tight text-foreground sm:text-[46px]">
                How Can We Help?
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Browse clear guides and frequently asked questions about buying,
                selling, payments, refunds, and using AbarBazar safely.
              </p>
            </div>
          </div>
        </section>

        <HelpCenterContent />

        {/* Still Need Help CTA */}
        <section className="bg-background py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-warm-sand p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <MessageSquare className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    Still have a question?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Reach out to the AbarBazar team and we&apos;ll get back to
                    you during support hours.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Contact Us
                </Link>
                <Link
                  href="/safety"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Safety Guidance
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
