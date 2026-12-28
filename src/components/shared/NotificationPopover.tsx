"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Bell,
  CheckCheck,
  CreditCard,
  Loader2,
  Package,
  Store,
  Tag,
} from "lucide-react";
import { useNotifications } from "@/hooks/useNotifications";
import {
  formatRelativeNotificationTime,
  getNotificationHref,
  type NotificationDashboard,
  type NotificationItem,
  type NotificationType,
} from "@/types/notification";

interface NotificationPopoverProps {
  dashboard: NotificationDashboard;
  viewAllHref?: string;
}

const POPOVER_LIMIT = 8;

function NotificationIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case "seller_application":
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-tertiary-container text-tertiary">
          <Store className="h-4 w-4" />
        </span>
      );
    case "listing_moderation":
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
          <Tag className="h-4 w-4" />
        </span>
      );
    case "payment":
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-container text-on-primary-container">
          <CreditCard className="h-4 w-4" />
        </span>
      );
    case "order":
    default:
      return (
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container text-foreground">
          <Package className="h-4 w-4" />
        </span>
      );
  }
}

export function NotificationPopover({
  dashboard,
  viewAllHref,
}: NotificationPopoverProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const {
    notifications,
    unreadCount,
    isLoading,
    isError,
    refetch,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
  } = useNotifications({ page: 1, limit: POPOVER_LIMIT });

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const handleToggle = () => {
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        void refetch();
      }
      return next;
    });
  };

  const handleItemClick = async (notification: NotificationItem) => {
    const href = getNotificationHref(notification, dashboard);
    setOpen(false);

    if (!notification.isRead) {
      try {
        await markAsRead(notification.id);
      } catch {
        // Error toast is already handled by useNotifications
      }
    }

    if (href) {
      router.push(href);
    }
  };

  const badgeText = unreadCount > 99 ? "99+" : String(unreadCount);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggle}
        aria-label={
          unreadCount > 0
            ? `Notifications (${unreadCount} unread)`
            : "Notifications"
        }
        aria-haspopup="menu"
        aria-expanded={open}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full border bg-surface-low transition-colors ${
          open
            ? "border-primary text-primary"
            : "border-border text-muted-foreground hover:border-primary hover:text-primary"
        }`}
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[9px] font-bold text-primary-foreground">
            {badgeText}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Recent notifications"
          className="fixed inset-x-3 top-[4.25rem] z-50 flex max-h-[calc(100dvh-5.25rem)] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-lg sm:absolute sm:inset-x-auto sm:right-0 sm:top-11 sm:max-h-none sm:w-[22rem]"
        >
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
            <div className="flex min-w-0 items-center gap-2">
              <h2 className="truncate font-sans text-sm font-semibold text-foreground">
                Notifications
              </h2>
              {unreadCount > 0 ? (
                <span className="inline-flex shrink-0 items-center rounded-full bg-primary-container px-2 py-0.5 font-mono text-[10px] font-semibold text-on-primary-container">
                  {unreadCount} new
                </span>
              ) : null}
            </div>

            <button
              type="button"
              disabled={unreadCount === 0 || isMarkingAllRead}
              onClick={() => void markAllAsRead()}
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-primary transition-colors hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              {isMarkingAllRead ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CheckCheck className="h-3.5 w-3.5" />
              )}
              Mark all as read
            </button>
          </div>

          {/* Content */}
          <div className="min-h-0 flex-1 overflow-y-auto sm:max-h-96 sm:flex-none">
            {isLoading ? (
              <div className="space-y-3 p-4">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <div className="h-8 w-8 shrink-0 animate-pulse rounded-lg bg-surface-container" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3 w-3/4 animate-pulse rounded bg-surface-container" />
                      <div className="h-2.5 w-full animate-pulse rounded bg-surface-container" />
                    </div>
                  </div>
                ))}
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
                <AlertCircle className="h-6 w-6 text-destructive" />
                <p className="mt-2 text-xs font-semibold text-foreground">
                  Could not load notifications
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  className="mt-3 inline-flex h-8 items-center rounded-lg border border-border bg-surface-low px-3 text-xs font-semibold text-foreground hover:border-primary hover:text-primary"
                >
                  Try Again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-10 text-center">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-low text-muted-foreground">
                  <Bell className="h-5 w-5" />
                </span>
                <p className="mt-2.5 text-xs font-semibold text-foreground">
                  No notifications yet
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Updates about orders, payments, and approvals will appear
                  here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border/60">
                {notifications.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => void handleItemClick(item)}
                      className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-surface-low/80 ${
                        !item.isRead ? "bg-primary-container/15" : ""
                      }`}
                    >
                      <NotificationIcon type={item.type} />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p
                            className={`line-clamp-1 text-xs ${
                              !item.isRead
                                ? "font-semibold text-foreground"
                                : "font-medium text-foreground/90"
                            }`}
                          >
                            {item.title}
                          </p>
                          {!item.isRead ? (
                            <span
                              aria-label="Unread"
                              className="mt-1 h-2 w-2 shrink-0 rounded-full bg-primary"
                            />
                          ) : null}
                        </div>
                        <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-muted-foreground">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[10px] font-medium text-muted-foreground/80">
                          {formatRelativeNotificationTime(item.createdAt)}
                        </p>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Footer */}
          {viewAllHref ? (
            <div className="shrink-0 border-t border-border/70 bg-surface-low/50 px-4 py-2.5 text-center">
              <Link
                href={viewAllHref}
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-primary hover:underline"
              >
                View all notifications
              </Link>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
