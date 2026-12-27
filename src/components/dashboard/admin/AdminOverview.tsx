"use client";

import { useQuery } from "@tanstack/react-query";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { fetchAdminOverviewAnalytics } from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { AdminErrorState } from "./AdminStates";
import { AdminOverviewInsights } from "./overview/AdminOverviewInsights";
import { AdminOverviewMetrics } from "./overview/AdminOverviewMetrics";
import { AdminPendingApprovals } from "./overview/AdminPendingApprovals";
import { AdminRecentActivity } from "./overview/AdminRecentActivity";
import { AdminRecentOrders } from "./overview/AdminRecentOrders";
import { AdminTrendCharts } from "./overview/AdminTrendCharts";
import { AdminWelcomeBanner } from "./overview/AdminWelcomeBanner";

function OverviewSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-4">
      <span className="sr-only">Loading admin overview</span>
      <div className="h-36 animate-pulse rounded-2xl bg-surface-container" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-2xl bg-surface-container"
          />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 2 }).map((_, index) => (
          <div
            key={index}
            className="h-36 animate-pulse rounded-2xl bg-surface-container"
          />
        ))}
      </div>
      <div className="h-72 animate-pulse rounded-2xl bg-surface-container" />
    </div>
  );
}

export function AdminOverview() {
  const { user } = useCurrentUser();

  const overviewQuery = useQuery({
    queryKey: adminKeys.analytics.overview,
    queryFn: fetchAdminOverviewAnalytics,
  });

  const overview = overviewQuery.data;

  if (overviewQuery.isLoading) {
    return <OverviewSkeleton />;
  }

  if (overviewQuery.isError || !overview) {
    return (
      <AdminErrorState
        title="Unable to load the admin overview"
        message={
          overviewQuery.error instanceof Error
            ? overviewQuery.error.message
            : "The marketplace overview could not be retrieved right now."
        }
        onRetry={() => void overviewQuery.refetch()}
        isRetrying={overviewQuery.isFetching}
      />
    );
  }

  return (
    <div className="space-y-7">
      <AdminWelcomeBanner
        name={user?.name || "Administrator"}
        pendingApplications={overview.sellerApplications.byStatus.pending ?? 0}
        pendingListings={overview.listings.byStatus.pending ?? 0}
      />
      <AdminOverviewMetrics overview={overview} />
      <AdminTrendCharts />
      <AdminRecentOrders />
      <AdminPendingApprovals />
      <AdminOverviewInsights />
      <AdminRecentActivity />
    </div>
  );
}
