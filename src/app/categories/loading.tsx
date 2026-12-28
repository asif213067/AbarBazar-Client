import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { CategoryGridSkeleton } from "@/components/shared/Skeletons";

export default function CategoriesLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <div className="mx-auto max-w-2xl space-y-3 text-center">
          <div className="mx-auto h-6 w-32 animate-pulse rounded-full bg-surface-container" />
          <div className="mx-auto h-10 w-72 max-w-full animate-pulse rounded bg-surface-container" />
          <div className="mx-auto h-4 w-96 max-w-full animate-pulse rounded bg-surface-container" />
        </div>
        <div className="mt-8 h-48 w-full animate-pulse rounded-2xl bg-surface-container sm:h-64" />
        <div className="mt-8">
          <CategoryGridSkeleton count={6} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
