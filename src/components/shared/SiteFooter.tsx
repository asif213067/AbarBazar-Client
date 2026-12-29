"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { OpenAssistantButton } from "@/components/shared/OpenAssistantButton";
import { SocialLinks } from "@/components/shared/SocialLinks";

const NAVIGATION_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Marketplace" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact Us" },
];

const MARKETPLACE_LINKS: Array<
  | { kind: "link"; href: string; label: string }
  | { kind: "assistant"; label: string }
> = [
  { kind: "link", href: "/register?role=seller", label: "Become a Seller" },
  { kind: "assistant", label: "AbarBazar Assistant" },
  { kind: "link", href: "/safety", label: "Safety Guidance" },
  { kind: "link", href: "/help", label: "Help Center" },
  { kind: "link", href: "/contact#faq", label: "FAQ" },
];

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const currentYear = new Date().getFullYear();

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
            <Link
              href="/"
              aria-label="AbarBazar Home"
              className="inline-flex items-center transition-opacity duration-150 hover:opacity-90"
            >
              <Image
                src="/images/logo.png"
                alt="AbarBazar — Give Good Things Another Life."
                width={200}
                height={67}
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">
              Give Good Things Another Life. Bangladesh&apos;s community-first
              marketplace for buying and selling trusted pre-owned products.
            </p>
            <div className="mt-4 space-y-1 text-xs text-muted-foreground">
              <p>Road 11, Banani, Dhaka 1213, Bangladesh</p>
              <p>hello@abarbazar.bd · +880 1711-000420</p>
            </div>
            <div className="mt-5">
              <SocialLinks />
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
                  {link.kind === "assistant" ? (
                    <OpenAssistantButton className="text-left text-sm text-muted-foreground transition-colors duration-150 hover:text-primary">
                      {link.label}
                    </OpenAssistantButton>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground transition-colors duration-150 hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  )}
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

        <div className="mt-12 border-t border-border pt-6 text-left text-xs text-muted-foreground sm:text-center lg:text-center">
          © {currentYear} AbarBazar. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
