"use client";

import { useState } from "react";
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
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNotifications } from "@/hooks/useNotifications";
import {
  formatRelativeNotificationTime,
  getNotificationHref,
  type NotificationDashboard,
  type NotificationItem,
  type NotificationType,
} from "@/types/notification";

interface NotificationsPageClientProps {
  dashboard: NotificationDashboard;
}

type ReadFilter = "all" | "unread";

function NotificationTypeIcon({ type }: { type: NotificationType }) {
  switch (type) {
    case "seller_application":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tertiary-container text-tertiary">
          <Store className="h-5 w-5" />
        </span>
      );
    case "listing_moderation":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
          <Tag className="h-5 w-5" />
        </span>
      );
    case "payment":
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
          <CreditCard className="h-5 w-5" />
        </span>
      );
    case "order":
    default:
      return (
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container text-foreground">
          <Package className="h-5 w-5" />
        </span>
      );
  }
}

export function NotificationsPageClient({
  dashboard,
}: NotificationsPageClientProps) {
  const router = useRouter();
  const [filter, setFilter] = useState<ReadFilter>("all");
  const [page, setPage] = useState(1);

  const {
    notifications,
    unreadCount,
    meta,
    isLoading,
    isError,
    refetch,
    markAsRead,
    markAllAsRead,
    isMarkingAllRead,
    deleteItem,
    deletingId,
  } = useNotifications({
    page,
    limit: 20,
    isRead: filter === "unread" ? false : undefined,
  });

  const handleFilterChange = (next: ReadFilter) => {
    setFilter(next);
    setPage(1);
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    const href = getNotificationHref(item, dashboard);
    if (!item.isRead) {
      try {
        await markAsRead(item.id);
      } catch {
        // Handled by hook toast
      }
    }
    if (href) {
      router.push(href);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-display text-2xl text-foreground">
            Notifications
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.`
              : "You are all caught up."}
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={unreadCount === 0 || isMarkingAllRead}
          onClick={() => void markAllAsRead()}
          className="h-9 gap-1.5 self-start px-3.5 text-xs font-semibold sm:self-auto"
        >
          {isMarkingAllRead ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <CheckCheck className="h-4 w-4" />
          )}
          Mark all as read
        </Button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { value: "all", label: "All Notifications" },
            { value: "unread", label: `Unread (${unreadCount})` },
          ] as const
        ).map((tab) => {
          const active = filter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => handleFilterChange(tab.value)}
              className={`inline-flex h-9 items-center rounded-full border px-4 text-xs font-semibold transition-colors ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary hover:text-primary"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Notification List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-card">
        {isLoading ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-16 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <p className="mt-3 text-sm font-semibold text-foreground">
              Failed to load notifications
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => void refetch()}
              className="mt-4"
            >
              Try Again
            </Button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-low text-muted-foreground">
              <Bell className="h-6 w-6" />
            </span>
            <p className="mt-3 text-sm font-semibold text-foreground">
              {filter === "unread"
                ? "No unread notifications"
                : "No notifications yet"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {filter === "unread"
                ? "Everything has been read."
                : "Account, order, payment, and approval updates will appear here."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-border/70">
            {notifications.map((item) => {
              const isDeleting = deletingId === item.id;
              return (
                <li
                  key={item.id}
                  className={`flex items-start gap-3 p-4 transition-colors sm:p-5 ${
                    !item.isRead ? "bg-primary-container/15" : ""
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleNotificationClick(item)}
                    className="flex min-w-0 flex-1 items-start gap-3.5 text-left"
                  >
                    <NotificationTypeIcon type={item.type} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p
                          className={`line-clamp-1 text-sm ${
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
                            className="h-2 w-2 shrink-0 rounded-full bg-primary"
                          />
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        {item.message}
                      </p>
                      <p className="mt-1.5 text-[11px] font-medium text-muted-foreground/80">
                        {formatRelativeNotificationTime(item.createdAt)}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    disabled={isDeleting}
                    onClick={() => void deleteItem(item.id)}
                    aria-label="Delete notification"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/5 hover:text-destructive disabled:opacity-50"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {meta && meta.totalPages > 1 ? (
        <div className="flex items-center justify-between border-t border-border pt-4">
          <p className="text-xs text-muted-foreground">
            Page {meta.page} of {meta.totalPages} ({meta.total} notifications)
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
