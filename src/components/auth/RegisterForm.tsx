"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth";
import { submitSellerApplication } from "@/lib/buyer-api";
import {
  registerSchema,
  type RegisterFormValues,
} from "@/lib/validations/auth";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { PasswordInput } from "./PasswordInput";

export function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultIntent =
    searchParams.get("role") === "seller" ? "seller" : "buyer";
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      intent: defaultIntent,
      businessName: "",
      nidOrDocument: "",
      businessDescription: "",
    },
  });

  const selectedIntent = useWatch({ control, name: "intent" });

  const onSubmit = async (values: RegisterFormValues) => {
    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: values.name,
        email: values.email,
        password: values.password,
      });

      if (error) {
        toast.error(
          error.message || "Could not create account. Please try again."
        );
        return;
      }

      if (values.intent === "seller") {
        try {
          await submitSellerApplication({
            businessName: values.businessName?.trim() || "",
            businessDescription: values.businessDescription?.trim() || "",
            nidOrDocument: values.nidOrDocument?.trim() || "",
          });
          toast.success(
            "Account created and seller application submitted for admin approval!"
          );
        } catch (appErr) {
          toast.error(
            appErr instanceof Error
              ? `Account created, but seller application could not be submitted: ${appErr.message}`
              : "Account created, but seller application could not be submitted. Please submit it here."
          );
        }
        router.push("/dashboard/buyer/become-seller");
      } else {
        toast.success("Welcome to AbarBazar! Your account is ready.");
        router.push("/");
      }
      router.refresh();
    } catch {
      toast.error("Unable to create account right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-[32px] leading-tight text-foreground">
        Create Your Account.
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Join AbarBazar to discover verified pre-owned products or apply to sell
        with your local community.
      </p>

      <div className="mt-6">
        <GoogleSignInButton
          callbackPath={
            selectedIntent === "seller"
              ? "/dashboard/buyer/become-seller"
              : "/"
          }
        />
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>or register with email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="register-name"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Full Name <span className="text-destructive">*</span>
          </label>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            placeholder="e.g., Nusrat Jahan"
            className={`h-11 w-full rounded-lg border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus:bg-card focus:outline-none ${
              errors.name
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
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
            htmlFor="register-email"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Email Address <span className="text-destructive">*</span>
          </label>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className={`h-11 w-full rounded-lg border bg-surface-low px-3.5 text-sm text-foreground placeholder:text-muted-foreground transition-colors duration-150 focus:bg-card focus:outline-none ${
              errors.email
                ? "border-destructive focus:border-destructive"
                : "border-border focus:border-primary"
            }`}
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Password <span className="text-destructive">*</span>
            </label>
            <PasswordInput
              id="register-password"
              autoComplete="new-password"
              placeholder="Min. 6 chars."
              hasError={Boolean(errors.password)}
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1 text-xs text-destructive">
                {errors.password.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="mb-1.5 block text-xs font-semibold text-foreground"
            >
              Confirm Password <span className="text-destructive">*</span>
            </label>
            <PasswordInput
              id="register-confirm-password"
              autoComplete="new-password"
              placeholder="Repeat password"
              hasError={Boolean(errors.confirmPassword)}
              {...register("confirmPassword")}
            />
            {errors.confirmPassword && (
              <p className="mt-1 text-xs text-destructive">
                {errors.confirmPassword.message}
              </p>
            )}
          </div>
        </div>

        <p className="-mt-1 text-[11px] text-muted-foreground">
          Use at least 6 characters with at least one uppercase and one
          lowercase letter.
        </p>

        {/* Buyer vs Seller Intent */}
        <div>
          <span className="mb-2 block text-xs font-semibold text-foreground">
            How do you plan to use AbarBazar?{" "}
            <span className="text-destructive">*</span>
          </span>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() =>
                setValue("intent", "buyer", { shouldValidate: true })
              }
              aria-pressed={selectedIntent === "buyer"}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all duration-150 ${
                selectedIntent === "buyer"
                  ? "border-primary bg-primary-container/50"
                  : "border-border bg-surface-low hover:border-outline-variant"
              }`}
            >
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  selectedIntent === "buyer"
                    ? "border-primary bg-primary"
                    : "border-outline-variant bg-card"
                }`}
              >
                {selectedIntent === "buyer" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-card" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-foreground">
                  I want to Buy
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  Browse &amp; message sellers
                </span>
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                setValue("intent", "seller", { shouldValidate: true })
              }
              aria-pressed={selectedIntent === "seller"}
              className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-all duration-150 ${
                selectedIntent === "seller"
                  ? "border-primary bg-primary-container/50"
                  : "border-border bg-surface-low hover:border-outline-variant"
              }`}
            >
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  selectedIntent === "seller"
                    ? "border-primary bg-primary"
                    : "border-outline-variant bg-card"
                }`}
              >
                {selectedIntent === "seller" && (
                  <span className="h-1.5 w-1.5 rounded-full bg-card" />
                )}
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-semibold text-foreground">
                  I want to Buy and Sell
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  Requires admin approval
                </span>
              </span>
            </button>
          </div>
        </div>

        {selectedIntent === "seller" ? (
          <div className="space-y-3 rounded-xl border border-border bg-surface-low p-4">
            <p className="text-[11px] leading-4 text-muted-foreground">
              Your account starts with normal buyer access while an admin
              reviews your seller application.
            </p>
            <div>
              <label
                htmlFor="register-business-name"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Business / Shop Name <span className="text-destructive">*</span>
              </label>
              <input
                id="register-business-name"
                type="text"
                placeholder="e.g., Dhaka Gadget Hub"
                className={`h-10 w-full rounded-lg border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none ${
                  errors.businessName
                    ? "border-destructive focus:border-destructive"
                    : "border-border focus:border-primary"
                }`}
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
                htmlFor="register-nid"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                NID or Supporting Document Reference{" "}
                <span className="text-destructive">*</span>
              </label>
              <input
                id="register-nid"
                type="text"
                placeholder="Document number or secure link"
                className={`h-10 w-full rounded-lg border bg-card px-3.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none ${
                  errors.nidOrDocument
                    ? "border-destructive focus:border-destructive"
                    : "border-border focus:border-primary"
                }`}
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
                htmlFor="register-business-description"
                className="mb-1.5 block text-xs font-semibold text-foreground"
              >
                Business Description <span className="text-destructive">*</span>
              </label>
              <textarea
                id="register-business-description"
                rows={3}
                placeholder="Describe what kinds of pre-owned products you plan to sell..."
                className={`w-full rounded-lg border bg-card px-3.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none ${
                  errors.businessDescription
                    ? "border-destructive focus:border-destructive"
                    : "border-border focus:border-primary"
                }`}
                {...register("businessDescription")}
              />
              {errors.businessDescription && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.businessDescription.message}
                </p>
              )}
            </div>
          </div>
        ) : null}

        <Button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-primary transition-colors hover:underline"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
