"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Loader2, ShieldCheck, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import {
  fetchMySellerApplications,
  submitSellerApplication,
} from "@/lib/buyer-api";

const applicationSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(100),
  businessDescription: z
    .string()
    .trim()
    .min(10, "Please describe what you plan to sell (min 10 chars)")
    .max(1000),
  nidOrDocument: z
    .string()
    .trim()
    .min(3, "NID or supporting document reference is required")
    .max(500),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

export default function BecomeSellerPage() {
  const { user, refetch } = useCurrentUser();
  const queryClient = useQueryClient();

  const { data: applications = [], isLoading } = useQuery({
    queryKey: ["seller-applications-me", user?.id],
    queryFn: fetchMySellerApplications,
    enabled: Boolean(user?.id),
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      businessName: "",
      businessDescription: "",
      nidOrDocument: "",
    },
  });

  const submitMutation = useMutation({
    mutationFn: submitSellerApplication,
    onSuccess: async () => {
      toast.success("Seller application submitted for admin review!");
      reset();
      await queryClient.invalidateQueries({
        queryKey: ["seller-applications-me", user?.id],
      });
      await refetch();
    },
    onError: (err) => {
      toast.error(
        err instanceof Error ? err.message : "Could not submit application."
      );
    },
  });

  const latestApp = applications[0] ?? null;
  const isApproved =
    user?.role === "seller" && user.sellerStatus === "approved";
  const hasPending = latestApp?.status === "pending";

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h2 className="font-display text-2xl text-foreground">
          Become a Seller
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Apply for verified seller access to publish pre-owned listings on
          AbarBazar.
        </p>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl border border-border bg-card" />
      ) : isApproved ? (
        <div className="rounded-2xl border border-primary/30 bg-primary-container/30 p-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" />
            <div>
              <h3 className="font-sans text-base font-semibold text-foreground">
                Your seller account is approved
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                You can already create and manage product listings from the
                Seller Dashboard.
              </p>
            </div>
          </div>
        </div>
      ) : hasPending && latestApp ? (
        <div className="rounded-2xl border border-border bg-card p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tertiary-container text-tertiary">
              <Clock className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-sans text-base font-semibold text-foreground">
                Application Pending Review
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Your application for{" "}
                <span className="font-semibold text-foreground">
                  {latestApp.businessName}
                </span>{" "}
                is awaiting admin approval. You will keep normal buyer access in
                the meantime.
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Submitted on{" "}
                {new Date(latestApp.createdAt).toLocaleDateString("en-BD", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <>
          {latestApp?.status === "rejected" && (
            <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
              <div className="flex items-start gap-3">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
                <div>
                  <h3 className="font-sans text-sm font-semibold text-foreground">
                    Previous application was rejected
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {latestApp.rejectionReason ||
                      "Please update your details and submit a new application."}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
            <div className="mb-5 flex items-center gap-2 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-primary" />
              <span>
                All applications are reviewed by an administrator before seller
                permissions are granted.
              </span>
            </div>

            <form
              onSubmit={handleSubmit((values) => submitMutation.mutate(values))}
              noValidate
              className="space-y-4"
            >
              <div>
                <label
                  htmlFor="seller-business-name"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Business / Shop Name *
                </label>
                <input
                  id="seller-business-name"
                  type="text"
                  placeholder="e.g., Dhaka Gadget Hub"
                  className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                  {...register("businessName")}
                />
                {errors.businessName && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.businessName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-nid"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  NID or Supporting Document Reference *
                </label>
                <input
                  id="seller-nid"
                  type="text"
                  placeholder="Document number or secure link"
                  className="h-11 w-full rounded-lg border border-border bg-surface-low px-3.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                  {...register("nidOrDocument")}
                />
                {errors.nidOrDocument && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.nidOrDocument.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="seller-description"
                  className="mb-1.5 block text-xs font-semibold text-foreground"
                >
                  Business Description *
                </label>
                <textarea
                  id="seller-description"
                  rows={4}
                  placeholder="Tell our team what kinds of pre-owned products you plan to sell..."
                  className="w-full rounded-lg border border-border bg-surface-low px-3.5 py-2.5 text-sm text-foreground focus:border-primary focus:bg-card focus:outline-none"
                  {...register("businessDescription")}
                />
                {errors.businessDescription && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.businessDescription.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                disabled={submitMutation.isPending}
                className="h-11 gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
              >
                {submitMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Store className="h-4 w-4" />
                )}
                Submit Seller Application
              </Button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
