"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Clock,
  LayoutDashboard,
  LogOut,
  Menu,
  RotateCcw,
  Search,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { authClient } from "@/lib/auth";
import { getDashboardLinks, getRoleLabel } from "@/types/auth";
import { UserAvatar, UserMenu } from "./UserMenu";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Browse Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/about", label: "About Us" },
  { href: "/contact", label: "Contact" },
];

function isNavLinkActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isPending } = useCurrentUser();
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    if (trimmed) {
      router.push(`/listings?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/listings");
    }
  };

  const handleMobileLogout = async () => {
    try {
      await authClient.signOut();
      setMobileMenuOpen(false);
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="AbarBazar Home"
          className="flex shrink-0 items-center transition-opacity duration-150 hover:opacity-90"
        >
          <Image
            src="/images/logo.png"
            alt="AbarBazar — Give Good Things Another Life."
            width={180}
            height={60}
            priority
            className="h-8 w-auto object-contain sm:h-9"
          />
        </Link>

        {/* Desktop Nav Links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-6 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isNavLinkActive(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-0.5 after:w-full after:origin-left after:rounded-full after:bg-primary after:transition-transform after:duration-200 after:ease-out ${
                  active
                    ? "font-semibold text-primary after:scale-x-100"
                    : "font-medium text-muted-foreground after:scale-x-0 hover:text-primary"
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Search + Auth State */}
        <div className="hidden items-center gap-3 md:flex">
          <form onSubmit={handleSearch} className="relative">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products and categories..."
              aria-label="Search products and categories"
              className="h-9 w-56 rounded-full border border-border bg-surface-low pl-3.5 pr-9 text-xs text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus:border-primary focus:bg-card focus:outline-none xl:w-64"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors duration-150 hover:text-primary"
            >
              <Search className="h-3.5 w-3.5" />
            </button>
          </form>

          {isPending ? (
            <span
              aria-hidden="true"
              className="h-9 w-9 animate-pulse rounded-full bg-surface-container"
            />
          ) : isAuthenticated && user ? (
            <UserMenu user={user} />
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-card px-4 text-sm font-semibold text-foreground transition-colors duration-150 hover:bg-surface-low"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition-colors duration-150 hover:bg-primary/90"
              >
                Create Account
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 pb-5 pt-3 md:hidden">
          <form onSubmit={handleSearch} className="relative mb-4">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products and categories..."
              aria-label="Search products and categories"
              className="h-10 w-full rounded-full border border-border bg-surface-low pl-4 pr-10 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {NAV_LINKS.map((link) => {
              const active = isNavLinkActive(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`rounded-lg border-l-2 px-3 py-2 text-sm transition-colors duration-200 ${
                    active
                      ? "border-primary bg-primary-container/30 font-semibold text-primary"
                      : "border-transparent font-medium text-foreground hover:bg-surface-low hover:text-primary"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {isPending ? (
            <div className="mt-4 h-12 animate-pulse rounded-lg bg-surface-container" />
          ) : isAuthenticated && user ? (
            <div className="mt-4 space-y-2 border-t border-border pt-4">
              <div className="flex items-center gap-3 px-1">
                <UserAvatar user={user} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {user.name || "AbarBazar User"}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {user.email} · {getRoleLabel(user)}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-1">
                {getDashboardLinks(user).map((item) => (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-low hover:text-primary"
                  >
                    {item.key === "admin" ? (
                      <ShieldCheck className="h-4 w-4 text-primary" />
                    ) : item.key === "seller" ? (
                      <Store className="h-4 w-4 text-primary" />
                    ) : (
                      <LayoutDashboard className="h-4 w-4 text-primary" />
                    )}
                    <span>{item.label}</span>
                  </Link>
                ))}

                {user.role !== "admin" && user.sellerStatus === "pending" && (
                  <Link
                    href="/dashboard/buyer/become-seller"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-low"
                  >
                    <Clock className="h-4 w-4 text-warning" />
                    <span>Seller Status: Pending</span>
                  </Link>
                )}

                {user.role !== "admin" && user.sellerStatus === "rejected" && (
                  <Link
                    href="/dashboard/buyer/become-seller"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground hover:bg-surface-low hover:text-primary"
                  >
                    <RotateCcw className="h-4 w-4 text-primary" />
                    <span>Reapply as Seller</span>
                  </Link>
                )}

                <button
                  type="button"
                  onClick={handleMobileLogout}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="mt-4 flex gap-2.5">
              <Link
                href="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-border bg-card text-sm font-semibold text-foreground"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="inline-flex h-10 flex-1 items-center justify-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
