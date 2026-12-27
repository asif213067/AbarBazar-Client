import { Suspense } from "react";
import { AdminPayments } from "@/components/dashboard/admin/AdminPayments";

export default function AdminPaymentsPage() {
  return (
    <Suspense
      fallback={
        <div
          role="status"
          aria-live="polite"
          className="space-y-4"
        >
          <span className="sr-only">Loading payment management</span>
          <div className="h-16 animate-pulse rounded-2xl bg-surface-container" />
          <div className="h-24 animate-pulse rounded-2xl bg-surface-container" />
          <div className="h-72 animate-pulse rounded-2xl bg-surface-container" />
        </div>
      }
    >
      <AdminPayments />
    </Suspense>
  );
}
