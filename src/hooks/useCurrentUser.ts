"use client";

import { useCallback, useEffect, useState } from "react";
import { authClient } from "@/lib/auth";
import { getServerBaseUrl } from "@/lib/api";
import type { ApiResponse } from "@/types/marketplace";
import type {
  SellerStatus,
  SessionUserProfile,
  UserRole,
} from "@/types/auth";

function normalizeRole(value: unknown): UserRole {
  if (value === "admin" || value === "seller" || value === "user") {
    return value;
  }
  return "user";
}

function normalizeSellerStatus(value: unknown): SellerStatus | null {
  if (value === "pending" || value === "approved" || value === "rejected") {
    return value;
  }
  return null;
}

async function loadUserProfile(
  userId: string
): Promise<SessionUserProfile | null> {
  try {
    const res = await fetch(`${getServerBaseUrl()}/api/v1/users/me`, {
      credentials: "include",
      cache: "no-store",
    });

    if (!res.ok) {
      return null;
    }

    const json = (await res.json()) as ApiResponse<SessionUserProfile>;
    if (!json.data || json.data.id !== userId) {
      return null;
    }

    return {
      id: json.data.id,
      name: json.data.name,
      email: json.data.email,
      image: json.data.image ?? null,
      profileImage: json.data.profileImage ?? null,
      role: normalizeRole(json.data.role),
      sellerStatus: normalizeSellerStatus(json.data.sellerStatus),
      businessName: json.data.businessName ?? null,
      isBanned: Boolean(json.data.isBanned),
    };
  } catch {
    return null;
  }
}

export function useCurrentUser() {
  const {
    data: session,
    isPending,
    refetch: refetchSession,
  } = authClient.useSession();
  const sessionUserId = session?.user?.id ?? null;

  const [profile, setProfile] = useState<SessionUserProfile | null>(null);
  const [loadedForId, setLoadedForId] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionUserId) {
      return;
    }

    let cancelled = false;
    void loadUserProfile(sessionUserId).then((nextProfile) => {
      if (cancelled) return;
      setProfile(nextProfile);
      setLoadedForId(sessionUserId);
    });

    return () => {
      cancelled = true;
    };
  }, [sessionUserId]);

  const user: SessionUserProfile | null = session?.user
    ? profile && profile.id === session.user.id
      ? profile
      : {
          id: session.user.id,
          name: session.user.name || "",
          email: session.user.email || "",
          image: session.user.image ?? null,
          profileImage: null,
          // Never assume elevated privileges before DB verification completes.
          role: "user",
          sellerStatus: null,
          businessName: null,
          isBanned: false,
        }
    : null;

  const refetch = useCallback(async () => {
    await refetchSession();
    if (sessionUserId) {
      const nextProfile = await loadUserProfile(sessionUserId);
      setProfile(nextProfile);
      setLoadedForId(sessionUserId);
    }
  }, [refetchSession, sessionUserId]);

  const isLoadingProfile =
    Boolean(sessionUserId) && loadedForId !== sessionUserId;

  return {
    user,
    isAuthenticated: Boolean(session?.user),
    isPending: isPending || isLoadingProfile,
    refetch,
  };
}
