import type { OrderStatus, PaymentStatus } from "./buyer";
import type {
  ListingCondition,
  ListingImage,
  ListingStatus,
  PaginationMeta,
} from "./marketplace";

export interface MonthlyRevenuePoint {
  year: number;
  month: number;
  label: string;
  revenue: number;
  transactions: number;
}

export interface SellerOverviewAnalytics {
  listings: {
    total: number;
    active: number;
    pending: number;
    rejected: number;
    sold: number;
    totalViews: number;
    byStatus: Record<string, number>;
  };
  orders: {
    total: number;
    paidOrders: number;
    byStatus: Record<string, number>;
  };
  revenue: {
    total: number;
    monthly: MonthlyRevenuePoint[];
  };
  reviews: {
    total: number;
    averageRating: number;
  };
}

export interface SellerOrder {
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
  buyer: {
    id: string;
    name: string;
  } | null;
}

export interface PaginatedSellerOrdersResponse {
  orders: SellerOrder[];
  meta: PaginationMeta;
}

export interface ImageKitUploadAuthParams {
  token: string;
  expire: number;
  signature: string;
  publicKey: string;
  urlEndpoint: string;
}

export interface CreateListingPayload {
  title: string;
  description: string;
  images: ListingImage[];
  price: number;
  categoryId: string;
  condition: ListingCondition;
  location: string;
}

export type UpdateListingPayload = Partial<CreateListingPayload>;

export function getListingStatusBadgeClasses(status: ListingStatus): string {
  switch (status) {
    case "approved":
    case "active":
      return "bg-primary-container text-on-primary-container";
    case "pending":
      return "bg-tertiary-container text-tertiary";
    case "sold":
      return "bg-surface-container text-foreground";
    case "rejected":
    case "removed":
      return "bg-destructive/10 text-destructive";
    default:
      return "bg-surface-container text-muted-foreground";
  }
}

export function formatListingStatusLabel(status: ListingStatus): string {
  if (status === "approved") return "Active";
  return status.charAt(0).toUpperCase() + status.slice(1);
}
