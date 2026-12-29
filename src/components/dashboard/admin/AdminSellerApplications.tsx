"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  CheckCircle2,
  Eye,
  Loader2,
  RefreshCw,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  approveAdminSellerApplication,
  fetchAdminOverviewAnalytics,
  fetchAdminSellerApplications,
  rejectAdminSellerApplication,
} from "@/lib/admin-api";
import { adminKeys, invalidateAdminQueries } from "@/lib/admin-queries";
import {
  formatAdminDate,
  formatRoleLabel,
  formatSellerStatusLabel,
  getRoleTone,
  getSellerStatusTone,
  type AdminApplicationsParams,
  type AdminSellerApplication,
} from "@/types/admin";
import type { SellerStatus } from "@/types/auth";
import { AdminBadge } from "./AdminBadge";
import { AdminFilterTabs } from "./AdminFilterTabs";
import { AdminPageHeader } from "./AdminPageHeader";
import { AdminPagination } from "./AdminPagination";
import {
  AdminEmptyState,
  AdminErrorState,
  AdminLoadingState,
} from "./AdminStates";
import { AdminReasonDialog } from "./AdminReasonDialog";
import { ApplicationDetailsDialog } from "./ApplicationDetailsDialog";
import { ConfirmActionDialog } from "./ConfirmActionDialog";

const PAGE_SIZE = 10;

type StatusTab = "all" | SellerStatus;

interface PendingReviewAction {
  type: "approve" | "reject";
  application: AdminSellerApplication;
}

export function AdminSellerApplications() {
  const queryClient = useQueryClient();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<StatusTab>(() => {
    const param = searchParams.get("status");
    return param === "pending" ||
      param === "approved" ||
      param === "rejected"
      ? param
      : "all";
  });
  const [page, setPage] = useState(1);
  const [selectedApplication, setSelectedApplication] =
    useState<AdminSellerApplication | null>(null);
  const [reviewAction, setReviewAction] =
    useState<PendingReviewAction | null>(null);

  const params: AdminApplicationsParams = {
    page,
    limit: PAGE_SIZE,
    status: status === "all" ? undefined : status,
  };

  const applicationsQuery = useQuery({
    queryKey: adminKeys.applications.list(params),
    queryFn: () => fetchAdminSellerApplications(params),
    placeholderData: keepPreviousData,
  });

  const overviewQuery = useQuery({
    queryKey: adminKeys.analytics.overview,
    queryFn: fetchAdminOverviewAnalytics,
  });

  const approveMutation = useMutation({
    mutationFn: (applicationId: string) =>
      approveAdminSellerApplication(applicationId),
  });

  const rejectMutation = useMutation({
    mutationFn: ({
      applicationId,
      reason,
    }: {
      applicationId: string;
      reason?: string;
    }) => rejectAdminSellerApplication(applicationId, reason),
  });

  const applications = applicationsQuery.data?.applications ?? [];
  const meta = applicationsQuery.data?.meta;
  const counts = overviewQuery.data?.sellerApplications.byStatus;
  const overview = overviewQuery.data?.sellerApplications;

  const tabs: Array<{ value: StatusTab; label: string; count?: number }> = [
    { value: "all", label: "All", count: overview?.total },
    { value: "pending", label: "Pending", count: counts?.pending },
    { value: "approved", label: "Approved", count: counts?.approved },
    { value: "rejected", label: "Rejected", count: counts?.rejected },
  ];

  const handleApprove = async () => {
    if (!reviewAction) return;
    const application = reviewAction.application;
    await approveMutation.mutateAsync(application.id);
    await invalidateAdminQueries(queryClient);
    toast.success(
      `Application for "${application.businessName}" approved. The applicant is now an approved seller.`
    );
    setReviewAction(null);
  };

  const handleReject = async (reason: string | undefined) => {
    if (!reviewAction) return;
    const application = reviewAction.application;
    await rejectMutation.mutateAsync({
      applicationId: application.id,
      reason,
    });
    await invalidateAdminQueries(queryClient);
    toast.success(
      `Application for "${application.businessName}" rejected.`
    );
    setReviewAction(null);
  };

  const openApprove = (application: AdminSellerApplication) => {
    setSelectedApplication(null);
    setReviewAction({ type: "approve", application });
  };

  const openReject = (application: AdminSellerApplication) => {
    setSelectedApplication(null);
    setReviewAction({ type: "reject", application });
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Seller Applications"
        description="Verify business details and documentation before granting seller access. Approving an application upgrades the applicant to an approved seller account; rejecting records feedback and keeps the buyer role."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void applicationsQuery.refetch()}
            disabled={applicationsQuery.isFetching}
            className="h-9 gap-2 px-3 text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${
                applicationsQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>
        }
      />

      <section
        aria-label="Seller application summary"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        {[
          {
            label: "Total Applications",
            value: overview?.total ?? 0,
            className: "text-foreground",
          },
          {
            label: "Pending Review",
            value: counts?.pending ?? 0,
            className: "text-tertiary",
          },
          {
            label: "Approved",
            value: counts?.approved ?? 0,
            className: "text-primary",
          },
          {
            label: "Rejected",
            value: counts?.rejected ?? 0,
            className: "text-destructive",
          },
        ].map((item) => (
          <div
            key={item.label}
            className="rounded-2xl border border-border bg-card px-4 py-3.5"
          >
            <p className="text-xs font-medium text-muted-foreground">
              {item.label}
            </p>
            <p
              className={`mt-1 font-mono text-2xl font-semibold ${item.className}`}
            >
              {overviewQuery.isLoading ? "—" : item.value}
            </p>
          </div>
        ))}
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div>
          <p className="text-xs font-semibold text-foreground">
            Review queue
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Applications are listed by newest submission.
          </p>
        </div>
        <AdminFilterTabs
          tabs={tabs}
          value={status}
          ariaLabel="Filter seller applications by status"
          onChange={(nextStatus) => {
            setStatus(nextStatus);
            setPage(1);
          }}
        />
      </div>

      {applicationsQuery.isLoading ? (
        <AdminLoadingState rows={6} label="Loading seller applications" />
      ) : applicationsQuery.isError ? (
        <AdminErrorState
          title="Unable to load seller applications"
          message={
            applicationsQuery.error instanceof Error
              ? applicationsQuery.error.message
              : "Something went wrong while fetching seller applications."
          }
          onRetry={() => void applicationsQuery.refetch()}
          isRetrying={applicationsQuery.isFetching}
        />
      ) : applications.length === 0 ? (
        <AdminEmptyState
          icon={Store}
          title={
            status === "all"
              ? "No seller applications yet"
              : `No ${status} applications`
          }
          description={
            status === "all"
              ? "Applications submitted by buyers who want to sell on AbarBazar will appear here."
              : `There are currently no seller applications with the ${status} status.`
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-3 text-xs text-muted-foreground sm:px-5">
            <span>
              Showing{" "}
              <span className="font-semibold text-foreground">
                {applications.length}
              </span>{" "}
              of{" "}
              <span className="font-mono font-semibold text-foreground">
                {meta?.total ?? 0}
              </span>{" "}
              applications
            </span>
            {applicationsQuery.isFetching ? (
              <span className="inline-flex items-center gap-1.5 text-primary">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Updating...
              </span>
            ) : null}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-sm">
              <thead className="border-b border-border bg-surface-low text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-5 py-3">Applicant</th>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Submitted</th>
                  <th className="px-4 py-3">Reviewed</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {applications.map((application) => {
                  const applicant = application.applicant;
                  const isPending = application.status === "pending";
                  return (
                    <tr
                      key={application.id}
                      className="align-middle transition-colors hover:bg-surface-low/40"
                    >
                      <td className="px-5 py-3.5">
                        <div className="min-w-0">
                          <p className="max-w-[190px] truncate text-sm font-semibold text-foreground">
                            {applicant?.name || "Applicant unavailable"}
                          </p>
                          <p className="max-w-[210px] truncate text-xs text-muted-foreground">
                            {applicant?.email || application.userId}
                          </p>
                          {applicant ? (
                            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                              <AdminBadge tone={getRoleTone(applicant.role)}>
                                {formatRoleLabel(applicant.role)}
                              </AdminBadge>
                              {applicant.isBanned ? (
                                <AdminBadge tone="danger">Banned</AdminBadge>
                              ) : null}
                            </div>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="max-w-[230px] truncate text-sm font-medium text-foreground">
                          {application.businessName}
                        </p>
                        <p className="mt-0.5 line-clamp-2 max-w-[260px] text-xs leading-5 text-muted-foreground">
                          {application.businessDescription}
                        </p>
                        <p className="mt-1 max-w-[240px] truncate text-[11px] text-muted-foreground">
                          Document: {application.nidOrDocument}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <AdminBadge
                          tone={getSellerStatusTone(application.status)}
                        >
                          {formatSellerStatusLabel(application.status)}
                        </AdminBadge>
                        {application.status === "rejected" &&
                        application.rejectionReason ? (
                          <p className="mt-1 max-w-[170px] truncate text-[11px] text-muted-foreground">
                            {application.rejectionReason}
                          </p>
                        ) : null}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {formatAdminDate(application.createdAt)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-xs text-muted-foreground">
                        {formatAdminDate(application.reviewedAt)}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedApplication(application)}
                            className="h-8 gap-1.5 px-2.5 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                          {isPending ? (
                            <>
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => openApprove(application)}
                                className="h-8 gap-1.5 px-2.5 text-xs"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Approve
                              </Button>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => openReject(application)}
                                className="h-8 gap-1.5 border-destructive/30 px-2.5 text-xs text-destructive hover:bg-destructive/10"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                Reject
                              </Button>
                            </>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <AdminPagination
            page={meta?.page ?? page}
            totalPages={meta?.totalPages ?? 0}
            total={meta?.total ?? 0}
            itemLabel="applications"
            onPageChange={setPage}
            disabled={applicationsQuery.isFetching}
          />
        </div>
      )}

      <ApplicationDetailsDialog
        application={selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onApprove={openApprove}
        onReject={openReject}
      />

      {reviewAction?.type === "approve" ? (
        <ConfirmActionDialog
          open
          onClose={() => setReviewAction(null)}
          title="Approve seller application?"
          description={`"${reviewAction.application.businessName}" will be approved. The applicant account will immediately be upgraded to an approved seller and notified in-app.`}
          confirmLabel="Approve Application"
          onConfirm={handleApprove}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <p className="font-semibold text-foreground">
              {reviewAction.application.businessName}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {reviewAction.application.applicant?.name ||
                "Applicant account unavailable"}
              {reviewAction.application.applicant?.email
                ? ` · ${reviewAction.application.applicant.email}`
                : ""}
            </p>
            {reviewAction.application.applicant?.isBanned ? (
              <p className="mt-2 font-semibold text-destructive">
                This applicant is banned. The backend will reject this approval
                until the account is unbanned.
              </p>
            ) : null}
          </div>
        </ConfirmActionDialog>
      ) : null}

      {reviewAction?.type === "reject" ? (
        <AdminReasonDialog
          open
          onClose={() => setReviewAction(null)}
          title="Reject seller application?"
          description={`"${reviewAction.application.businessName}" will be marked as rejected. The applicant keeps their buyer role and can submit a new application later.`}
          reasonLabel="Rejection reason (optional)"
          placeholder="Explain what needs to be corrected before reapplying..."
          confirmLabel="Reject Application"
          tone="destructive"
          onConfirm={handleReject}
        >
          <div className="rounded-xl border border-border bg-surface-low px-4 py-3 text-xs">
            <p className="font-semibold text-foreground">
              {reviewAction.application.businessName}
            </p>
            <p className="mt-0.5 text-muted-foreground">
              {reviewAction.application.applicant?.name ||
                "Applicant account unavailable"}
              {reviewAction.application.applicant?.email
                ? ` · ${reviewAction.application.applicant.email}`
                : ""}
            </p>
            <p className="mt-2 text-muted-foreground">
              If you provide a reason, it is stored on the application and
              included in the applicant&apos;s in-app notification.
            </p>
          </div>
        </AdminReasonDialog>
      ) : null}
    </div>
  );
}
