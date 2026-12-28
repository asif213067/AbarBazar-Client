"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import {
  ImagePlus,
  Info,
  Loader2,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { MarketplaceImage } from "@/components/shared/MarketplaceImage";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchCategoriesStrict } from "@/lib/api";
import {
  createSellerListing,
  updateSellerListing,
  uploadImageToImgBB,
} from "@/lib/seller-api";
import type { CreateListingPayload } from "@/types/seller";
import type { Listing, ListingImage } from "@/types/marketplace";

const listingFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters")
    .max(120, "Title must be at most 120 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(3000, "Description must be at most 3000 characters"),
  price: z
    .string()
    .trim()
    .refine((val) => {
      const n = Number(val);
      return Number.isFinite(n) && n > 0;
    }, "Price must be a valid positive number"),
  categoryId: z.string().min(1, "Please select a category"),
  condition: z.enum(["new", "like-new", "used", "refurbished"]),
  location: z
    .string()
    .trim()
    .min(2, "Location must be at least 2 characters")
    .max(100),
});

type ListingFormValues = z.infer<typeof listingFormSchema>;

interface ListingFormProps {
  mode: "create" | "edit";
  existingListing?: Listing;
  onSubmitOverride?: (payload: CreateListingPayload) => Promise<void>;
  onCancel?: () => void;
  noticeMessage?: string;
  submitLabel?: string;
  variant?: "page" | "embedded";
}

export function ListingForm({
  mode,
  existingListing,
  onSubmitOverride,
  onCancel,
  noticeMessage,
  submitLabel,
  variant = "page",
}: ListingFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user } = useCurrentUser();

  const [images, setImages] = useState<ListingImage[]>(
    existingListing?.images ?? []
  );
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories"],
    queryFn: fetchCategoriesStrict,
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      title: existingListing?.title ?? "",
      description: existingListing?.description ?? "",
      price: existingListing ? String(existingListing.price) : "",
      categoryId: existingListing?.categoryId ?? "",
      condition: existingListing?.condition ?? "used",
      location: existingListing?.location ?? "",
    },
  });

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length + files.length > 8) {
      toast.error("You can upload at most 8 images per listing.");
      e.target.value = "";
      return;
    }

    setUploadingImage(true);
    try {
      const uploaded: ListingImage[] = [];
      for (const file of Array.from(files)) {
        if (!file.type.startsWith("image/")) {
          toast.error(`${file.name} is not a valid image file.`);
          continue;
        }
        if (file.size > 32 * 1024 * 1024) {
          toast.error(`${file.name} exceeds the 32MB limit.`);
          continue;
        }
        const result = await uploadImageToImgBB(file);
        uploaded.push(result);
      }

      if (uploaded.length > 0) {
        setImages((prev) => [...prev, ...uploaded].slice(0, 8));
        toast.success(
          `${uploaded.length} image${uploaded.length > 1 ? "s" : ""} uploaded.`
        );
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Image upload failed. You can also paste an image URL below."
      );
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!/^https?:\/\/.+/.test(trimmed)) {
      toast.error("Please enter a valid http or https image URL.");
      return;
    }
    if (images.length >= 8) {
      toast.error("You can add at most 8 images per listing.");
      return;
    }
    setImages((prev) => [...prev, { url: trimmed, fileId: null }]);
    setImageUrlInput("");
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (values: ListingFormValues) => {
    if (images.length === 0) {
      toast.error("Please add at least one product image.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: values.title,
        description: values.description,
        price: Number(values.price),
        categoryId: values.categoryId,
        condition: values.condition,
        location: values.location,
        images,
      };

      if (onSubmitOverride) {
        await onSubmitOverride(payload);
        return;
      }

      if (mode === "create") {
        const created = await createSellerListing(payload);
        toast.success(
          `Listing submitted with status "${created.status}" for admin approval.`
        );
      } else if (existingListing) {
        const updated = await updateSellerListing(existingListing.id, payload);
        toast.success(
          updated.status === "pending"
            ? "Listing updated and resubmitted for admin approval."
            : "Listing updated successfully."
        );
      }

      await queryClient.invalidateQueries({
        queryKey: ["seller-listings", user?.id],
      });
      await queryClient.invalidateQueries({
        queryKey: ["seller-overview", user?.id],
      });

      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not save listing."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const isEmbedded = variant === "embedded";

  return (
    <div className={isEmbedded ? "space-y-5" : "max-w-3xl space-y-6"}>
      <div className="flex items-start gap-2.5 rounded-xl border border-primary/25 bg-primary-container/30 px-4 py-3 text-xs text-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <p className="leading-5">
          {noticeMessage
            ? noticeMessage
            : mode === "create"
              ? "Newly submitted listings begin in Pending status and go live once approved by an AbarBazar admin."
              : existingListing?.status === "rejected"
                ? "Updating a rejected listing automatically resubmits it in Pending status for admin re-review."
                : "Changes to your listing are saved directly to the marketplace."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className={
          isEmbedded
            ? "space-y-5"
            : "space-y-5 rounded-2xl border border-border bg-card p-6 sm:p-8"
        }
      >
        <div>
          <label
            htmlFor="listing-title"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Product Title <span className="text-destructive">*</span>
          </label>
          <input
            id="listing-title"
            type="text"
            placeholder="e.g., Lenovo ThinkPad T480 (Core i5, 16GB RAM)"
            className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
            {...register("title")}
          />
          {errors.title && (
            <p className="mt-1 text-xs text-destructive">
              {errors.title.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-category"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Category <span className="text-destructive">*</span>
            </label>
            <select
              id="listing-category"
              disabled={categoriesLoading}
              className="h-11 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("categoryId")}
            >
              <option value="">
                {categoriesLoading ? "Loading categories..." : "Select category"}
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
            {errors.categoryId && (
              <p className="mt-1 text-xs text-destructive">
                {errors.categoryId.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="listing-condition"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Condition <span className="text-destructive">*</span>
            </label>
            <select
              id="listing-condition"
              className="h-11 w-full rounded-lg border border-border bg-surface-low px-3 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("condition")}
            >
              <option value="new">New</option>
              <option value="like-new">Like New</option>
              <option value="used">Gently Used</option>
              <option value="refurbished">Refurbished</option>
            </select>
            {errors.condition && (
              <p className="mt-1 text-xs text-destructive">
                {errors.condition.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="listing-price"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Price (BDT ৳) <span className="text-destructive">*</span>
            </label>
            <input
              id="listing-price"
              type="number"
              min={1}
              step="any"
              placeholder="e.g., 15000"
              className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 font-mono text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("price")}
            />
            {errors.price && (
              <p className="mt-1 text-xs text-destructive">
                {errors.price.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="listing-location"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Location <span className="text-destructive">*</span>
            </label>
            <input
              id="listing-location"
              type="text"
              placeholder="e.g., Mirpur, Dhaka"
              className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
              {...register("location")}
            />
            {errors.location && (
              <p className="mt-1 text-xs text-destructive">
                {errors.location.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="listing-description"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Description <span className="text-destructive">*</span>
          </label>
          <textarea
            id="listing-description"
            rows={4}
            placeholder="Describe condition, usage history, included accessories..."
            className="w-full rounded-lg border border-border bg-surface-low px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
            {...register("description")}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-destructive">
              {errors.description.message}
            </p>
          )}
        </div>

        {/* Product Images (ImageKit + URL) */}
        <div className="space-y-3 border-t border-border/70 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-semibold text-foreground">
                Product Images ({images.length}/8){" "}
                <span className="text-destructive">*</span>
              </label>
              <p className="text-[11px] text-muted-foreground">
                Upload from your device (up to 32MB) or add a valid image URL (1–8 images).
              </p>
            </div>

            <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-primary/40 bg-primary-container/40 px-3.5 text-xs font-semibold text-on-primary-container transition-colors hover:bg-primary-container/70">
              {uploadingImage ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              <span>{uploadingImage ? "Uploading..." : "Upload Image"}</span>
              <input
                type="file"
                accept="image/*"
                multiple
                disabled={uploadingImage || images.length >= 8}
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex gap-2">
            <input
              type="url"
              value={imageUrlInput}
              onChange={(e) => setImageUrlInput(e.target.value)}
              placeholder="Or paste an image URL (https://...)"
              className="h-10 flex-1 rounded-lg border border-border bg-surface-low px-3 text-xs text-foreground focus:border-primary focus:bg-card focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddImageUrl}
              disabled={images.length >= 8}
              className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground hover:border-primary hover:text-primary disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" />
              Add URL
            </button>
          </div>

          {images.length > 0 && (
            <div className="grid grid-cols-2 gap-3 pt-1 sm:grid-cols-4">
              {images.map((img, idx) => (
                <div
                  key={`${img.url}-${idx}`}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-surface-low"
                >
                  <MarketplaceImage
                    src={img.url}
                    alt={`Listing preview ${idx + 1}`}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveImage(idx)}
                    aria-label={`Remove image ${idx + 1}`}
                    className="absolute right-1.5 top-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-black/65 text-white transition-colors hover:bg-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (onCancel) {
                onCancel();
              } else {
                router.push("/dashboard/seller/listings");
              }
            }}
            className="h-11 rounded-lg border-border px-5"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={submitting || uploadingImage}
            className="h-11 gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {submitLabel ??
              (mode === "create" ? "Submit Listing" : "Save Changes")}
          </Button>
        </div>
      </form>
    </div>
  );
}
