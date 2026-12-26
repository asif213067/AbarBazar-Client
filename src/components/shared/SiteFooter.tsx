"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Leaf } from "lucide-react";
import { toast } from "sonner";

const NAVIGATION_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

const MARKETPLACE_LINKS = [
  { href: "/register?role=seller", label: "Become a Seller" },
  { href: "/assistant", label: "Bechedaw Assistant" },
  { href: "/safety", label: "Safety Guidelines" },
  { href: "/help", label: "Help Center" },
];

const SOCIAL_LINKS = [
  { label: "FB", href: "#", aria: "Facebook" },
  { label: "IG", href: "#", aria: "Instagram" },
  { label: "IN", href: "#", aria: "LinkedIn" },
];

export function SiteFooter() {
  const [email, setEmail] = useState("");

  const handleSubscribe = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Thanks for subscribing to AbarBazar updates!");
    setEmail("");
  };

  return (
    <footer className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Leaf className="h-4 w-4" strokeWidth={2.2} />
              </span>
              <span className="font-display text-xl tracking-tight text-foreground">
                AbarBazar
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Give Good Things Another Life. Bangladesh&apos;s community-first
              marketplace for buying and selling trusted pre-owned products.
            </p>
            <div className="mt-4 space-y-1 text-xs text-muted-foreground">
              <p>Road 11, Banani, Dhaka 1213, Bangladesh</p>
              <p>hello@abarbazar.bd · +880 1711-000420</p>
            </div>
            <div className="mt-5 flex items-center gap-2.5">
              {SOCIAL_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  aria-label={item.aria}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-card text-[11px] font-semibold text-foreground transition-colors duration-150 hover:border-primary hover:text-primary"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Navigation
            </h3>
            <ul className="mt-4 space-y-2.5">
              {NAVIGATION_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors duration-150 hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Marketplace Column */}
          <div className="lg:col-span-2">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Marketplace
            </h3>
            <ul className="mt-4 space-y-2.5">
              {MARKETPLACE_LINKS.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors duration-150 hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-sm font-semibold text-foreground">
              Stay Updated
            </h3>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">
              Get weekly curated pre-owned picks and community tips in your
              inbox.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="mt-4 flex flex-col gap-2.5 sm:flex-row"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.bd"
                aria-label="Email address for newsletter"
                className="h-10 flex-1 rounded-lg border border-border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 text-xs text-muted-foreground">
          © 2026 AbarBazar. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
