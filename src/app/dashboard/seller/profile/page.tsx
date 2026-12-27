"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserMenu";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchMyProfile, updateMyProfile } from "@/lib/buyer-api";
import { getRoleLabel } from "@/types/auth";

const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(80, "Name cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .max(30, "Phone number is too long")
    .optional()
    .or(z.literal("")),
  address: z
    .string()
    .trim()
    .max(300, "Address cannot exceed 300 characters")
    .optional()
    .or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function SellerProfilePage() {
  const { user, refetch } = useCurrentUser();
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const profileQuery = useQuery({
    queryKey: ["my-profile"],
    queryFn: fetchMyProfile,
  });

  const profile = profileQuery.data ?? user;

  const {
    register,
    handleSubmit,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    values: {
      name: profile?.name ?? "",
      phone:
        (profileQuery.data as { phone?: string | null } | undefined)?.phone ??
        "",
      address:
        (profileQuery.data as { address?: string | null } | undefined)
          ?.address ?? "",
    },
  });

  const updateMutation = useMutation({
    mutationFn: (values: ProfileFormValues) =>
      updateMyProfile({
        name: values.name,
        phone: values.phone ? values.phone : undefined,
        address: values.address ? values.address : undefined,
      }),
    onSuccess: async () => {
      setFeedback({
        type: "success",
        message: "Your seller profile has been updated.",
      });
      await Promise.all([profileQuery.refetch(), refetch()]);
    },
    onError: (err: unknown) => {
      setFeedback({
        type: "error",
        message:
          err instanceof Error
            ? err.message
            : "Could not update your profile. Please try again.",
      });
    },
  });

  const onSubmit = (values: ProfileFormValues) => {
    setFeedback(null);
    updateMutation.mutate(values);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#0F172A]">Profile Settings</h1>
        <p className="mt-1 text-sm text-[#475569]">
          Manage your seller account details and contact information.
        </p>
      </div>

      {profile ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <UserAvatar user={profile} size="md" />
            <div>
              <h2 className="text-lg font-semibold text-[#0F172A]">
                {profile.name}
              </h2>
              <p className="text-sm text-[#64748B]">{profile.email}</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 sm:self-auto">
            <ShieldCheck className="h-3.5 w-3.5" />
            {getRoleLabel(profile)}
          </span>
        </div>
      ) : null}

      {feedback ? (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-2xl border border-[#E2E8F0] bg-white p-6"
      >
        <div>
          <label
            htmlFor="seller-profile-name"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Full Name
          </label>
          <input
            id="seller-profile-name"
            type="text"
            {...register("name")}
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#15803D] focus:outline-none"
          />
          {errors.name ? (
            <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="seller-profile-email"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Email Address
          </label>
          <input
            id="seller-profile-email"
            type="email"
            value={profile?.email ?? ""}
            disabled
            className="mt-1.5 w-full cursor-not-allowed rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm text-[#64748B]"
          />
          <p className="mt-1 text-xs text-[#64748B]">
            Email address cannot be changed here.
          </p>
        </div>

        <div>
          <label
            htmlFor="seller-profile-phone"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Phone Number
          </label>
          <input
            id="seller-profile-phone"
            type="text"
            placeholder="+880 1XXX-XXXXXX"
            {...register("phone")}
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#15803D] focus:outline-none"
          />
          {errors.phone ? (
            <p className="mt-1 text-xs text-red-600">{errors.phone.message}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="seller-profile-address"
            className="block text-sm font-medium text-[#0F172A]"
          >
            Address
          </label>
          <textarea
            id="seller-profile-address"
            rows={3}
            placeholder="Street address, area, city"
            {...register("address")}
            className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] px-3.5 py-2.5 text-sm text-[#0F172A] focus:border-[#15803D] focus:outline-none"
          />
          {errors.address ? (
            <p className="mt-1 text-xs text-red-600">
              {errors.address.message}
            </p>
          ) : null}
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={updateMutation.isPending || !isDirty}
            className="bg-[#15803D] text-white hover:bg-[#166534]"
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
