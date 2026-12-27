import { Suspense } from "react";
import { AdminSellerApplications } from "@/components/dashboard/admin/AdminSellerApplications";

export default function AdminSellerApplicationsPage() {
  return (
    <Suspense
      fallback={
        <div role="status" aria-live="polite" className="space-y-4">
          <span className="sr-only">Loading seller applications</span>
          <div className="h-16 animate-pulse rounded-2xl bg-surface-container" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-container" />
          <div className="h-72 animate-pulse rounded-2xl bg-surface-container" />
        </div>
      }
    >
      <AdminSellerApplications />
    </Suspense>
  );
}
