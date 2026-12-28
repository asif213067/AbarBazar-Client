import { SiteFooter } from "@/components/shared/SiteFooter";
import { SiteHeader } from "@/components/shared/SiteHeader";
import { ListingDetailsSkeleton } from "@/components/shared/Skeletons";

export default function ListingDetailsLoading() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <ListingDetailsSkeleton />
      </main>
      <SiteFooter />
    </div>
  );
}
