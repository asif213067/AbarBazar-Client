import type { PaginationMeta } from "./marketplace";

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";

export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface BuyerOrder {
  id: string;
  buyerId: string;
  sellerId: string;
  listingId: string;
  listingSnapshot: {
    title: string;
    price: number;
    imageUrl: string | null;
  };
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    postalCode: string | null;
    notes: string | null;
  };
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  createdAt: string;
  updatedAt: string;
  seller: {
    id: string;
    name: string;
    businessName?: string | null;
  } | null;
}

export interface PaginatedOrdersResponse {
  orders: BuyerOrder[];
  meta: PaginationMeta;
}

export interface BuyerOverviewAnalytics {
  orders: {
    total: number;
    active: number;
    delivered: number;
    byStatus: Record<OrderStatus, number>;
  };
  spending: {
    totalPaid: number;
    paidOrders: number;
    totalRefunded: number;
  };
  reviews: {
    total: number;
  };
}

export interface SellerApplicationItem {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface UpdateProfilePayload {
  name?: string;
  phone?: string | null;
  address?: string | null;
  profileImage?: string | null;
}

export function getOrderStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case "delivered":
    case "confirmed":
      return "bg-primary-container text-on-primary-container";
    case "shipped":
      return "bg-tertiary-container text-tertiary";
    case "pending":
      return "bg-surface-container text-secondary";
    case "cancelled":
    case "refunded":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-surface-container text-muted-foreground";
  }
}

export function formatOrderStatusLabel(status: OrderStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatPaymentStatusLabel(status: PaymentStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
