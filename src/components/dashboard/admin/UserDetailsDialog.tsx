"use client";

import { useQuery } from "@tanstack/react-query";
import { ShieldCheck } from "lucide-react";
import { fetchAdminUser } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import {
  formatAdminDateTime,
  formatRoleLabel,
  formatSellerStatusLabel,
  getRoleTone,
  getSellerStatusTone,
} from "@/types/admin";
import { AdminAvatar } from "./AdminAvatar";
import { AdminBadge } from "./AdminBadge";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";
import { AdminErrorState } from "./AdminStates";

export function UserDetailsDialog({
  userId,
  onClose,
}: {
  userId: string | null;
  onClose: () => void;
}) {
  if (!userId) return null;
  return <UserDetailsContent userId={userId} onClose={onClose} />;
}

function UserDetailsContent({
  userId,
  onClose,
}: {
  userId: string;
  onClose: () => void;
}) {
  const userQuery = useQuery({
    queryKey: adminKeys.users.detail(userId),
    queryFn: () => fetchAdminUser(userId),
  });

  const user = userQuery.data;

  return (
    <AdminModal
      open
      onClose={onClose}
      title="User details"
      description="Account profile, marketplace role, and seller application state."
      className="sm:max-w-2xl"
    >
      {userQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-11 animate-pulse rounded-lg bg-surface-container"
            />
          ))}
        </div>
      ) : userQuery.isError ? (
        <AdminErrorState
          title="Unable to load user"
          message={
            userQuery.error instanceof Error
              ? userQuery.error.message
              : "Could not retrieve this user's details."
          }
          onRetry={() => void userQuery.refetch()}
          isRetrying={userQuery.isFetching}
        />
      ) : user ? (
        <div className="space-y-6">
          <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-low p-4 sm:flex-row sm:items-center">
            <AdminAvatar
              name={user.name}
              email={user.email}
              image={user.profileImage || user.image}
              size="lg"
            />
            <div className="min-w-0 flex-1">
              <h3 className="break-words text-base font-semibold text-foreground">
                {user.name || "Unnamed user"}
              </h3>
              <p className="break-all text-xs text-muted-foreground">
                {user.email}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <AdminBadge tone={getRoleTone(user.role)}>
                  {formatRoleLabel(user.role)}
                </AdminBadge>
                <AdminBadge tone={user.isBanned ? "danger" : "success"}>
                  {user.isBanned ? "Banned" : "Active"}
                </AdminBadge>
                {user.sellerStatus ? (
                  <AdminBadge tone={getSellerStatusTone(user.sellerStatus)}>
                    Seller: {formatSellerStatusLabel(user.sellerStatus)}
                  </AdminBadge>
                ) : null}
              </div>
            </div>
          </div>

          <section>
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Account information
            </h4>
            <AdminDetailGrid>
              <AdminDetailItem label="User ID">
                <span className="break-all font-mono text-xs">{user.id}</span>
              </AdminDetailItem>
              <AdminDetailItem label="Email verification">
                <span className="inline-flex items-center gap-1.5">
                  {user.emailVerified ? (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                      Verified
                    </>
                  ) : (
                    "Not verified"
                  )}
                </span>
              </AdminDetailItem>
              <AdminDetailItem label="Phone">
                {user.phone || "—"}
              </AdminDetailItem>
              <AdminDetailItem label="Joined">
                {formatAdminDateTime(user.createdAt)}
              </AdminDetailItem>
              <AdminDetailItem label="Address" wide>
                {user.address || "—"}
              </AdminDetailItem>
              <AdminDetailItem label="Last updated">
                {formatAdminDateTime(user.updatedAt)}
              </AdminDetailItem>
            </AdminDetailGrid>
          </section>

          <section className="border-t border-border/70 pt-5">
            <h4 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Seller profile
            </h4>
            {user.sellerStatus ||
            user.businessName ||
            user.businessDescription ? (
              <AdminDetailGrid>
                <AdminDetailItem label="Business name">
                  {user.businessName || "—"}
                </AdminDetailItem>
                <AdminDetailItem label="Seller status">
                  {user.sellerStatus
                    ? formatSellerStatusLabel(user.sellerStatus)
                    : "—"}
                </AdminDetailItem>
                <AdminDetailItem label="Business description" wide>
                  {user.businessDescription || "—"}
                </AdminDetailItem>
              </AdminDetailGrid>
            ) : (
              <p className="rounded-lg border border-dashed border-border bg-surface-low px-4 py-3 text-xs text-muted-foreground">
                This account has not submitted seller business information.
              </p>
            )}
          </section>
        </div>
      ) : null}
    </AdminModal>
  );
}
