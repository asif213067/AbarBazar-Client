"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  CreditCard,
  Heart,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Package,
  Star,
  Store,
  UserCog,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { NotificationPopover } from "@/components/shared/NotificationPopover";
import { UserAvatar } from "@/components/shared/UserMenu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useWishlist } from "@/hooks/useWishlist";
import { authClient } from "@/lib/auth";
import { fetchMyOrders } from "@/lib/buyer-api";
import { getRoleLabel } from "@/types/auth";

const SIDEBAR_ITEMS = [
  { href: "/dashboard/buyer", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/buyer/orders", label: "My Orders", icon: Package, badgeKey: "orders" as const },
  { href: "/dashboard/buyer/payments", label: "Payment History", icon: CreditCard },
  { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart, badgeKey: "wishlist" as const },
  { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: Star },
  { href: "/dashboard/buyer/profile", label: "Profile Settings", icon: UserCog },
  { href: "/dashboard/buyer/become-seller", label: "Become a Seller", icon: Store },
];

function getPageTitle(pathname: string): string {
  if (pathname.startsWith("/dashboard/buyer/notifications")) {
    return "Notifications";
  }
  if (
    pathname.startsWith("/dashboard/buyer/orders/") &&
    pathname !== "/dashboard/buyer/orders/"
  ) {
    return "Order Details";
  }
  const match = SIDEBAR_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );
  return match?.label ?? "Buyer Dashboard";
}

export function BuyerDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isPending } = useCurrentUser();
  const { items: wishlistItems } = useWishlist();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const { data: ordersData } = useQuery({
    queryKey: ["buyer-orders", user?.id, "summary"],
    queryFn: () => fetchMyOrders({ page: 1, limit: 20 }),
    enabled: Boolean(user?.id),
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
          <span>Loading your dashboard...</span>
        </div>
      </div>
    );
  }

  const totalOrdersCount = ordersData?.meta.total ?? 0;
  const wishlistCount = wishlistItems.length;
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
          {getRoleLabel(user)} Account
        </p>

        {/* Nav Items */}
        <nav aria-label="Buyer dashboard navigation" className="mt-2 space-y-1 px-3">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);

            // Hide "Become a Seller" for already-approved sellers and admins
            if (
              item.href === "/dashboard/buyer/become-seller" &&
              (user.role === "admin" ||
                (user.role === "seller" && user.sellerStatus === "approved"))
            ) {
              return null;
            }

            const badgeValue =
              item.badgeKey === "orders"
                ? totalOrdersCount
                : item.badgeKey === "wishlist"
                  ? wishlistCount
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
          href="/listings"
          onClick={() => setDrawerOpen(false)}
          className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-surface-low hover:text-primary"
        >
          <LayoutGrid className="h-4 w-4 text-primary" />
          <span>Browse Marketplace</span>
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
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open dashboard menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="font-display text-xl text-foreground sm:text-2xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <NotificationPopover
              dashboard="buyer"
              viewAllHref="/dashboard/buyer/notifications"
            />
            <Link
              href="/dashboard/buyer/profile"
              className="flex items-center gap-2.5 rounded-full border border-border bg-surface-low py-1 pl-1 pr-3 transition-colors hover:border-primary"
            >
              <UserAvatar user={user} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="max-w-[120px] truncate text-xs font-semibold text-foreground">
                  {user.name || "Buyer"}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {getRoleLabel(user)}
                </p>
              </div>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
