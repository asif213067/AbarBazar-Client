import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { ProductGridSkeleton } from "@/components/shared/Skeletons";

export default function ListingsLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 pb-16 pt-6 sm:px-6">
        <div className="h-8 w-56 animate-pulse rounded bg-surface-container" />
        <div className="mt-2 h-4 w-80 max-w-full animate-pulse rounded bg-surface-container" />
        <div className="mt-6">
          <ProductGridSkeleton count={8} />
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
