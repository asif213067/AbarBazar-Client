import { ApiRequestError, getServerBaseUrl } from "@/lib/api";
import type { ApiResponse } from "@/types/marketplace";
import type {
  FetchNotificationsParams,
  NotificationItem,
  PaginatedNotificationsResponse,
} from "@/types/notification";

const base = () => getServerBaseUrl();

export async function fetchNotifications(
  params: FetchNotificationsParams = {}
): Promise<PaginatedNotificationsResponse> {
  const url = new URL(`${base()}/api/v1/notifications`);
  url.searchParams.set("page", String(params.page ?? 1));
  url.searchParams.set("limit", String(params.limit ?? 20));
  if (typeof params.isRead === "boolean") {
    url.searchParams.set("isRead", String(params.isRead));
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    cache: "no-store",
  });

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<{
      notifications: NotificationItem[];
      unreadCount: number;
    }>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Failed to load notifications."
    );
  }

  return {
    notifications: Array.isArray(json.data?.notifications)
      ? json.data.notifications
      : [],
    unreadCount:
      typeof json.data?.unreadCount === "number" ? json.data.unreadCount : 0,
    meta: json.meta ?? {
      page: params.page ?? 1,
      limit: params.limit ?? 20,
      total: 0,
      totalPages: 0,
    },
  };
}

export async function markNotificationRead(
  notificationId: string
): Promise<NotificationItem> {
  const res = await fetch(
    `${base()}/api/v1/notifications/${encodeURIComponent(notificationId)}/read`,
    {
      method: "PATCH",
      credentials: "include",
    }
  );

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<NotificationItem>
  >;

  if (!res.ok || !json.data) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not mark notification as read."
    );
  }

  return json.data;
}

export async function markAllNotificationsRead(): Promise<{
  updatedCount: number;
}> {
  const res = await fetch(`${base()}/api/v1/notifications/read-all`, {
    method: "PATCH",
    credentials: "include",
  });

  const json = (await res.json().catch(() => ({}))) as Partial<
    ApiResponse<{ updatedCount: number }>
  >;

  if (!res.ok) {
    throw new ApiRequestError(
      res.status,
      json.message || "Could not mark all notifications as read."
    );
  }

  return json.data ?? { updatedCount: 0 };
}

export async function deleteNotification(
  notificationId: string
): Promise<void> {
  const res = await fetch(
    `${base()}/api/v1/notifications/${encodeURIComponent(notificationId)}`,
    {
      method: "DELETE",
      credentials: "include",
    }
  );

  if (!res.ok) {
    const json = (await res.json().catch(() => ({}))) as Partial<
      ApiResponse<unknown>
    >;
    throw new ApiRequestError(
      res.status,
      json.message || "Could not delete notification."
    );
  }
}
