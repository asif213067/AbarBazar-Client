"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { toast } from "sonner";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  deleteNotification,
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "@/lib/notifications-api";
import type { FetchNotificationsParams } from "@/types/notification";

export const notificationKeys = {
  all: (userId?: string) => ["notifications", userId ?? "anon"] as const,
  list: (userId: string | undefined, params: FetchNotificationsParams) =>
    [
      "notifications",
      userId ?? "anon",
      "list",
      params.page ?? 1,
      params.limit ?? 20,
      params.isRead ?? "all",
    ] as const,
};

export function useNotifications(params: FetchNotificationsParams = {}) {
  const { user, isAuthenticated } = useCurrentUser();
  const queryClient = useQueryClient();
  const enabled = isAuthenticated && Boolean(user?.id);

  const query = useQuery({
    queryKey: notificationKeys.list(user?.id, params),
    queryFn: () => fetchNotifications(params),
    enabled,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
  });

  const invalidateAll = () =>
    queryClient.invalidateQueries({
      queryKey: notificationKeys.all(user?.id),
    });

  const markReadMutation = useMutation({
    mutationFn: (notificationId: string) =>
      markNotificationRead(notificationId),
    onSuccess: () => {
      void invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not mark notification as read."
      );
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: () => markAllNotificationsRead(),
    onSuccess: () => {
      void invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error
          ? err.message
          : "Could not mark all notifications as read."
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (notificationId: string) => deleteNotification(notificationId),
    onSuccess: () => {
      void invalidateAll();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not delete notification."
      );
    },
  });

  return {
    notifications: query.data?.notifications ?? [],
    unreadCount: query.data?.unreadCount ?? 0,
    meta: query.data?.meta,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    markAsRead: markReadMutation.mutateAsync,
    isMarkingRead: markReadMutation.isPending,
    markAllAsRead: markAllReadMutation.mutateAsync,
    isMarkingAllRead: markAllReadMutation.isPending,
    deleteItem: deleteMutation.mutateAsync,
    deletingId: deleteMutation.isPending ? deleteMutation.variables : null,
  };
}
