"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { AdminCategory, AdminCategoryPayload } from "@/types/admin";
import {
  AdminFormField,
  adminControlClass,
  adminTextareaClass,
} from "./AdminFormField";
import { AdminModal } from "./AdminModal";

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return Boolean(parsed.protocol && parsed.host);
  } catch {
    return false;
  }
}

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Category name must be at least 2 characters")
    .max(80, "Category name must be at most 80 characters"),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .max(100, "Slug must be at most 100 characters")
    .refine(
      (value) =>
        value.length === 0 || /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value),
      "Slug must contain only lowercase letters, numbers, and hyphens"
    )
    .refine(
      (value) => value.length === 0 || value.length >= 2,
      "Slug must be at least 2 characters when provided"
    ),
  description: z
    .string()
    .trim()
    .max(500, "Description must be at most 500 characters"),
  image: z
    .string()
    .trim()
    .refine(
      (value) => value.length === 0 || isValidUrl(value),
      "Image must be a valid URL"
    ),
  isActive: z.boolean(),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

export interface CategoryFormDialogProps {
  open: boolean;
  mode: "create" | "edit";
  category?: AdminCategory | null;
  onClose: () => void;
  onSubmit: (payload: AdminCategoryPayload) => Promise<void>;
}

export function CategoryFormDialog(props: CategoryFormDialogProps) {
  if (!props.open) return null;
  return <CategoryFormDialogInner {...props} />;
}

function CategoryFormDialogInner({
  mode,
  category,
  onClose,
  onSubmit,
}: CategoryFormDialogProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const isEdit = mode === "edit" && Boolean(category);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      image: category?.image ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const submit = handleSubmit(async (values) => {
    setServerError(null);
    const slug = values.slug.trim().toLowerCase();
    const payload: AdminCategoryPayload = {
      name: values.name.trim(),
      description: values.description.trim(),
      image: values.image.trim() || null,
      isActive: values.isActive,
    };

    if (mode === "create") {
      if (slug.length > 0) {
        payload.slug = slug;
      }
    } else if (slug.length > 0 && slug !== category?.slug) {
      payload.slug = slug;
    }

    try {
      await onSubmit(payload);
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "The category could not be saved."
      );
    }
  });

  return (
    <AdminModal
      open
      onClose={onClose}
      title={isEdit ? "Edit category" : "Create category"}
      description={
        isEdit
          ? "Update the category's storefront details and availability."
          : "Add a category buyers can browse in the marketplace."
      }
      className="sm:max-w-xl"
      preventClose={isSubmitting}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isSubmitting}
            className="h-10 px-4 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="admin-category-form"
            disabled={isSubmitting}
            className="h-10 gap-2 px-4 text-sm font-semibold"
          >
            {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {isEdit ? "Save Changes" : "Create Category"}
          </Button>
        </>
      }
    >
      <form
        id="admin-category-form"
        onSubmit={(event) => void submit(event)}
        noValidate
        className="space-y-4"
      >
        <AdminFormField
          label="Category name"
          htmlFor="admin-category-name"
          error={errors.name?.message}
          required
        >
          <input
            id="admin-category-name"
            type="text"
            maxLength={80}
            placeholder="e.g. Home Appliances"
            disabled={isSubmitting}
            className={adminControlClass}
            {...register("name")}
          />
        </AdminFormField>

        <AdminFormField
          label="Slug"
          htmlFor="admin-category-slug"
          error={errors.slug?.message}
          hint={
            isEdit
              ? "Lowercase letters, numbers, and hyphens. Leave blank or unchanged to let a changed name regenerate the slug automatically."
              : "Lowercase letters, numbers, and hyphens. Leave blank to generate it from the category name."
          }
        >
          <input
            id="admin-category-slug"
            type="text"
            maxLength={100}
            placeholder="home-appliances"
            disabled={isSubmitting}
            className={`${adminControlClass} font-mono`}
            {...register("slug")}
          />
        </AdminFormField>

        <AdminFormField
          label="Description"
          htmlFor="admin-category-description"
          error={errors.description?.message}
          hint="Optional. Up to 500 characters."
        >
          <textarea
            id="admin-category-description"
            rows={3}
            maxLength={500}
            placeholder="Describe what buyers will find in this category..."
            disabled={isSubmitting}
            className={adminTextareaClass}
            {...register("description")}
          />
        </AdminFormField>

        <AdminFormField
          label="Image URL"
          htmlFor="admin-category-image"
          error={errors.image?.message}
          hint="Optional. Use a direct http(s) link to the category image."
        >
          <input
            id="admin-category-image"
            type="url"
            placeholder="https://example.com/category.jpg"
            disabled={isSubmitting}
            className={adminControlClass}
            {...register("image")}
          />
        </AdminFormField>

        <label
          htmlFor="admin-category-active"
          className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-surface-low px-3.5 py-3"
        >
          <input
            id="admin-category-active"
            type="checkbox"
            disabled={isSubmitting}
            className="mt-0.5 h-4 w-4 shrink-0 accent-primary"
            {...register("isActive")}
          />
          <span>
            <span className="block text-xs font-semibold text-foreground">
              Active category
            </span>
            <span className="mt-0.5 block text-[11px] leading-4 text-muted-foreground">
              Inactive categories are hidden from public marketplace browsing
              and seller listing forms.
            </span>
          </span>
        </label>

        {serverError ? (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>{serverError}</span>
          </div>
        ) : null}
      </form>
    </AdminModal>
  );
}
