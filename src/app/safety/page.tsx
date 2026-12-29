import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Eye,
  Flag,
  Info,
  Lock,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Store,
} from "lucide-react";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export const metadata: Metadata = {
  title: "Safety Guidance — AbarBazar",
  description:
    "Practical tips for buying, selling, inspecting pre-owned items, meeting safely, and avoiding scams on AbarBazar in Bangladesh.",
};

const QUICK_LINKS = [
  { href: "#buying", label: "Safe Buying" },
  { href: "#selling", label: "Safe Selling" },
  { href: "#inspection", label: "Inspection Tips" },
  { href: "#meetings", label: "Public Meetings" },
  { href: "#payments", label: "Payments & Scams" },
  { href: "#account", label: "Account Safety" },
  { href: "#reporting", label: "Reporting" },
];

const BUYER_TIPS = [
  "Read the full listing description, condition label, location, and uploaded photos before placing an order.",
  "Check the seller's profile and past buyer reviews/ratings when available.",
  "Use the AbarBazar Assistant to compare approved listings and check typical BDT pricing.",
  "Inspect the item carefully before confirming delivery in your Buyer Dashboard.",
  "Keep your order and payment inside AbarBazar so your transaction status is recorded securely.",
];

const SELLER_TIPS = [
  "Use clear, real photos of the actual item — highlight any visible wear, scratches, or missing accessories.",
  "Set an honest condition grade and fair BDT price to avoid disputes and build buyer trust.",
  "Only dispatch or hand over an item after verifying the order shows as paid in your Seller Dashboard.",
  "Pack fragile electronics and accessories securely when shipping to another city or district.",
  "Never share your account password, login links, or payment gateway credentials with buyers.",
];

const INSPECTION_GROUPS = [
  {
    title: "Phones, Laptops & Electronics",
    points: [
      "Power the device on and test screen touch, speakers, microphone, camera, Wi-Fi, and charging port.",
      "Check battery health, storage capacity, and ensure any previous owner's account lock is removed.",
      "Verify included accessories such as charger, cable, or original box.",
    ],
  },
  {
    title: "Furniture & Home Appliances",
    points: [
      "Check structural stability, hinges, legs, fabric tears, and surface scratches under good lighting.",
      "Test appliances by plugging them in before accepting delivery.",
      "Measure dimensions to ensure the item fits your home and doorway.",
    ],
  },
  {
    title: "Fashion, Watches & Accessories",
    points: [
      "Inspect stitching, zippers, buttons, soles, and fabric quality closely.",
      "Confirm size measurements and compare with the listing photos.",
      "Ask about authenticity details or original packaging for branded items.",
    ],
  },
];

const MEETING_TIPS = [
  "Choose a busy, well-lit public location such as a shopping mall, café, university campus, or bank lobby.",
  "Prefer daytime meetings whenever possible — avoid late-night or isolated spots.",
  "Bring a trusted friend or family member along, especially for higher-value electronics or vehicles.",
  "Share the meeting location and seller details with someone close to you before heading out.",
  "Avoid carrying large amounts of cash when completing a handoff.",
];

const SCAM_WARNING_SIGNS = [
  "A seller or buyer insists on moving payment outside AbarBazar via personal transfer before delivery.",
  "Prices that look unrealistically low compared with similar pre-owned items in Bangladesh.",
  "Pressure to pay immediately with claims that another buyer is waiting right now.",
  "Blurry stock photos copied from the internet instead of real photos of the item.",
  "Fake SMS or screenshot confirmations claiming a payment was sent.",
  "Refusal to answer basic questions about the item's condition, age, or faults.",
];

const ACCOUNT_TIPS = [
  "Use a strong, unique password with at least 6 characters including both uppercase and lowercase letters.",
  "Never share your password, email verification links, or session details with anyone.",
  "Always log out after using AbarBazar on a shared, office, or cyber-café computer.",
  "Review your order history and payment history regularly inside your Buyer Dashboard.",
  "Contact our support team promptly if you notice any unauthorized activity on your account.",
];

export default function SafetyGuidancePage() {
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
              <span className="font-medium text-foreground">
                Safety Guidance
              </span>
            </nav>

            <div className="mx-auto mt-8 max-w-2xl text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-container px-3.5 py-1 text-xs font-semibold text-on-primary-container">
                <ShieldCheck className="h-3.5 w-3.5" />
                Trusted Community · Bangladesh
              </span>
              <h1 className="mt-4 font-display text-[36px] leading-tight text-foreground sm:text-[46px]">
                Stay Safe on AbarBazar
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
                Practical guidance for buying and selling pre-owned items with
                confidence across Dhaka and Bangladesh.
              </p>
            </div>

            {/* Anchor Navigation */}
            <div className="mt-8 flex flex-wrap justify-center gap-2">
              {QUICK_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* Safe Buying & Safe Selling */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <article
              id="buying"
              className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <ShoppingBag className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground">
                    Safe Buying
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Before placing an order or confirming delivery
                  </p>
                </div>
              </div>
              <ul className="mt-6 space-y-3">
                {BUYER_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article
              id="selling"
              className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <Store className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground">
                    Safe Selling
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Protect your listing, reputation, and payouts
                  </p>
                </div>
              </div>
              <ul className="mt-6 space-y-3">
                {SELLER_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Product Inspection Checklist */}
        <section
          id="inspection"
          className="scroll-mt-20 border-y border-border/60 bg-surface-low py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-primary">
                <Eye className="h-4 w-4" />
                <span>Inspection Checklist</span>
              </div>
              <h2 className="mt-2 font-display text-[28px] text-foreground sm:text-[34px]">
                Inspect Before You Confirm
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Pre-owned items vary in condition. Take a few minutes to check
                the product matches its listing description before confirming
                delivery.
              </p>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
              {INSPECTION_GROUPS.map((group) => (
                <div
                  key={group.title}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <h3 className="font-sans text-base font-semibold text-foreground">
                    {group.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5">
                    {group.points.map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-sm leading-6 text-muted-foreground"
                      >
                        <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Public Meeting Spots & Payments/Scams */}
        <section className="bg-background py-14 sm:py-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-2">
            <article
              id="meetings"
              className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <MapPin className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground">
                    Safe Public Meetings
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Tips for in-person exchanges and pickups
                  </p>
                </div>
              </div>
              <ul className="mt-6 space-y-3">
                {MEETING_TIPS.map((tip) => (
                  <li
                    key={tip}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article
              id="payments"
              className="scroll-mt-24 rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-800">
                  <CreditCard className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground">
                    Payments &amp; Scam Prevention
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Always use AbarBazar&apos;s verified checkout
                  </p>
                </div>
              </div>
              <p className="mt-5 text-sm leading-6 text-muted-foreground">
                AbarBazar verifies checkout transactions through our integrated
                payment gateways (SSLCommerz and Stripe test mode). Never trust
                payment screenshots or unverified off-platform transfer links.
              </p>
              <ul className="mt-4 space-y-2.5">
                {SCAM_WARNING_SIGNS.map((sign) => (
                  <li
                    key={sign}
                    className="flex items-start gap-2.5 text-sm leading-6 text-muted-foreground"
                  >
                    <AlertTriangle className="mt-1 h-4 w-4 shrink-0 text-amber-600" />
                    <span>{sign}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Account Protection */}
        <section
          id="account"
          className="scroll-mt-20 border-t border-border/60 bg-surface-low py-14 sm:py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <Lock className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground">
                    Protecting Your Account
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Keep your AbarBazar login and order history secure
                  </p>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-2">
                {ACCOUNT_TIPS.map((tip) => (
                  <div
                    key={tip}
                    className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-background p-4 text-sm leading-6 text-muted-foreground"
                  >
                    <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-primary" />
                    <span>{tip}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Platform Role & Limitations */}
        <section className="bg-background py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="rounded-2xl border border-border bg-warm-sand p-6 sm:p-8">
              <div className="flex items-start gap-3">
                <Info className="mt-1 h-5 w-5 shrink-0 text-primary" />
                <div>
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    AbarBazar&apos;s Role &amp; Limitations
                  </h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                    AbarBazar connects independent buyers and approved sellers
                    across Bangladesh. Administrators review seller applications
                    and moderate submitted listings before publication, and
                    backend payment verification confirms checkout status for
                    supported gateways. However, AbarBazar does not take
                    physical possession of listed items, inspect products in
                    person, or guarantee third-party item quality or delivery
                    outcomes. Always review listing details carefully and use
                    sound judgment when buying or selling.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Reporting CTA */}
        <section id="reporting" className="scroll-mt-20 bg-background pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:p-8">
              <div className="flex items-start gap-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <Flag className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl text-foreground sm:text-2xl">
                    Spot a suspicious listing or need help?
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Let our team know through the Contact page so an
                    administrator can review the listing or account.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                >
                  Contact Support
                </Link>
                <Link
                  href="/help"
                  className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-background px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                >
                  Visit Help Center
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
