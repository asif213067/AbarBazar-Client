"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { UserAvatar } from "@/components/shared/UserMenu";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchMyProfile, updateMyProfile } from "@/lib/buyer-api";
import { getRoleLabel } from "@/types/auth";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100),
  phone: z
    .string()
    .trim()
    .max(25, "Phone number is too long")
    .refine((v) => v === "" || v.length >= 6, "Phone number is too short"),
  address: z
    .string()
    .trim()
    .max(300, "Address is too long")
    .refine((v) => v === "" || v.length >= 3, "Address is too short"),
  profileImage: z
    .string()
    .trim()
    .refine((v) => v === "" || /^https?:\/\/.+/.test(v), {
      message: "Must be a valid http or https URL",
    }),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function BuyerProfilePage() {
  const { user, refetch } = useCurrentUser();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone: "",
      address: "",
      profileImage: "",
    },
  });

  useEffect(() => {
    let cancelled = false;
    void fetchMyProfile()
      .then((profile) => {
        if (cancelled) return;
        reset({
          name: profile.name || "",
          phone: profile.phone || "",
          address: profile.address || "",
          profileImage: profile.profileImage || "",
        });
      })
      .catch(() => {
        if (!cancelled) {
          toast.error("Could not load your profile details.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingProfile(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reset]);

  const onSubmit = async (values: ProfileFormValues) => {
    setSaving(true);
    try {
      await updateMyProfile({
        name: values.name,
        phone: values.phone || null,
        address: values.address || null,
        profileImage: values.profileImage || null,
      });
      await refetch();
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">
          Profile Settings
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Update your personal contact details and profile photo URL.
        </p>
      </div>

      <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
        {user && (
          <div className="mb-6 flex items-center gap-4 border-b border-border/70 pb-6">
            <UserAvatar user={user} size="md" />
            <div>
              <p className="text-base font-semibold text-foreground">
                {user.name}
              </p>
              <p className="text-xs text-muted-foreground">
                {user.email} · {getRoleLabel(user)}
              </p>
            </div>
          </div>
        )}

        {loadingProfile ? (
          <div className="space-y-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-11 animate-pulse rounded-lg bg-surface-container"
              />
            ))}
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Full Name *
              </label>
              <input
                id="profile-name"
                type="text"
                className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("name")}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Email Address (read-only)
              </label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={user?.email ?? ""}
                className="h-11 w-full cursor-not-allowed rounded-lg border border-border bg-surface-container px-3.5 text-sm text-muted-foreground"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Phone Number
                </label>
                <input
                  id="profile-phone"
                  type="tel"
                  placeholder="017XX-XXXXXX"
                  className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-image"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Profile Image URL
                </label>
                <input
                  id="profile-image"
                  type="url"
                  placeholder="https://..."
                  className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                  {...register("profileImage")}
                />
                {errors.profileImage && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.profileImage.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-address"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Address
              </label>
              <textarea
                id="profile-address"
                rows={3}
                placeholder="House, Road, Area, City"
                className="w-full rounded-lg border border-border bg-surface-low px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                {...register("address")}
              />
              {errors.address && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={saving}
                className="h-10 gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save Changes
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
