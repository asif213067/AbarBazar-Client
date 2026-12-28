import type { PaginationMeta } from "./marketplace";

export type NotificationType =
  | "seller_application"
  | "listing_moderation"
  | "order"
  | "payment";

export type NotificationDashboard = "buyer" | "seller" | "admin";

export interface NotificationItem {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  relatedId: string | null;
  relatedType: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedNotificationsResponse {
  notifications: NotificationItem[];
  unreadCount: number;
  meta: PaginationMeta;
}

export interface FetchNotificationsParams {
  page?: number;
  limit?: number;
  isRead?: boolean;
}

export function formatRelativeNotificationTime(dateString: string): string {
  const timestamp = new Date(dateString).getTime();
  if (Number.isNaN(timestamp)) return "";

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;

  return new Date(timestamp).toLocaleDateString("en-BD", {
    day: "numeric",
    month: "short",
    year: diffDays >= 365 ? "numeric" : undefined,
  });
}

export function getNotificationHref(
  notification: NotificationItem,
  dashboard: NotificationDashboard
): string | null {
  switch (notification.type) {
    case "seller_application":
      if (dashboard === "admin") return "/dashboard/admin/seller-applications";
      if (dashboard === "buyer") return "/dashboard/buyer/become-seller";
      return "/dashboard/seller";

    case "listing_moderation":
      if (dashboard === "admin") return "/dashboard/admin/listings";
      if (dashboard === "seller") return "/dashboard/seller/listings";
      return notification.relatedId
        ? `/listings/${notification.relatedId}`
        : "/listings";

    case "payment":
      if (notification.relatedType === "refundRequest") {
        if (dashboard === "admin") return "/dashboard/admin/refunds";
        if (dashboard === "buyer") return "/dashboard/buyer/orders";
        return "/dashboard/seller/orders";
      }
      if (dashboard === "admin") return "/dashboard/admin/payments";
      if (dashboard === "seller") return "/dashboard/seller/orders";
      return "/dashboard/buyer/orders";

    case "order":
      if (dashboard === "admin") return "/dashboard/admin/orders";
      if (dashboard === "seller") return "/dashboard/seller/orders";
      return "/dashboard/buyer/orders";

    default:
      return null;
  }
}
