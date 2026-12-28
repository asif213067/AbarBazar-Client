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
  verifiedAt: string | null;
  refundedAt: string | null;
  createdAt: string;
  updatedAt: string;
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
