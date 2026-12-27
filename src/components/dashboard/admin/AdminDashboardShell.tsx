"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  CreditCard,
  FolderOpen,
  LayoutGrid,
  Loader2,
  LogOut,
  Menu,
  Package,
  ShieldAlert,
  ShieldCheck,
  Star,
  Store,
  Tag,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/UserMenu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchAdminOverviewAnalytics } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { authClient } from "@/lib/auth";
import { getDashboardLinks, getRoleLabel } from "@/types/auth";

const SIDEBAR_ITEMS = [
  {
    href: "/dashboard/admin",
    label: "Overview",
    icon: LayoutGrid,
    exact: true,
  },
  { href: "/dashboard/admin/users", label: "User Management", icon: Users },
  {
    href: "/dashboard/admin/seller-applications",
    label: "Seller Applications",
    icon: Store,
    badgeKey: "sellerApplications" as const,
  },
  {
    href: "/dashboard/admin/listings",
    label: "Listing Management",
    icon: Tag,
    badgeKey: "pendingListings" as const,
  },
  {
    href: "/dashboard/admin/categories",
    label: "Category Management",
    icon: FolderOpen,
  },
  { href: "/dashboard/admin/orders", label: "Order Management", icon: Package },
  {
    href: "/dashboard/admin/payments",
    label: "Payment Management",
    icon: CreditCard,
  },
  {
    href: "/dashboard/admin/reviews",
    label: "Review Moderation",
    icon: Star,
  },
];

function getPageTitle(pathname: string): string {
  const match = SIDEBAR_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );
  return match?.label ?? "Admin Dashboard";
}

export function AdminDashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAuthenticated, isPending } = useCurrentUser();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdmin = Boolean(user && user.role === "admin");

  const { data: overview } = useQuery({
    queryKey: adminKeys.analytics.overview,
    queryFn: fetchAdminOverviewAnalytics,
    enabled: isAdmin,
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
          <span>Loading admin dashboard...</span>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const primaryDashboard = getDashboardLinks(user)[0];
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
        <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl text-foreground">
            Admin access required
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            This dashboard is restricted to administrator accounts. Your
            account does not have permission to view or manage marketplace
            operations.
          </p>
          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            {primaryDashboard ? (
              <Link
                href={primaryDashboard.href}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                {primaryDashboard.label}
              </Link>
            ) : null}
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:bg-surface-low"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingApplications = overview?.sellerApplications.byStatus.pending ?? 0;
  const pendingListings = overview?.listings.byStatus.pending ?? 0;
  const pageTitle = getPageTitle(pathname);

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col justify-between">
      <div className="min-h-0 flex-1 overflow-y-auto">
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
            aria-label="Close admin menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-foreground lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="px-5 pt-4 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Admin Account
        </p>

        <nav
          aria-label="Admin dashboard navigation"
          className="mt-2 space-y-1 px-3 pb-4"
        >
          {SIDEBAR_ITEMS.map((item, index) => {
            const Icon = item.icon;
            const active = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            const badgeValue =
              item.badgeKey === "sellerApplications"
                ? pendingApplications
                : item.badgeKey === "pendingListings"
                  ? pendingListings
                  : 0;

            return (
              <div key={item.href}>
                {index === 1 ? (
                  <p className="px-3 pb-1.5 pt-4 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground/80">
                    Management
                  </p>
                ) : null}
                <Link
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 ${
                    active
                      ? "bg-primary-container font-semibold text-on-primary-container"
                      : "font-medium text-muted-foreground hover:bg-surface-low hover:text-foreground"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {badgeValue > 0 ? (
                    <span
                      className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full px-1.5 font-mono text-[10px] font-semibold ${
                        active
                          ? "bg-primary text-primary-foreground"
                          : "bg-tertiary-container text-tertiary"
                      }`}
                    >
                      {badgeValue > 99 ? "99+" : badgeValue}
                    </span>
                  ) : null}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      <div className="space-y-1 border-t border-border/70 p-3">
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
          onClick={() => void handleLogout()}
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
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-border bg-card lg:block">
        {renderSidebarContent()}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-64 bg-card shadow-xl">
            {renderSidebarContent()}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open admin menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <h1 className="truncate font-display text-xl text-foreground sm:text-2xl">
              {pageTitle}
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
            <Link
              href="/dashboard/admin/seller-applications"
              aria-label="Pending seller applications"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border bg-surface-low text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Bell className="h-4 w-4" />
              {pendingApplications > 0 ? (
                <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-tertiary-container px-1 font-mono text-[9px] font-bold text-tertiary">
                  {pendingApplications > 9 ? "9+" : pendingApplications}
                </span>
              ) : null}
            </Link>
            <div className="flex items-center gap-2.5 rounded-full border border-border bg-surface-low py-1 pl-1 pr-2.5 sm:pr-3">
              <UserAvatar user={user} size="sm" />
              <div className="hidden text-left sm:block">
                <p className="max-w-[140px] truncate text-xs font-semibold text-foreground">
                  {user.name || "Administrator"}
                </p>
                <p className="flex items-center gap-1 text-[10px] text-muted-foreground">
                  <ShieldCheck className="h-2.5 w-2.5 text-primary" />
                  {getRoleLabel(user)}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
