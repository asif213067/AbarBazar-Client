import { formatBDT } from "@/lib/format";
import type { SellerStatus, UserRole } from "./auth";
import type { OrderStatus, PaymentStatus } from "./buyer";
import type {
  Category,
  Listing,
  ListingSortOption,
  ListingStatus,
  PaginationMeta,
  ReviewItem,
} from "./marketplace";

export type AdminTone =
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "info"
  | "featured";

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  image: string | null;
  profileImage: string | null;
  phone: string | null;
  address: string | null;
  role: UserRole;
  sellerStatus: SellerStatus | null;
  businessName: string | null;
  businessDescription: string | null;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminSellerApplication {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  applicant: {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    sellerStatus: SellerStatus | null;
    isBanned: boolean;
  } | null;
}

export interface AdminListing extends Listing {
  rejectionReason: string | null;
  reviewedBy: string | null;
  reviewedAt: string | null;
  removalReason: string | null;
  removedBy: string | null;
  removedAt: string | null;
  restoredBy: string | null;
  restoredAt: string | null;
}

export interface AdminOrderParty {
  id: string;
  name: string;
  businessName?: string | null;
}

export interface AdminOrder {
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
  cancelledBy: string | null;
  createdAt: string;
  updatedAt: string;
  buyer: AdminOrderParty | null;
  seller: AdminOrderParty | null;
  paymentMethod?: AdminPaymentMethod | null;
}

export type AdminPaymentMethod = "sslcommerz" | "stripe";
export type AdminPaymentRecordStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled"
  | "refunded";

export interface AdminPayment {
  id: string;
  orderId: string;
  buyerId: string;
  transactionId: string;
  amount: number;
  currency: string;
  method: AdminPaymentMethod;
  status: AdminPaymentRecordStatus;
  gatewaySessionId: string | null;
  gatewayTransactionId: string | null;
  requiresManualReview?: boolean;
  manualReviewReason?: string | null;
  refundReason: string | null;
  verifiedAt: string | null;
  refundedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminCategory extends Category {
  createdAt: string;
  updatedAt: string;
}

export type AdminReview = ReviewItem;

/* ------------------------------ Query params ------------------------------ */

export interface AdminUsersParams {
  page?: number;
  limit?: number;
  search?: string;
  role?: UserRole;
  sellerStatus?: SellerStatus;
  isBanned?: boolean;
}

export interface AdminApplicationsParams {
  page?: number;
  limit?: number;
  status?: SellerStatus;
}

export interface AdminListingsParams {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  status?: ListingStatus;
  isFeatured?: boolean;
  sort?: ListingSortOption;
}

export type AdminOrderSortOption =
  | "newest"
  | "oldest"
  | "amount_asc"
  | "amount_desc";

export interface AdminOrdersParams {
  page?: number;
  limit?: number;
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  search?: string;
  sort?: AdminOrderSortOption;
}

export interface AdminPaymentsParams {
  page?: number;
  limit?: number;
  status?: AdminPaymentRecordStatus;
  method?: AdminPaymentMethod;
  search?: string;
  requiresManualReview?: boolean;
}

export interface AdminCategoriesParams {
  search?: string;
  isActive?: boolean;
}

export interface AdminReviewsParams {
  page?: number;
  limit?: number;
}

export interface AdminCategoryPayload {
  name: string;
  slug?: string;
  description?: string;
  image?: string | null;
  isActive?: boolean;
}

/* ------------------------------ List results ------------------------------ */

export interface AdminUsersResult {
  users: AdminUser[];
  meta: PaginationMeta;
}

export interface AdminApplicationsResult {
  applications: AdminSellerApplication[];
  meta: PaginationMeta;
}

export interface AdminListingsResult {
  listings: AdminListing[];
  meta: PaginationMeta;
}

export interface AdminOrdersResult {
  orders: AdminOrder[];
  meta: PaginationMeta;
}

export interface AdminPaymentsResult {
  payments: AdminPayment[];
  meta: PaginationMeta;
}

export interface AdminReviewsResult {
  reviews: AdminReview[];
  summary: {
    averageRating: number;
    totalReviews: number;
  };
  meta: PaginationMeta;
}

/* ------------------------------- Analytics -------------------------------- */

export interface AdminStatusCount {
  status: string;
  count: number;
}

export interface AdminOverviewAnalytics {
  users: {
    total: number;
    buyers: number;
    sellers: number;
    approvedSellers: number;
    pendingSellers: number;
    admins: number;
    banned: number;
  };
  listings: {
    total: number;
    totalViews: number;
    byStatus: Record<string, number>;
  };
  orders: {
    total: number;
    byStatus: Record<string, number>;
    byPaymentStatus: Record<string, number>;
  };
  revenue: {
    totalPaid: number;
    paidTransactions: number;
    totalRefunded: number;
    refundedTransactions: number;
  };
  sellerApplications: {
    total: number;
    byStatus: Record<string, number>;
  };
  reviews: {
    total: number;
    averageRating: number;
  };
}

export interface AdminMonthlyRevenuePoint {
  year: number;
  month: number;
  label: string;
  revenue: number;
  transactions: number;
}

export interface AdminMonthlyOrderPoint {
  year: number;
  month: number;
  label: string;
  orders: number;
  paidOrders: number;
  amount: number;
}

export interface AdminListingsAnalytics {
  total: number;
  totalViews: number;
  featuredCount: number;
  byStatus: AdminStatusCount[];
  byCondition: AdminStatusCount[];
}

export interface AdminPopularCategoryStat {
  categoryId: string;
  name: string;
  slug: string;
  listingCount: number;
  availableListings: number;
  totalViews: number;
}

export interface AdminTopSellerStat {
  sellerId: string;
  name: string;
  businessName: string | null;
  totalOrders: number;
  totalRevenue: number;
}

export interface AdminSellersAnalytics {
  applicationsByStatus: AdminStatusCount[];
  topSellers: AdminTopSellerStat[];
}

/* --------------------------------- Options -------------------------------- */

export const ADMIN_ROLE_OPTIONS: Array<{ value: UserRole; label: string }> = [
  { value: "user", label: "Buyer" },
  { value: "seller", label: "Seller" },
  { value: "admin", label: "Admin" },
];

export const ADMIN_SELLER_STATUS_OPTIONS: Array<{
  value: SellerStatus;
  label: string;
}> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
];

export const ADMIN_LISTING_STATUS_OPTIONS: Array<{
  value: ListingStatus;
  label: string;
}> = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "active", label: "Active" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

export const ADMIN_LISTING_SORT_OPTIONS: Array<{
  value: ListingSortOption;
  label: string;
}> = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "most_viewed", label: "Most viewed" },
];

export const ADMIN_ORDER_STATUS_OPTIONS: Array<{
  value: OrderStatus;
  label: string;
}> = [
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export const ADMIN_ORDER_PAYMENT_STATUS_OPTIONS: Array<{
  value: PaymentStatus;
  label: string;
}> = [
  { value: "unpaid", label: "Unpaid" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

export const ADMIN_PAYMENT_RECORD_STATUS_OPTIONS: Array<{
  value: AdminPaymentRecordStatus;
  label: string;
}> = [
  { value: "pending", label: "Pending" },
  { value: "paid", label: "Paid" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export const ADMIN_PAYMENT_METHOD_OPTIONS: Array<{
  value: AdminPaymentMethod;
  label: string;
}> = [
  { value: "sslcommerz", label: "SSLCommerz" },
  { value: "stripe", label: "Stripe" },
];

/* --------------------------------- Helpers -------------------------------- */

export function formatRoleLabel(role: UserRole): string {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Seller";
  return "Buyer";
}

export function getRoleTone(role: UserRole): AdminTone {
  if (role === "admin") return "info";
  if (role === "seller") return "success";
  return "neutral";
}

export function formatSellerStatusLabel(status: SellerStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getSellerStatusTone(status: SellerStatus): AdminTone {
  if (status === "approved") return "success";
  if (status === "pending") return "warning";
  return "danger";
}

export function formatAdminListingStatus(status: ListingStatus): string {
  if (status === "approved") return "Approved";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getAdminListingStatusTone(status: ListingStatus): AdminTone {
  if (status === "approved" || status === "active") return "success";
  if (status === "pending") return "warning";
  if (status === "rejected" || status === "removed") return "danger";
  return "neutral";
}

export function formatAdminOrderStatus(status: OrderStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getAdminOrderStatusTone(status: OrderStatus): AdminTone {
  if (status === "delivered" || status === "confirmed") return "success";
  if (status === "shipped") return "info";
  if (status === "pending") return "warning";
  return "danger";
}

export function formatAdminPaymentStatus(status: PaymentStatus): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getAdminOrderPaymentTone(status: PaymentStatus): AdminTone {
  if (status === "paid") return "success";
  if (status === "unpaid") return "warning";
  if (status === "failed" || status === "refunded") return "danger";
  return "neutral";
}

export function formatPaymentRecordStatus(
  status: AdminPaymentRecordStatus
): string {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function getPaymentRecordTone(
  status: AdminPaymentRecordStatus
): AdminTone {
  if (status === "paid") return "success";
  if (status === "pending") return "warning";
  if (status === "failed") return "danger";
  if (status === "refunded") return "info";
  return "neutral";
}

export function formatPaymentMethod(method: AdminPaymentMethod): string {
  return method === "sslcommerz" ? "SSLCommerz" : "Stripe";
}

export function formatConditionLabelAdmin(condition: string): string {
  if (condition === "like-new") return "Like New";
  return condition.charAt(0).toUpperCase() + condition.slice(1);
}

export function formatAdminDate(
  value: string | Date | null | undefined
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatAdminDateTime(
  value: string | Date | null | undefined
): string {
  if (!value) return "—";
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function formatMoney(
  amount: number,
  currency: string | null | undefined = "BDT"
): string {
  const normalized = (currency || "BDT").toUpperCase();
  if (normalized === "BDT") {
    return formatBDT(amount);
  }
  return `${normalized} ${new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function shortId(id: string): string {
  if (!id) return "—";
  return id.slice(-8).toUpperCase();
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}
