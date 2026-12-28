import type { PaginationMeta } from "./marketplace";
import type { PaymentGateway } from "./payment";

export type RefundReason =
  | "item_not_received"
  | "damaged_item"
  | "not_as_described"
  | "wrong_item"
  | "changed_mind"
  | "other";

export type RefundRequestStatus = "pending" | "approved" | "rejected";

export const REFUND_REASON_OPTIONS: ReadonlyArray<{
  value: RefundReason;
  label: string;
}> = [
  { value: "item_not_received", label: "Item not received" },
  { value: "damaged_item", label: "Item arrived damaged" },
  { value: "not_as_described", label: "Item not as described" },
  { value: "wrong_item", label: "Wrong item received" },
  { value: "changed_mind", label: "Changed my mind" },
  { value: "other", label: "Other reason" },
];

export interface RefundRequestItem {
  id: string;
  orderId: string;
  paymentId: string;
  buyerId: string;
  sellerId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentGateway;
  reason: RefundReason;
  explanation: string | null;
  status: RefundRequestStatus;
  adminId: string | null;
  adminNote: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  order: {
    id: string;
    status: string;
    paymentStatus: string;
    listingTitle: string;
    listingImageUrl: string | null;
  } | null;
  payment: {
    id: string;
    transactionId: string;
    status: string;
    method: PaymentGateway;
  } | null;
  buyer: {
    id: string;
    name: string;
    email: string;
  } | null;
  seller: {
    id: string;
    name: string;
    businessName: string | null;
  } | null;
}

export interface PaginatedRefundRequestsResponse {
  refundRequests: RefundRequestItem[];
  meta: PaginationMeta;
}

export function formatRefundReasonLabel(reason: RefundReason): string {
  return (
    REFUND_REASON_OPTIONS.find((opt) => opt.value === reason)?.label ??
    reason.replace(/_/g, " ")
  );
}

export function formatRefundStatusLabel(status: RefundRequestStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getRefundStatusTone(
  status: RefundRequestStatus
): "warning" | "success" | "danger" {
  switch (status) {
    case "approved":
      return "success";
    case "rejected":
      return "danger";
    case "pending":
    default:
      return "warning";
  }
}

export function getRefundStatusBadgeClasses(
  status: RefundRequestStatus
): string {
  switch (status) {
    case "approved":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "rejected":
      return "bg-destructive/10 text-destructive border border-destructive/20";
    case "pending":
    default:
      return "bg-amber-50 text-amber-800 border border-amber-200";
  }
}
