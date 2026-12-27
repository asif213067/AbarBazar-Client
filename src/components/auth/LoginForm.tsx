"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth";
import { loginSchema, type LoginFormValues } from "@/lib/validations/auth";
import { GoogleSignInButton } from "./GoogleSignInButton";
import { PasswordInput } from "./PasswordInput";

export function LoginForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: values.email,
        password: values.password,
        rememberMe: values.rememberMe,
      });

      if (error) {
        toast.error(error.message || "Invalid email or password.");
        return;
      }

      toast.success("Welcome back to AbarBazar!");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Unable to sign in right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1 className="font-display text-[32px] leading-tight text-foreground">
        Welcome Back!
      </h1>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Sign in with your AbarBazar account to manage saved listings, message
        sellers, or track your sales.
      </p>

      <div className="mt-6">
        <GoogleSignInButton callbackPath="/" />
      </div>

      <div className="my-5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>or sign in with email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold text-foreground"
          >
            Email Address <span className="text-destructive">*</span>
          </label>
          <input
            id="login-email"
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

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor="login-password"
              className="text-xs font-semibold text-foreground"
            >
              Password <span className="text-destructive">*</span>
            </label>
            <button
              type="button"
              onClick={() =>
                toast.info(
                  "Password reset will be available soon. Contact hello@abarbazar.bd for assistance."
                )
              }
              className="text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
            >
              Forgot Password?
            </button>
          </div>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            placeholder="Enter your password"
            hasError={Boolean(errors.password)}
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-border accent-primary"
            {...register("rememberMe")}
          />
          <span>Remember me</span>
        </label>

        <Button
          type="submit"
          disabled={submitting}
          className="h-11 w-full rounded-lg bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          {submitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Login
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        New to AbarBazar?{" "}
        <Link
          href="/register"
          className="font-semibold text-foreground transition-colors hover:text-primary"
        >
          Create Account
        </Link>
      </p>
    </div>
  );
}
