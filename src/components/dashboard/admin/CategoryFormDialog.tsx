"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  AlertCircle,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { uploadImageToImgBB } from "@/lib/seller-api";
import type { AdminCategory, AdminCategoryPayload } from "@/types/admin";
import {
  AdminFormField,
  adminControlClass,
  adminTextareaClass,
} from "./AdminFormField";
import { AdminModal } from "./AdminModal";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/bmp",
  "image/avif",
]);
const MAX_IMAGE_SIZE_BYTES = 32 * 1024 * 1024;
const ACCEPTED_IMAGE_TYPES =
  "image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif";

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      Boolean(parsed.host)
    );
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
      "Image must be a valid http(s) URL"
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
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadPercent, setUploadPercent] = useState<number | null>(null);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const localPreviewRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isEdit = mode === "edit" && Boolean(category);

  const {
    register,
    control,
    handleSubmit,
    setValue,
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

  const imageValue = useWatch({ control, name: "image" }) ?? "";
  const trimmedImageValue = imageValue.trim();
  const previewUrl =
    localPreviewUrl ??
    (trimmedImageValue && isValidUrl(trimmedImageValue)
      ? trimmedImageValue
      : null);
  const isUploading = uploadPercent !== null;
  const isBusy = isSubmitting || isUploading;
  const imageRegistration = register("image");

  useEffect(() => {
    return () => {
      if (localPreviewRef.current) {
        URL.revokeObjectURL(localPreviewRef.current);
        localPreviewRef.current = null;
      }
    };
  }, []);

  const clearLocalPreview = () => {
    if (localPreviewRef.current) {
      URL.revokeObjectURL(localPreviewRef.current);
      localPreviewRef.current = null;
    }
    setLocalPreviewUrl(null);
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    if (!ALLOWED_IMAGE_TYPES.has(file.type.toLowerCase())) {
      setUploadError(
        "Unsupported image format. Allowed formats: JPEG, PNG, WebP, GIF, BMP, AVIF."
      );
      return;
    }
    if (file.size <= 0) {
      setUploadError("The selected image file is empty.");
      return;
    }
    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setUploadError("Image file exceeds the maximum 32 MB size limit.");
      return;
    }

    clearLocalPreview();
    const objectUrl = URL.createObjectURL(file);
    localPreviewRef.current = objectUrl;
    setLocalPreviewUrl(objectUrl);
    setUploadPercent(0);

    try {
      const uploaded = await uploadImageToImgBB(file, {
        onProgress: (percent) => setUploadPercent(percent),
      });
      clearLocalPreview();
      setValue("image", uploaded.url, {
        shouldDirty: true,
        shouldValidate: true,
      });
    } catch (error) {
      clearLocalPreview();
      setUploadError(
        error instanceof Error
          ? error.message
          : "Image upload failed. Please try again."
      );
    } finally {
      setUploadPercent(null);
    }
  };

  const handleRemoveImage = () => {
    if (isBusy) return;
    clearLocalPreview();
    setValue("image", "", { shouldDirty: true, shouldValidate: true });
    setUploadError(null);
  };

  const submit = handleSubmit(async (values) => {
    if (isUploading) return;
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
      preventClose={isBusy}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isBusy}
            className="h-10 px-4 text-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="admin-category-form"
            disabled={isBusy}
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
            disabled={isBusy}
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
            disabled={isBusy}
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
            disabled={isBusy}
            className={adminTextareaClass}
            {...register("description")}
          />
        </AdminFormField>

        <AdminFormField
          label="Category image"
          htmlFor="admin-category-image"
          error={errors.image?.message}
          hint="Optional. Upload JPEG, PNG, WebP, GIF, BMP, or AVIF up to 32 MB, or paste a direct http(s) image URL."
        >
          <div className="space-y-3">
            {previewUrl ? (
              <div className="relative aspect-[16/8] w-full overflow-hidden rounded-xl border border-border bg-surface-low">
                <MarketplaceImage
                  src={previewUrl}
                  alt="Category image preview"
                  fill
                  sizes="560px"
                  unoptimized
                  className="object-cover"
                />
                {isUploading ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/55 text-white">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    <span className="text-xs font-semibold">
                      Uploading {uploadPercent ?? 0}%
                    </span>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex aspect-[16/6] w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border bg-surface-low text-muted-foreground">
                <ImagePlus className="h-5 w-5" />
                <span className="text-xs">No category image selected</span>
              </div>
            )}

            {isUploading ? (
              <div
                role="progressbar"
                aria-label="Category image upload progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={uploadPercent ?? 0}
                className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container"
              >
                <div
                  className="h-full rounded-full bg-primary transition-[width] duration-150"
                  style={{ width: `${uploadPercent ?? 0}%` }}
                />
              </div>
            ) : null}

            {uploadError ? (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-destructive/25 bg-destructive/5 px-3 py-2.5 text-xs leading-5 text-destructive"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                <span>{uploadError}</span>
              </div>
            ) : null}

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                id="admin-category-image-upload"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                disabled={isBusy}
                onChange={(event) => void handleFileChange(event)}
                className="sr-only"
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isBusy}
                className="h-9 gap-1.5 px-3 text-xs"
              >
                {isUploading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : previewUrl ? (
                  <RefreshCw className="h-3.5 w-3.5" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                {isUploading
                  ? "Uploading..."
                  : previewUrl
                    ? "Replace image"
                    : "Upload image"}
              </Button>
              {previewUrl ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleRemoveImage}
                  disabled={isBusy}
                  className="h-9 gap-1.5 border-destructive/30 px-3 text-xs text-destructive hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
              ) : null}
            </div>

            <input
              id="admin-category-image"
              type="url"
              placeholder="Or paste a direct image URL (https://...)"
              disabled={isBusy}
              className={adminControlClass}
              {...imageRegistration}
              onChange={(event) => {
                imageRegistration.onChange(event);
                setUploadError(null);
              }}
            />
          </div>
        </AdminFormField>

        <label
          htmlFor="admin-category-active"
          className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-surface-low px-3.5 py-3"
        >
          <input
            id="admin-category-active"
            type="checkbox"
            disabled={isBusy}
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
