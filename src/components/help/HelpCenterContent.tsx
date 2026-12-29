"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  CreditCard,
  Headphones,
  ShoppingBag,
  Sparkles,
  Store,
  UserCircle,
} from "lucide-react";
import { OpenAssistantButton } from "@/components/shared/OpenAssistantButton";

interface HelpFaqItem {
  question: string;
  answer: string;
}

interface HelpCategory {
  id: string;
  title: string;
  description: string;
  icon: "account" | "buying" | "selling" | "payments" | "assistant" | "support";
  items: HelpFaqItem[];
  links?: { label: string; href: string }[];
}

const HELP_CATEGORIES: HelpCategory[] = [
  {
    id: "account",
    title: "Account & Registration",
    description:
      "Creating an account, password rules, Google sign-in, and seller intent.",
    icon: "account",
    items: [
      {
        question: "How do I create an AbarBazar account?",
        answer:
          "Visit the registration page to sign up with your email and password or continue with Google. New passwords must be at least 6 characters long and contain both an uppercase and a lowercase letter.",
      },
      {
        question:
          "What happens when I choose the seller option during registration?",
        answer:
          "Your account is initially created with normal buyer permissions and a seller application is submitted with pending status. Seller dashboard tools are unlocked only after an administrator reviews and approves your application.",
      },
      {
        question: "Can I apply to become a seller later?",
        answer:
          "Yes. Existing logged-in buyers can submit a seller application from the Become a Seller option in their account flow. If a previous application was rejected, you can review the reason and reapply.",
      },
    ],
    links: [
      { label: "Register", href: "/register" },
      { label: "Become a Seller", href: "/register?role=seller" },
      { label: "Login", href: "/login" },
    ],
  },
  {
    id: "buying",
    title: "Buying & Orders",
    description:
      "Browsing listings, wishlist, placing orders, delivery confirmation, and reviews.",
    icon: "buying",
    items: [
      {
        question: "Who can purchase listings on AbarBazar?",
        answer:
          "Active buyers and approved sellers can purchase available approved listings. Sellers cannot buy their own listings, and admin accounts or pending/rejected sellers cannot place orders.",
      },
      {
        question: "How do I track my orders and confirm delivery?",
        answer:
          "Open your Buyer Dashboard and go to My Orders to view current order and payment statuses. Once the seller marks an order as shipped, click Confirm Delivery after receiving and inspecting your item.",
      },
      {
        question: "When can I leave or edit a seller review?",
        answer:
          "After confirming delivery on an order, an Add Review button appears on that order card. You can submit a 1–5 star rating and comment, and later edit or delete your review from the review dialog.",
      },
      {
        question: "How does the wishlist work?",
        answer:
          "Signed-in users can click the heart icon on any product card or product details page to save or remove listings. Your wishlist stays synchronized across pages and is accessible from your dashboard.",
      },
    ],
    links: [
      { label: "Browse Marketplace", href: "/listings" },
      { label: "Categories", href: "/categories" },
      { label: "My Orders", href: "/dashboard/buyer/orders" },
    ],
  },
  {
    id: "selling",
    title: "Selling & Listings",
    description:
      "Listing moderation, uploading photos, editing products, and managing sales.",
    icon: "selling",
    items: [
      {
        question: "How do I publish a product listing?",
        answer:
          "Approved sellers can open the Seller Dashboard and go to Add New Listing. Fill in the title, description, category, BDT price, condition, location, and upload images from your device or by image URL.",
      },
      {
        question: "Why is my new listing not visible publicly right away?",
        answer:
          "All newly submitted listings start in pending status until an administrator approves them. Approved listings appear publicly; rejected or removed listings remain hidden from public browsing.",
      },
      {
        question: "What does it mean if my listing is removed by an admin?",
        answer:
          "Published listings that violate marketplace rules may be removed by an administrator with a recorded reason. Removed listings are hidden from buyers instead of being permanently deleted, and can be restored to pending review if eligible.",
      },
    ],
    links: [
      { label: "Seller Dashboard", href: "/dashboard/seller" },
      { label: "Add New Listing", href: "/dashboard/seller/listings/new" },
    ],
  },
  {
    id: "payments",
    title: "Payments & Refunds",
    description:
      "SSLCommerz, Stripe test mode, unpaid order recovery, payment history, and demo refunds.",
    icon: "payments",
    items: [
      {
        question: "Which payment methods are supported?",
        answer:
          "AbarBazar supports SSLCommerz (sandbox) and Stripe (test mode) checkout. Payment status is verified securely on the backend before an order is marked as paid.",
      },
      {
        question: "What if I leave checkout or my payment fails?",
        answer:
          "You do not need to create a second order. Go to Buyer Dashboard → My Orders and use the Pay Now option on your eligible unpaid order to retry payment with SSLCommerz or Stripe.",
      },
      {
        question: "Where can I see my past payments?",
        answer:
          "Open Buyer Dashboard → Payment History to view all of your payment records, transaction references, gateways, timestamps, and statuses (Paid, Pending, Failed, or Refunded).",
      },
      {
        question: "How do refund requests work?",
        answer:
          "Buyers can submit an in-app refund request with a reason on eligible paid orders from My Orders. An administrator reviews pending requests and approves or rejects them inside the Admin Dashboard.",
      },
    ],
    links: [
      { label: "Payment History", href: "/dashboard/buyer/payments" },
      { label: "Safety Guidance", href: "/safety#payments" },
    ],
  },
  {
    id: "assistant",
    title: "AI Shopping Assistant",
    description:
      "Discover approved products, compare prices, and get instant marketplace help.",
    icon: "assistant",
    items: [
      {
        question: "What can the AbarBazar Assistant help me with?",
        answer:
          "The assistant searches actual approved and available AbarBazar listings to recommend products, compare options, and answer general questions about how the marketplace works.",
      },
      {
        question: "How do I open the assistant?",
        answer:
          "Click the floating sparkle button in the bottom-right corner of any page or dashboard, or use the AbarBazar Assistant button in the footer to open the chat dialog without leaving your current page.",
      },
    ],
  },
  {
    id: "support",
    title: "Contact & Support",
    description:
      "Getting in touch with the team, reporting concerns, and reading safety tips.",
    icon: "support",
    items: [
      {
        question: "How do I contact AbarBazar support?",
        answer:
          "Use the Contact Us page form to send an inquiry directly, or email hello@abarbazar.bd. Support is available Saturday through Thursday, 9:00 AM – 6:00 PM BST.",
      },
      {
        question: "How do I report a suspicious listing or user?",
        answer:
          "Submit the listing title, URL, and details through the Contact Us page so an administrator can investigate and take appropriate moderation action.",
      },
    ],
    links: [
      { label: "Contact Us", href: "/contact" },
      { label: "Safety Guidance", href: "/safety" },
    ],
  },
];

function CategoryIcon({ icon }: { icon: HelpCategory["icon"] }) {
  switch (icon) {
    case "account":
      return <UserCircle className="h-5 w-5" />;
    case "buying":
      return <ShoppingBag className="h-5 w-5" />;
    case "selling":
      return <Store className="h-5 w-5" />;
    case "payments":
      return <CreditCard className="h-5 w-5" />;
    case "assistant":
      return <Sparkles className="h-5 w-5" />;
    case "support":
      return <Headphones className="h-5 w-5" />;
  }
}

export function HelpCenterContent() {
  const [openKey, setOpenKey] = useState<string>("account-0");

  const handleToggle = (key: string) => {
    setOpenKey((prev) => (prev === key ? "" : key));
  };

  return (
    <>
      {/* Quick Category Cards */}
      <section className="bg-background py-12 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HELP_CATEGORIES.map((category) => (
              <a
                key={category.id}
                href={`#${category.id}`}
                className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/60"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <CategoryIcon icon={category.icon} />
                </span>
                <h2 className="mt-4 font-sans text-base font-semibold text-foreground group-hover:text-primary">
                  {category.title}
                </h2>
                <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                  {category.description}
                </p>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Expandable Topic Sections */}
      <section
        id="faq"
        className="scroll-mt-20 border-t border-border/60 bg-surface-low py-14 sm:py-16"
      >
        <div className="mx-auto max-w-4xl space-y-12 px-4 sm:px-6">
          {HELP_CATEGORIES.map((category) => (
            <div key={category.id} id={category.id} className="scroll-mt-24">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
                  <CategoryIcon icon={category.icon} />
                </span>
                <div>
                  <h2 className="font-display text-2xl text-foreground sm:text-[28px]">
                    {category.title}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {category.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {category.items.map((item, idx) => {
                  const key = `${category.id}-${idx}`;
                  const isOpen = openKey === key;
                  return (
                    <div
                      key={key}
                      className="overflow-hidden rounded-xl border border-border bg-card transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => handleToggle(key)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-foreground transition-colors hover:bg-surface-low/60"
                      >
                        <span>{item.question}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-primary transition-transform duration-200 ${
                            isOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                      {isOpen ? (
                        <div className="border-t border-border/60 px-5 pb-4 pt-3 text-sm leading-6 text-muted-foreground">
                          {item.answer}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>

              {category.links && category.links.length > 0 ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {category.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-xs font-medium text-primary transition-colors hover:border-primary hover:bg-primary/5"
                    >
                      {link.label} →
                    </Link>
                  ))}
                </div>
              ) : category.id === "assistant" ? (
                <div className="mt-4">
                  <OpenAssistantButton className="inline-flex h-9 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-xs font-semibold text-primary-foreground transition-colors hover:bg-primary/90">
                    <Sparkles className="h-3.5 w-3.5" />
                    Open AbarBazar Assistant
                  </OpenAssistantButton>
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
