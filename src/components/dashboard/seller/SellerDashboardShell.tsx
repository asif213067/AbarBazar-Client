"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Clock,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Store,
  Tag,
  UserCog,
  X,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/UserMenu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { authClient } from "@/lib/auth";
import { fetchMySellerListings, fetchSellerOrders } from "@/lib/seller-api";
import { getRoleLabel } from "@/types/auth";

const SIDEBAR_ITEMS = [
  { href: "/dashboard/seller", label: "Overview", icon: LayoutGrid, exact: true },
  {
    href: "/dashboard/seller/listings",
    label: "My Listings",
    icon: Tag,
    exact: true,
    badgeKey: "listings" as const,
  },
  {
    href: "/dashboard/seller/listings/new",
    label: "Add New Listing",
    icon: PlusCircle,
  },
  {
    href: "/dashboard/seller/orders",
    label: "Orders / Sales",
    icon: Package,
    badgeKey: "orders" as const,
  },
  { href: "/dashboard/seller/reviews", label: "Reviews", icon: Star },
  { href: "/dashboard/seller/profile", label: "Profile Settings", icon: UserCog },
];

function getPageTitle(pathname: string): string {
  if (pathname.includes("/listings/") && pathname.endsWith("/edit")) {
    return "Edit Listing";
  }
  const match = SIDEBAR_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );
  return match?.label ?? "Seller Dashboard";
}

export function SellerDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isPending } = useCurrentUser();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isApprovedSeller =
    Boolean(user) &&
    user?.role === "seller" &&
    user?.sellerStatus === "approved";

  const { data: listingsData } = useQuery({
    queryKey: ["seller-listings", user?.id, "badge"],
    queryFn: () => fetchMySellerListings({ page: 1, limit: 1 }),
    enabled: isApprovedSeller,
  });

  const { data: ordersData } = useQuery({
    queryKey: ["seller-orders", user?.id, "badge"],
    queryFn: () => fetchSellerOrders({ page: 1, limit: 1 }),
    enabled: isApprovedSeller,
  });

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isPending, isAuthenticated, router]);

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      toast.success("You have been logged out.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    }
  };

  if (isPending || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin text-primary" />
          <span>Loading seller dashboard...</span>
        </div>
      </div>
    );
  }

  // Restrict seller dashboard strictly to approved sellers
  if (!isApprovedSeller) {
    const isPendingSeller = user.sellerStatus === "pending";
    const isRejectedSeller = user.sellerStatus === "rejected";

    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <span
            className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${
              isRejectedSeller
                ? "bg-destructive/10 text-destructive"
                : isPendingSeller
                  ? "bg-tertiary-container text-tertiary"
                  : "bg-primary-container text-on-primary-container"
            }`}
          >
            {isRejectedSeller ? (
              <XCircle className="h-6 w-6" />
            ) : isPendingSeller ? (
              <Clock className="h-6 w-6" />
            ) : (
              <Store className="h-6 w-6" />
            )}
          </span>

          <h1 className="mt-4 font-display text-2xl text-foreground">
            {isPendingSeller
              ? "Seller Application Pending"
              : isRejectedSeller
                ? "Seller Application Rejected"
                : "Approved Seller Access Required"}
          </h1>

          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {isPendingSeller
              ? "Your seller application is currently under admin review. You will be able to access the Seller Dashboard once approved."
              : isRejectedSeller
                ? "Your previous seller application was not approved. You can review the feedback and submit a new application."
                : "Only approved sellers can access the Seller Dashboard. Submit a seller application from your buyer account to get started."}
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Link
              href="/dashboard/buyer/become-seller"
              className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {isPendingSeller
                ? "View Application Status"
                : isRejectedSeller
                  ? "Reapply as Seller"
                  : "Apply to Become a Seller"}
            </Link>
            <Link
              href="/dashboard/buyer"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
            >
              Buyer Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalListingsCount = listingsData?.meta.total ?? 0;
  const totalOrdersCount = ordersData?.meta.total ?? 0;
  const pageTitle = getPageTitle(pathname);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-border/70 px-5">
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/images/logo.png"
              alt="AbarBazar"
              width={136}
              height={46}
              priority
              className="h-7 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close sidebar"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="px-5 pt-4 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Seller Account
        </p>

        {/* Nav Items */}
        <nav
          aria-label="Seller dashboard navigation"
          className="mt-2 space-y-1 px-3"
        >
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            const badgeValue =
              item.badgeKey === "listings"
                ? totalListingsCount
                : item.badgeKey === "orders"
                  ? totalOrdersCount
                  : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setDrawerOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                  active
                    ? "bg-primary-container font-semibold text-on-primary-container"
                    : "font-medium text-muted-foreground hover:bg-surface-low hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {badgeValue > 0 && (
                  <span
                    className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-semibold ${
                      active
                        ? "bg-primary text-primary-foreground"
                        : "bg-surface-container text-foreground"
                    }`}
                  >
                    {badgeValue}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Links */}
      <div className="space-y-1 border-t border-border/70 p-3">
        <Link
          href="/dashboard/buyer"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-low hover:text-primary"
        >
          <ShoppingBag className="h-4 w-4 text-primary" />
          <span>Buyer Dashboard</span>
        </Link>
        <Link
          href="/listings"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-low hover:text-primary"
        >
          <Store className="h-4 w-4 text-primary" />
          <span>Back to Marketplace</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:block">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative z-10 h-full w-64 bg-card shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open seller menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-xl text-foreground sm:text-2xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/seller/orders"
              aria-label="Seller orders"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-low text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Bell className="h-4 w-4" />
            </Link>
            <Link
              href="/dashboard/seller/profile"
              className="flex items-center gap-2.5 rounded-full border border-border bg-surface-low py-1 pl-1 pr-3 transition-colors hover:border-primary"
            >
              <UserAvatar user={user} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold text-foreground">
                  {user.businessName || user.name || "Seller"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {getRoleLabel(user)}
                </p>
              </div>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
