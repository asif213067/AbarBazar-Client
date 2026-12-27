"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  Ban,
  Eye,
  Loader2,
  RefreshCw,
  RotateCcw,
  UserPlus,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  banAdminUser,
  fetchAdminUsers,
  promoteAdminUserToSeller,
  unbanAdminUser,
} from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import {
  ADMIN_ROLE_OPTIONS,
  ADMIN_SELLER_STATUS_OPTIONS,
  formatAdminDate,
  formatRoleLabel,
  formatSellerStatusLabel,
  getRoleTone,
  getSellerStatusTone,
  type AdminUser,
  type AdminUsersParams,
} from "@/types/admin";
import type { SellerStatus, UserRole } from "@/types/auth";
import { AdminAvatar } from "./AdminAvatar";
import { AdminBadge } from "./AdminBadge";
import {
  adminSelectClass,
  AdminFormField,
} from "./AdminFormField";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import { AdminSearchInput } from "./AdminSearchInput";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { ConfirmActionDialog } from "./ConfirmActionDialog";
import { UserDetailsDialog } from "./UserDetailsDialog";

const PAGE_SIZE = 10;

type AccountFilter = "all" | "active" | "banned";
type UserActionType = "ban" | "unban" | "promote";

interface PendingUserAction {
  type: UserActionType;
  user: AdminUser;
}

function getActionCopy(action: PendingUserAction) {
  const name = action.user.name || action.user.email;
  if (action.type === "ban") {
    return {
      title: "Ban user account?",
      description: `${name} will be blocked from signing in or using marketplace APIs, and existing sessions will be revoked.`,
      confirmLabel: "Ban User",
      tone: "destructive" as const,
    };
  }
  if (action.type === "unban") {
    return {
      title: "Unban user account?",
      description: `${name} will regain access to their account and marketplace actions allowed by their role.`,
      confirmLabel: "Unban User",
      tone: "primary" as const,
    };
  }
  return {
    title: "Promote user to seller?",
    description: `${name} will immediately receive the seller role with an approved seller status. This action does not grant admin access.`,
    confirmLabel: "Promote to Seller",
    tone: "primary" as const,
  };
}

export function AdminUsers() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [role, setRole] = useState<"all" | UserRole>("all");
  const [sellerStatus, setSellerStatus] = useState<"all" | SellerStatus>("all");
  const [accountStatus, setAccountStatus] = useState<AccountFilter>("all");
  const [page, setPage] = useState(1);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<PendingUserAction | null>(
    null
  );

  const params: AdminUsersParams = {
    page,
    limit: PAGE_SIZE,
    search: debouncedSearch.trim() || undefined,
    role: role === "all" ? undefined : role,
    sellerStatus: sellerStatus === "all" ? undefined : sellerStatus,
    isBanned:
      accountStatus === "all" ? undefined : accountStatus === "banned",
  };

  const usersQuery = useQuery({
    queryKey: adminKeys.users.list(params),
    queryFn: () => fetchAdminUsers(params),
    placeholderData: keepPreviousData,
  });

  const actionMutation = useMutation({
    mutationFn: async (action: PendingUserAction) => {
      if (action.type === "ban") return banAdminUser(action.user.id);
      if (action.type === "unban") return unbanAdminUser(action.user.id);
      return promoteAdminUserToSeller(action.user.id);
    },
  });

  const users = usersQuery.data?.users ?? [];
  const meta = usersQuery.data?.meta;

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    await actionMutation.mutateAsync(confirmAction);
    await invalidateAdminQueries(queryClient);
    toast.success(
      confirmAction.type === "ban"
        ? "User banned successfully."
        : confirmAction.type === "unban"
          ? "User unbanned successfully."
          : "User promoted to seller successfully."
    );
    setConfirmAction(null);
  };

  const copy = confirmAction ? getActionCopy(confirmAction) : null;

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="User Management"
        description="Search community accounts, review seller roles, and manage account access. Admin accounts are protected from ban and promotion actions."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void usersQuery.refetch()}
            disabled={usersQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                usersQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
          <AdminFormField label="Search users" htmlFor="admin-users-search">
            <AdminSearchInput
              id="admin-users-search"
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search by name or email..."
              ariaLabel="Search users by name or email"
            />
          </AdminFormField>

          <AdminFormField label="Role" htmlFor="admin-users-role">
            <select
              id="admin-users-role"
              value={role}
              onChange={(event) => {
                setRole(event.target.value as "all" | UserRole);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All roles</option>
              {ADMIN_ROLE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField
            label="Seller status"
            htmlFor="admin-users-seller-status"
          >
            <select
              id="admin-users-seller-status"
              value={sellerStatus}
              onChange={(event) => {
                setSellerStatus(event.target.value as "all" | SellerStatus);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">Any status</option>
              {ADMIN_SELLER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </AdminFormField>

          <AdminFormField label="Account status" htmlFor="admin-users-status">
            <select
              id="admin-users-status"
              value={accountStatus}
              onChange={(event) => {
                setAccountStatus(event.target.value as AccountFilter);
                setPage(1);
              }}
              className={adminSelectClass}
            >
              <option value="all">All accounts</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
            </select>
          </AdminFormField>
        </div>
      </div>

      {usersQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading users" />
      ) : usersQuery.isError ? (
        <AdminErrorState
          title="Unable to load users"
          message={
            usersQuery.error instanceof Error
              ? usersQuery.error.message
              : "Something went wrong while fetching users."
          }
          onRetry={() => void usersQuery.refetch()}
          isRetrying={usersQuery.isFetching}
        />
      ) : users.length === 0 ? (
        <AdminEmptyState
          icon={Users}
          title="No users found"
          description="No accounts match the current search and filters. Try clearing a filter or searching for a different name or email."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {users.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? 0}
              </span>{" "}
              users
            </span>
            {usersQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[920px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Seller status</th>
                  <th className="px-4 py-3">Account</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {users.map((user) => {
                  const canPromote =
                    user.role !== "admin" &&
                    !user.isBanned &&
                    !(
                      user.role === "seller" &&
                      user.sellerStatus === "approved"
                    );
                  return (
                    <tr
                      key={user.id}
                      className="align-middle transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <AdminAvatar
                            name={user.name}
                            email={user.email}
                            image={user.profileImage || user.image}
                          />
                          <div className="min-w-0">
                            <p className="max-w-[210px] truncate text-sm font-semibold text-foreground">
                              {user.name || "Unnamed user"}
                            </p>
                            <p className="max-w-[230px] truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminBadge tone={getRoleTone(user.role)}>
                          {formatRoleLabel(user.role)}
                        </AdminBadge>
                      </td>
                      <td className="px-4 py-3.5">
                        {user.sellerStatus ? (
                          <AdminBadge
                            tone={getSellerStatusTone(user.sellerStatus)}
                          >
                            {formatSellerStatusLabel(user.sellerStatus)}
                          </AdminBadge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Not applied
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminBadge
                          tone={user.isBanned ? "danger" : "success"}
                        >
                          {user.isBanned ? "Banned" : "Active"}
                        </AdminBadge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {formatAdminDate(user.createdAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedUserId(user.id)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>

                          {canPromote ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                setConfirmAction({
                                  type: "promote",
                                  user,
                                })
                              }
                              className="h-8 gap-1.5 border-primary/30 px-2.5 text-xs text-primary hover:bg-primary-container/40"
                            >
                              <UserPlus className="h-3.5 w-3.5" />
                              Promote to Seller
                            </Button>
                          ) : null}

                          {user.role !== "admin" ? (
                            user.isBanned ? (
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  setConfirmAction({ type: "unban", user })
                                }
                                className="h-8 gap-1.5 px-2.5 text-xs"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                Unban
                              </Button>
                            ) : (
                              <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={() =>
                                  setConfirmAction({ type: "ban", user })
                                }
                                className="h-8 gap-1.5 px-2.5 text-xs"
                              >
                                <Ban className="h-3.5 w-3.5" />
                                Ban
                              </Button>
                            )
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? 0}
            itemLabel="users"
            onPageChange={setPage}
            disabled={usersQuery.isFetching}
          />
        </div>
      )}

      <UserDetailsDialog
        userId={selectedUserId}
        onClose={() => setSelectedUserId(null)}
      />

      {confirmAction && copy ? (
        <ConfirmActionDialog
          open
          onClose={() => setConfirmAction(null)}
          title={copy.title}
          description={copy.description}
          confirmLabel={copy.confirmLabel}
          tone={copy.tone}
          onConfirm={handleConfirmAction}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <p className="font-semibold text-foreground">
              {confirmAction.user.name || "Unnamed user"}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {confirmAction.user.email}
            </p>
          </div>
        </ConfirmActionDialog>
      ) : null}
    </div>
  );
}
