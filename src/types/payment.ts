import type { PaginationMeta } from "./marketplace";

export type PaymentGateway = "sslcommerz" | "stripe";

export type PaymentRecordStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface PaymentRecord {
  id: string;
  orderId: string;
  buyerId: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: PaymentGateway;
  status: PaymentRecordStatus;
  gatewayTransactionId?: string | null;
  requiresManualReview?: boolean;
  manualReviewReason?: string | null;
  refundReason?: string | null;
  verifiedAt: string | null;
  refundedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FetchMyPaymentsParams {
  page?: number;
  limit?: number;
  status?: PaymentRecordStatus;
  method?: PaymentGateway;
}

export interface PaginatedPaymentsResponse {
  payments: PaymentRecord[];
  meta: PaginationMeta;
}

export function getPaymentRecordStatusBadgeClasses(
  status: PaymentRecordStatus | string | null | undefined
): string {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-700 border border-emerald-200";
    case "pending":
      return "bg-amber-50 text-amber-800 border border-amber-200";
    case "failed":
    case "cancelled":
      return "bg-destructive/10 text-destructive border border-destructive/20";
    case "refunded":
      return "bg-slate-100 text-slate-700 border border-slate-200";
    default:
      return "bg-surface-container text-muted-foreground border border-border";
  }
}

export function formatPaymentMethodLabel(
  method: PaymentGateway | string | null | undefined
): string {
  if (method === "stripe") return "Stripe";
  if (method === "sslcommerz") return "SSLCommerz";
  return "Online Payment";
}

export function formatPaymentRecordStatusLabel(
  status: PaymentRecordStatus | string | null | undefined
): string {
  if (!status) return "Pending";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function isValidObjectId(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[a-f\d]{24}$/i.test(value.trim());
}
