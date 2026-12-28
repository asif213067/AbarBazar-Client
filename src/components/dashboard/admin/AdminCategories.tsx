"use client";

import { useState } from "react";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  FolderOpen,
  Loader2,
  Pencil,
  Plus,
  Power,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { ApiRequestError } from "@/lib/api";
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
  updateAdminCategoryStatus,
} from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import {
  formatAdminDate,
  type AdminCategoriesParams,
  type AdminCategory,
  type AdminCategoryPayload,
} from "@/types/admin";
import { AdminBadge } from "./AdminBadge";
import { AdminFilterTabs } from "./AdminFilterTabs";
import { AdminFormField } from "./AdminFormField";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminSearchInput } from "./AdminSearchInput";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

type CategoryFilter = "all" | "active" | "inactive";

type CategoryFormState =
  | { mode: "create" }
  | { mode: "edit"; category: AdminCategory };

export function AdminCategories() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search);
  const [statusFilter, setStatusFilter] = useState<CategoryFilter>("all");
  const [formState, setFormState] = useState<CategoryFormState | null>(null);
  const [statusTarget, setStatusTarget] = useState<AdminCategory | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminCategory | null>(null);

  const params: AdminCategoriesParams = {
    search: debouncedSearch.trim() || undefined,
    isActive:
      statusFilter === "all" ? undefined : statusFilter === "active",
  };

  const categoriesQuery = useQuery({
    queryKey: adminKeys.categories.list(params),
    queryFn: () => fetchAdminCategories(params),
    placeholderData: keepPreviousData,
  });

  const createMutation = useMutation({
    mutationFn: (payload: AdminCategoryPayload) =>
      createAdminCategory(payload),
  });

  const updateMutation = useMutation({
    mutationFn: ({
      categoryId,
      payload,
    }: {
      categoryId: string;
      payload: Partial<AdminCategoryPayload>;
    }) => updateAdminCategory(categoryId, payload),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      categoryId,
      isActive,
    }: {
      categoryId: string;
      isActive: boolean;
    }) => updateAdminCategoryStatus(categoryId, isActive),
  });

  const deleteMutation = useMutation({
    mutationFn: (categoryId: string) => deleteAdminCategory(categoryId),
  });

  const categories = categoriesQuery.data ?? [];
  const isFiltered =
    Boolean(debouncedSearch.trim()) || statusFilter !== "all";

  const handleSave = async (payload: AdminCategoryPayload) => {
    if (!formState) return;
    if (formState.mode === "create") {
      const created = await createMutation.mutateAsync(payload);
      await invalidateAdminQueries(queryClient, {
        includePublicCategories: true,
      });
      toast.success(`Category "${created.name}" created.`);
      setFormState(null);
      return;
    }
    const updated = await updateMutation.mutateAsync({
      categoryId: formState.category.id,
      payload,
    });
    await invalidateAdminQueries(queryClient, {
      includePublicCategories: true,
    });
    toast.success(`Category "${updated.name}" updated.`);
    setFormState(null);
  };

  const handleToggleStatus = async () => {
    if (!statusTarget) return;
    const nextActive = !statusTarget.isActive;
    const category = statusTarget;
    await statusMutation.mutateAsync({
      categoryId: category.id,
      isActive: nextActive,
    });
    await invalidateAdminQueries(queryClient, {
      includePublicCategories: true,
    });
    toast.success(
      nextActive
        ? `Category "${category.name}" is now active.`
        : `Category "${category.name}" is now inactive and hidden from public browsing.`
    );
    setStatusTarget(null);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    const category = deleteTarget;
    try {
      await deleteMutation.mutateAsync(category.id);
      await invalidateAdminQueries(queryClient, {
        includePublicCategories: true,
      });
      toast.success(`Category "${category.name}" deleted.`);
      setDeleteTarget(null);
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 409) {
        const message =
          error.message ||
          `Cannot delete "${category.name}" because it still has pending or approved/active listings. Deactivate it instead to hide it from the storefront.`;
        toast.error(message);
        throw new Error(message);
      }
      throw error;
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Category Management"
        description="Create and organize the category catalog buyers browse. Inactive categories are hidden from public pages and seller listing forms. Categories with pending or approved/active listings cannot be deleted, while categories with no listings or only rejected/sold listings can be removed safely."
        actions={
          <>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void categoriesQuery.refetch()}
              disabled={categoriesQuery.isFetching}
              className="h-9 gap-2 px-3 text-xs"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${
                  categoriesQuery.isFetching ? "animate-spin" : ""
                }`}
              />
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setFormState({ mode: "create" })}
              className="h-9 gap-1.5 px-3.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </Button>
          </>
        }
      />

      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:p-5 xl:flex-row xl:items-end xl:justify-between">
        <div className="w-full xl:max-w-md">
          <AdminFormField label="Search categories" htmlFor="admin-categories-search">
            <AdminSearchInput
              id="admin-categories-search"
              value={search}
              onChange={setSearch}
              placeholder="Search by category name or slug..."
              ariaLabel="Search categories by name or slug"
            />
          </AdminFormField>
        </div>

        <div className="flex flex-col gap-2 xl:items-end">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Availability
          </span>
          <AdminFilterTabs
            tabs={[
              { value: "all", label: "All" },
              { value: "active", label: "Active" },
              { value: "inactive", label: "Inactive" },
            ]}
            value={statusFilter}
            onChange={setStatusFilter}
            ariaLabel="Filter categories by availability"
          />
        </div>
      </div>

      {categoriesQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading categories" />
      ) : categoriesQuery.isError ? (
        <AdminErrorState
          title="Unable to load categories"
          message={
            categoriesQuery.error instanceof Error
              ? categoriesQuery.error.message
              : "Something went wrong while fetching categories."
          }
          onRetry={() => void categoriesQuery.refetch()}
          isRetrying={categoriesQuery.isFetching}
        />
      ) : categories.length === 0 ? (
        <AdminEmptyState
          icon={FolderOpen}
          title={
            isFiltered ? "No matching categories" : "No categories yet"
          }
          description={
            isFiltered
              ? "No categories match the current search and availability filter. Try clearing the search or switching the filter."
              : "Create your first category so sellers can classify listings and buyers can browse the marketplace."
          }
          action={
            <Button
              type="button"
              size="sm"
              onClick={() => setFormState({ mode: "create" })}
              className="h-9 gap-1.5 px-3.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Category
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-mono font-semibold text-foreground">
                {categories.length}
              </span>{" "}
              {categories.length === 1 ? "category" : "categories"}
              {isFiltered ? " matching the current filters" : ""}
            </span>
            {categoriesQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-4 py-3">Slug</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last updated</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="align-middle transition-colors hover:bg-surface-low/40"
                  >
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border/70 bg-surface-low">
                          {category.image ? (
                            <MarketplaceImage
                              src={category.image}
                              alt={category.name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          ) : (
                            <FolderOpen className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-[180px] truncate text-sm font-semibold text-foreground">
                            {category.name}
                          </p>
                          <p className="mt-0.5 text-[11px] text-muted-foreground">
                            Created {formatAdminDate(category.createdAt)}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-block max-w-[180px] truncate rounded-md bg-surface-container px-2 py-0.5 font-mono text-[11px] text-secondary">
                        {category.slug}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      {category.description ? (
                        <p className="line-clamp-2 max-w-[260px] text-xs leading-5 text-muted-foreground">
                          {category.description}
                        </p>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <AdminBadge
                        tone={category.isActive ? "success" : "neutral"}
                      >
                        {category.isActive ? "Active" : "Inactive"}
                      </AdminBadge>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                      {formatAdminDate(category.updatedAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            setFormState({ mode: "edit", category })
                          }
                          className="h-8 gap-1.5 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setStatusTarget(category)}
                          className="h-8 gap-1.5 px-2.5 text-xs"
                        >
                          <Power className="h-3.5 w-3.5" />
                          {category.isActive ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDeleteTarget(category)}
                          className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <CategoryFormDialog
        key={
          formState?.mode === "edit"
            ? `edit-${formState.category.id}`
            : "create"
        }
        open={formState !== null}
        mode={formState?.mode ?? "create"}
        category={formState?.mode === "edit" ? formState.category : null}
        onClose={() => setFormState(null)}
        onSubmit={handleSave}
      />

      {statusTarget ? (
        <ConfirmActionDialog
          open
          onClose={() => setStatusTarget(null)}
          title={
            statusTarget.isActive
              ? "Deactivate category?"
              : "Activate category?"
          }
          description={
            statusTarget.isActive
              ? `"${statusTarget.name}" will be hidden from public marketplace browsing and seller listing forms. Existing listings that reference it are kept.`
              : `"${statusTarget.name}" will become visible in public marketplace browsing and seller listing forms.`
          }
          confirmLabel={
            statusTarget.isActive ? "Deactivate Category" : "Activate Category"
          }
          tone={statusTarget.isActive ? "destructive" : "primary"}
          onConfirm={handleToggleStatus}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold text-foreground">
                {statusTarget.name}
              </span>
              <AdminBadge tone={statusTarget.isActive ? "success" : "neutral"}>
                {statusTarget.isActive ? "Currently active" : "Currently inactive"}
              </AdminBadge>
            </div>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">
              /{statusTarget.slug}
            </p>
          </div>
        </ConfirmActionDialog>
      ) : null}

      {deleteTarget ? (
        <ConfirmActionDialog
          open
          onClose={() => setDeleteTarget(null)}
          title="Delete category?"
          description={`"${deleteTarget.name}" will be permanently deleted if it has no pending or approved/active listings. Historical rejected and sold listings are preserved without being deleted.`}
          confirmLabel="Delete Category"
          tone="destructive"
          onConfirm={handleDelete}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <p className="font-semibold text-foreground">
              {deleteTarget.name}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-muted-foreground">
              /{deleteTarget.slug}
            </p>
            <p className="mt-2 text-muted-foreground">
              To keep the category available in records while removing it from
              storefront browsing, deactivate it instead.
            </p>
          </div>
        </ConfirmActionDialog>
      ) : null}
    </div>
  );
}
