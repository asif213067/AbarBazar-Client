"use client";

import { CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  formatAdminDateTime,
  formatSellerStatusLabel,
  getSellerStatusTone,
  type AdminSellerApplication,
} from "@/types/admin";
import { AdminAvatar } from "./AdminAvatar";
import { AdminBadge } from "./AdminBadge";
import { AdminDetailGrid, AdminDetailItem } from "./AdminDetailList";
import { AdminModal } from "./AdminModal";

export function ApplicationDetailsDialog({
  application,
  onClose,
  onApprove,
  onReject,
}: {
  application: AdminSellerApplication | null;
  onClose: () => void;
  onApprove: (application: AdminSellerApplication) => void;
  onReject: (application: AdminSellerApplication) => void;
}) {
  if (!application) return null;

  const applicant = application.applicant;
  const isPending = application.status === "pending";

  return (
    <AdminModal
      open
      onClose={onClose}
      title="Seller application details"
      description="Review the business profile and verification reference submitted by this applicant."
      className="sm:max-w-2xl"
      footer={
        isPending ? (
          <>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="h-10 px-4 text-sm"
            >
              Close
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => onReject(application)}
              className="h-10 gap-1.5 px-4 text-sm font-semibold"
            >
              <XCircle className="h-4 w-4" />
              Reject Application
            </Button>
            <Button
              type="button"
              onClick={() => onApprove(application)}
              className="h-10 gap-1.5 px-4 text-sm font-semibold"
            >
              <CheckCircle2 className="h-4 w-4" />
              Approve Application
            </Button>
          </>
        ) : undefined
      }
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-low p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            <AdminAvatar
              name={applicant?.name || application.businessName}
              email={applicant?.email || ""}
              size="md"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-foreground">
                {applicant?.name || "Applicant account unavailable"}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {applicant?.email || application.userId}
              </p>
              {applicant?.isBanned ? (
                <p className="mt-1 text-[11px] font-semibold text-destructive">
                  Applicant account is currently banned
                </p>
              ) : null}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <AdminBadge tone={getSellerStatusTone(application.status)}>
              {formatSellerStatusLabel(application.status)}
            </AdminBadge>
          </div>
        </div>

        <section>
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Business profile
          </h3>
          <AdminDetailGrid>
            <AdminDetailItem label="Business name" wide>
              <span className="font-semibold">
                {application.businessName}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Business description" wide>
              <span className="whitespace-pre-wrap">
                {application.businessDescription}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="NID / document reference" wide>
              <span className="whitespace-pre-wrap break-words">
                {application.nidOrDocument}
              </span>
            </AdminDetailItem>
          </AdminDetailGrid>
        </section>

        <section className="border-t border-border/70 pt-5">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Application record
          </h3>
          <AdminDetailGrid>
            <AdminDetailItem label="Application ID">
              <span className="break-all font-mono text-xs">
                {application.id}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Applicant user ID">
              <span className="break-all font-mono text-xs">
                {application.userId}
              </span>
            </AdminDetailItem>
            <AdminDetailItem label="Submitted">
              {formatAdminDateTime(application.createdAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Last updated">
              {formatAdminDateTime(application.updatedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Reviewed at">
              {formatAdminDateTime(application.reviewedAt)}
            </AdminDetailItem>
            <AdminDetailItem label="Reviewed by">
              {application.reviewedBy ? (
                <span className="break-all font-mono text-xs">
                  {application.reviewedBy}
                </span>
              ) : (
                "—"
              )}
            </AdminDetailItem>
            {application.status === "rejected" ? (
              <AdminDetailItem label="Rejection reason" wide>
                {application.rejectionReason || "No reason was recorded."}
              </AdminDetailItem>
            ) : null}
          </AdminDetailGrid>
        </section>
      </div>
    </AdminModal>
  );
}
