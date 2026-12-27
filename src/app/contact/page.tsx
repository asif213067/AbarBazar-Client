import type { Metadata } from "next";
import Link from "next/link";
import {
  Clock,
  Headphones,
  Mail,
  MapPin,
  Phone,
  Sparkles,
} from "lucide-react";
import { ContactFaq } from "@/components/contact/ContactFaq";
import { ContactForm } from "@/components/contact/ContactForm";
import { FloatingAssistantButton } from "@/components/shared/FloatingAssistantButton";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { SocialLinks } from "@/components/shared/SocialLinks";

export const metadata: Metadata = {
  title: "Contact Us — AbarBazar",
  description:
    "Reach out to the AbarBazar team for listing help, seller verification, or marketplace feedback.",
};

export default function ContactPage() {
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
              <span className="font-medium text-foreground">Contact Us</span>
            </nav>

            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
                <Headphones className="h-3.5 w-3.5" />
                Community Support · Bangladesh
              </span>
              <h1 className="mt-4 font-display text-[36px] leading-tight text-foreground sm:text-[46px]">
                Let&apos;s Talk.
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Have a question about a listing, seller verification, or
                partnering with AbarBazar? Reach out using our contact channels
                below.
              </p>
            </div>
          </div>
        </section>

        {/* Contact Info + Form */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-12">
            <aside className="lg:col-span-5">
              <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 sm:p-8">
                <h2 className="font-display text-2xl text-foreground">
                  Contact Information
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  Choose the channel that fits your inquiry, or use the form to
                  prepare a direct message.
                </p>

                <div className="mt-6 space-y-5 divide-y divide-border/60">
                  <div className="flex items-start gap-3.5 pt-0">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                      <Mail className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-foreground">
                        Email Support
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        General inquiries, seller verification &amp; feedback
                      </p>
                      <a
                        href="mailto:hello@abarbazar.bd"
                        className="mt-1 inline-block font-mono text-xs font-medium text-primary hover:underline"
                      >
                        hello@abarbazar.bd
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 pt-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-foreground">
                        Phone Support
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        Available during support hours across Bangladesh
                      </p>
                      <p className="mt-1 font-mono text-xs font-medium text-foreground">
                        +880 1711-000420
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5 pt-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-sans text-sm font-semibold text-foreground">
                        Office Address
                      </h3>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Road 11, Banani, Dhaka 1213, Bangladesh
                      </p>
                    </div>
                  </div>
                </div>

                {/* Support Hours */}
                <div className="mt-6 rounded-xl border border-border bg-warm-sand p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                    <Clock className="h-4 w-4 text-primary" />
                    <span>Support Availability</span>
                  </div>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    Saturday – Thursday · 9:00 AM – 6:00 PM BST
                  </p>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">
                    Typical response time: within 24 hours on working days.
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between gap-4 border-t border-border/70 pt-6">
                  <span className="text-xs font-semibold text-foreground">
                    Follow AbarBazar
                  </span>
                  <SocialLinks />
                </div>
              </div>
            </aside>

            <div className="lg:col-span-7">
              <ContactForm />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-border/60 bg-surface-low">
          <ContactFaq />
        </section>

        {/* Assistant Guidance Strip */}
        <section className="bg-background py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-border bg-warm-sand p-6 sm:flex-row sm:items-center sm:p-8">
              <div>
                <h2 className="font-display text-xl text-foreground sm:text-2xl">
                  Need instant guidance while browsing?
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Ask the AbarBazar Assistant for product recommendations, fair
                  BDT pricing checks, or general platform guidance.
                </p>
              </div>
              <Link
                href="/assistant"
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                <Sparkles className="h-4 w-4" />
                Open Assistant
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <FloatingAssistantButton />
    </div>
  );
}
