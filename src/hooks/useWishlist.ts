"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  addWishlistItem,
  ApiRequestError,
  fetchWishlist,
  removeWishlistItem,
} from "@/lib/api";
import { authClient } from "@/lib/auth";
import type { WishlistItem } from "@/types/marketplace";

export const WISHLIST_QUERY_KEY = ["wishlist"] as const;

export function getWishlistQueryKey(userId: string) {
  return [...WISHLIST_QUERY_KEY, userId] as const;
}

interface ToggleWishlistVars {
  listingId: string;
  shouldRemove: boolean;
}

interface ToggleWishlistContext {
  previous: WishlistItem[] | undefined;
  queryKey: readonly ["wishlist", string];
}

export function useWishlist() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = authClient.useSession();
  const userId = session?.user?.id ?? null;

  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const pendingRef = useRef<Set<string>>(new Set());

  const queryKey = useMemo(
    () => (userId ? getWishlistQueryKey(userId) : WISHLIST_QUERY_KEY),
    [userId]
  );

  const {
    data: items = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: fetchWishlist,
    enabled: Boolean(userId),
    staleTime: 30 * 1000,
  });

  const wishlistedIds = useMemo(
    () => new Set(items.map((item) => item.listingId)),
    [items]
  );

  const isWishlisted = useCallback(
    (listingId: string) => Boolean(userId) && wishlistedIds.has(listingId),
    [userId, wishlistedIds]
  );

  const isPendingFor = useCallback(
    (listingId: string) => pendingIds.includes(listingId),
    [pendingIds]
  );

  const markPending = useCallback((listingId: string, active: boolean) => {
    if (active) {
      pendingRef.current.add(listingId);
    } else {
      pendingRef.current.delete(listingId);
    }
    setPendingIds(Array.from(pendingRef.current));
  }, []);

  const mutation = useMutation<
    unknown,
    Error,
    ToggleWishlistVars,
    ToggleWishlistContext | undefined
  >({
    mutationFn: async ({ listingId, shouldRemove }) => {
      if (shouldRemove) {
        return removeWishlistItem(listingId);
      }
      return addWishlistItem(listingId);
    },
    onMutate: async ({ listingId, shouldRemove }) => {
      if (!userId) return undefined;

      const userKey = getWishlistQueryKey(userId);
      await queryClient.cancelQueries({ queryKey: userKey });

      const previous = queryClient.getQueryData<WishlistItem[]>(userKey);

      queryClient.setQueryData<WishlistItem[]>(userKey, (current = []) => {
        if (shouldRemove) {
          return current.filter((item) => item.listingId !== listingId);
        }
        if (current.some((item) => item.listingId === listingId)) {
          return current;
        }
        const optimisticItem: WishlistItem = {
          id: `optimistic-${listingId}`,
          userId,
          listingId,
          isAvailable: true,
          isDeleted: false,
          listing: null,
          createdAt: new Date().toISOString(),
        };
        return [optimisticItem, ...current];
      });

      return { previous, queryKey: userKey };
    },
    onSuccess: (_data, { shouldRemove }) => {
      toast.success(
        shouldRemove ? "Removed from wishlist." : "Added to wishlist!"
      );
    },
    onError: (error, { shouldRemove }, context) => {
      if (error instanceof ApiRequestError && error.status === 401) {
        if (context) {
          queryClient.setQueryData(context.queryKey, context.previous);
        }
        toast.info("Please log in to save listings to your wishlist.");
        router.push("/login");
        return;
      }

      // If backend says it already exists when adding, keep optimistic state and sync.
      if (
        error instanceof ApiRequestError &&
        error.status === 409 &&
        !shouldRemove
      ) {
        toast.info("Already in your wishlist.");
        return;
      }

      // If removing an item that was already removed elsewhere, sync silently.
      if (
        error instanceof ApiRequestError &&
        error.status === 404 &&
        shouldRemove
      ) {
        return;
      }

      if (context) {
        queryClient.setQueryData(context.queryKey, context.previous);
      }

      toast.error(
        error instanceof ApiRequestError
          ? error.message
          : "Could not update wishlist. Please try again."
      );
    },
    onSettled: (_data, _error, { listingId }, context) => {
      markPending(listingId, false);
      if (context) {
        void queryClient.invalidateQueries({ queryKey: context.queryKey });
      }
    },
  });

  const toggleWishlist = useCallback(
    (listingId: string) => {
      if (!userId) {
        toast.info("Please log in to save listings to your wishlist.");
        router.push("/login");
        return;
      }

      if (pendingRef.current.has(listingId)) {
        return;
      }

      markPending(listingId, true);
      const shouldRemove = wishlistedIds.has(listingId);
      mutation.mutate({ listingId, shouldRemove });
    },
    [userId, router, markPending, wishlistedIds, mutation]
  );

  return {
    items: userId ? items : [],
    wishlistedIds,
    isWishlisted,
    isPendingFor,
    isLoading: Boolean(userId) && isLoading,
    isError,
    refetch,
    toggleWishlist,
  };
}
