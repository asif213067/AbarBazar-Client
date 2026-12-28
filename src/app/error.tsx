"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application error boundary caught:", error.digest ?? "unknown");
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-24">
        <section className="w-full max-w-lg rounded-2xl border border-border bg-card p-8 text-center shadow-sm sm:p-10">
          <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <AlertTriangle className="h-7 w-7" />
          </span>

          <h1 className="mt-5 font-display text-2xl text-foreground sm:text-3xl">
            Something Went Wrong
          </h1>
          <p className="mx-auto mt-2.5 max-w-sm text-sm leading-6 text-muted-foreground">
            We encountered an unexpected error while loading this page. Please
            try again or return to the homepage.
          </p>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row sm:justify-center">
            <Button
              type="button"
              onClick={reset}
              className="h-10 gap-2 bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              <RotateCcw className="h-4 w-4" />
              Try Again
            </Button>
            <Link
              href="/"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Home className="h-4 w-4" />
              Go to Homepage
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
