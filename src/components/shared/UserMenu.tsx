"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  Clock,
  LayoutDashboard,
  Loader2,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth";
import {
  getDashboardLinks,
  getRoleLabel,
  getUserInitials,
  type SessionUserProfile,
} from "@/types/auth";

interface UserMenuProps {
  user: SessionUserProfile;
  onSignedOut?: () => void;
}

export function UserAvatar({
  user,
  size = "sm",
}: {
  user: SessionUserProfile;
  size?: "sm" | "md";
}) {
  const avatarUrl = user.profileImage || user.image;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const initials = getUserInitials(user.name, user.email);
  const sizeClasses = size === "md" ? "h-10 w-10 text-sm" : "h-9 w-9 text-xs";

  if (avatarUrl && failedUrl !== avatarUrl) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={avatarUrl}
        alt={user.name || "User avatar"}
        onError={() => setFailedUrl(avatarUrl)}
        className={`${sizeClasses} shrink-0 rounded-full border border-border object-cover`}
      />
    );
  }

  return (
    <span
      className={`${sizeClasses} inline-flex shrink-0 items-center justify-center rounded-full border border-primary/20 bg-primary-container font-semibold text-on-primary-container`}
    >
      {initials}
    </span>
  );
}

export function UserMenu({ user, onSignedOut }: UserMenuProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const roleLabel = getRoleLabel(user);
  const dashboardLinks = getDashboardLinks(user);
  const isApprovedSeller =
    user.role === "seller" && user.sellerStatus === "approved";

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      setOpen(false);
      toast.success("You have been logged out.");
      onSignedOut?.();
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not log out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Open account menu"
        className="inline-flex items-center gap-1.5 rounded-full p-0.5 transition-colors duration-150 hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
      >
        <UserAvatar user={user} />
        <ChevronDown
          className={`h-3.5 w-3.5 text-muted-foreground transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 origin-top-right overflow-hidden rounded-xl border border-border bg-card shadow-lg"
        >
          {/* User Identity Header */}
          <div className="border-b border-border bg-surface-low/60 px-4 py-3">
            <div className="flex items-center gap-3">
              <UserAvatar user={user} size="md" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground">
                  {user.name || "AbarBazar User"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-container px-2.5 py-0.5 text-[11px] font-semibold text-on-primary-container">
                {user.role === "admin" && <ShieldCheck className="h-3 w-3" />}
                {isApprovedSeller && <Store className="h-3 w-3" />}
                {roleLabel}
              </span>
              {user.role !== "admin" && user.sellerStatus === "pending" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-container px-2.5 py-0.5 text-[11px] font-semibold text-tertiary">
                  <Clock className="h-3 w-3" />
                  Application Pending
                </span>
              )}
              {user.role !== "admin" && user.sellerStatus === "rejected" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2.5 py-0.5 text-[11px] font-semibold text-destructive">
                  Application Rejected
                </span>
              )}
            </div>
          </div>

          {/* Role-Aware Navigation */}
          <div className="p-1.5">
            {dashboardLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-low hover:text-primary"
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
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-low hover:text-foreground"
              >
                <Clock className="h-4 w-4 text-warning" />
                <span>Seller Status: Pending</span>
              </Link>
            )}

            {user.role !== "admin" && user.sellerStatus === "rejected" && (
              <Link
                href="/dashboard/buyer/become-seller"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-low hover:text-primary"
              >
                <RotateCcw className="h-4 w-4 text-primary" />
                <span>Reapply as Seller</span>
              </Link>
            )}
          </div>

          {/* Logout */}
          <div className="border-t border-border p-1.5">
            <button
              type="button"
              role="menuitem"
              onClick={handleLogout}
              disabled={signingOut}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-destructive transition-colors duration-150 hover:bg-destructive/10 disabled:opacity-60"
            >
              {signingOut ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <LogOut className="h-4 w-4" />
              )}
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
