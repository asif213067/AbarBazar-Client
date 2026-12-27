"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Activity,
  CreditCard,
  Loader2,
  Package,
  Store,
  Tag,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import {
  fetchAdminListings,
  fetchAdminOrders,
  fetchAdminPayments,
  fetchAdminSellerApplications,
  fetchAdminUsers,
} from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import { formatBDT } from "@/lib/format";
import {
  formatAdminDate,
  formatAdminDateTime,
  formatAdminListingStatus,
  formatAdminOrderStatus,
  formatPaymentMethod,
  formatPaymentRecordStatus,
  formatRoleLabel,
  formatSellerStatusLabel,
  getAdminListingStatusTone,
  getAdminOrderStatusTone,
  getPaymentRecordTone,
  getRoleTone,
  getSellerStatusTone,
  shortId,
  type AdminApplicationsParams,
  type AdminListingsParams,
  type AdminOrdersParams,
  type AdminPaymentsParams,
  type AdminTone,
  type AdminUsersParams,
} from "@/types/admin";
import { AdminAvatar } from "../AdminAvatar";
import { AdminBadge } from "../AdminBadge";
import { AdminErrorState } from "../AdminStates";

const RECENT_USERS_PARAMS: AdminUsersParams = { page: 1, limit: 4 };
const RECENT_LISTINGS_PARAMS: AdminListingsParams = {
  page: 1,
  limit: 4,
  sort: "newest",
};
const RECENT_ORDERS_PARAMS: AdminOrdersParams = { page: 1, limit: 4 };
const RECENT_APPLICATIONS_PARAMS: AdminApplicationsParams = {
  page: 1,
  limit: 4,
};
const RECENT_PAYMENTS_PARAMS: AdminPaymentsParams = { page: 1, limit: 4 };
const MAX_EVENTS = 6;

type ActivityKind = "user" | "listing" | "order" | "application" | "payment";

interface ActivityEvent {
  id: string;
  kind: ActivityKind;
  title: string;
  description: string;
  timestamp: string;
  avatar?: { name: string; email: string; image?: string | null };
  badge?: { label: string; tone: AdminTone };
}

const KIND_META: Record<
  ActivityKind,
  { icon: LucideIcon; iconClass: string }
> = {
  user: {
    icon: UserPlus,
    iconClass: "bg-secondary-container text-on-secondary-container",
  },
  listing: {
    icon: Tag,
    iconClass: "bg-primary-container text-on-primary-container",
  },
  order: {
    icon: Package,
    iconClass: "bg-tertiary-container text-tertiary",
  },
  application: {
    icon: Store,
    iconClass: "bg-tertiary-container text-tertiary",
  },
  payment: {
    icon: CreditCard,
    iconClass: "bg-surface-container text-secondary",
  },
};

function toTimestamp(value: string): number {
  const time = new Date(value).getTime();
  return Number.isNaN(time) ? 0 : time;
}

function formatRelativeTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return formatAdminDate(date);
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? "day" : "days"} ago`;
  return formatAdminDate(date);
}

export function AdminRecentActivity() {
  const usersQuery = useQuery({
    queryKey: adminKeys.users.list(RECENT_USERS_PARAMS),
    queryFn: () => fetchAdminUsers(RECENT_USERS_PARAMS),
  });

  const listingsQuery = useQuery({
    queryKey: adminKeys.listings.list(RECENT_LISTINGS_PARAMS),
    queryFn: () => fetchAdminListings(RECENT_LISTINGS_PARAMS),
  });

  const ordersQuery = useQuery({
    queryKey: adminKeys.orders.list(RECENT_ORDERS_PARAMS),
    queryFn: () => fetchAdminOrders(RECENT_ORDERS_PARAMS),
  });

  const applicationsQuery = useQuery({
    queryKey: adminKeys.applications.list(RECENT_APPLICATIONS_PARAMS),
    queryFn: () => fetchAdminSellerApplications(RECENT_APPLICATIONS_PARAMS),
  });

  const paymentsQuery = useQuery({
    queryKey: adminKeys.payments.list(RECENT_PAYMENTS_PARAMS),
    queryFn: () => fetchAdminPayments(RECENT_PAYMENTS_PARAMS),
  });

  const users = usersQuery.data?.users ?? [];
  const listings = listingsQuery.data?.listings ?? [];
  const orders = ordersQuery.data?.orders ?? [];
  const applications = applicationsQuery.data?.applications ?? [];
  const payments = paymentsQuery.data?.payments ?? [];

  const events: ActivityEvent[] = [
    ...users.map<ActivityEvent>((user) => ({
      id: `user-${user.id}`,
      kind: "user",
      title: `${user.name || user.email} joined as a ${formatRoleLabel(
        user.role
      ).toLowerCase()}`,
      description: user.isBanned
        ? `${user.email} · Account is currently banned`
        : user.email,
      timestamp: user.createdAt,
      avatar: {
        name: user.name || user.email,
        email: user.email,
        image: user.profileImage || user.image,
      },
      badge: user.isBanned
        ? { label: "Banned", tone: "danger" }
        : { label: formatRoleLabel(user.role), tone: getRoleTone(user.role) },
    })),
    ...listings.map<ActivityEvent>((listing) => ({
      id: `listing-${listing.id}`,
      kind: "listing",
      title: `New listing: "${listing.title}"`,
      description: `${
        listing.seller?.businessName ||
        listing.seller?.name ||
        "Unknown seller"
      } · ${formatBDT(listing.price)} · ${
        listing.category?.name || "Uncategorized"
      }`,
      timestamp: listing.createdAt,
      badge: {
        label: formatAdminListingStatus(listing.status),
        tone: getAdminListingStatusTone(listing.status),
      },
    })),
    ...orders.map<ActivityEvent>((order) => ({
      id: `order-${order.id}`,
      kind: "order",
      title: `Order #${shortId(order.id)} placed`,
      description: `${
        order.buyer?.name || order.shippingAddress.fullName
      } bought "${order.listingSnapshot.title}" · ${formatBDT(order.amount)}`,
      timestamp: order.createdAt,
      badge: {
        label: formatAdminOrderStatus(order.status),
        tone: getAdminOrderStatusTone(order.status),
      },
    })),
    ...applications.map<ActivityEvent>((application) => ({
      id: `application-${application.id}`,
      kind: "application",
      title: `Seller application: "${application.businessName}"`,
      description: `${
        application.applicant?.name || "Applicant account unavailable"
      }${
        application.applicant?.email
          ? ` · ${application.applicant.email}`
          : ""
      }`,
      timestamp: application.createdAt,
      badge: {
        label: formatSellerStatusLabel(application.status),
        tone: getSellerStatusTone(application.status),
      },
    })),
    ...payments.map<ActivityEvent>((payment) => ({
      id: `payment-${payment.id}`,
      kind: "payment",
      title: `Payment ${formatPaymentRecordStatus(
        payment.status
      ).toLowerCase()}: ${formatBDT(payment.amount)}`,
      description: `${formatPaymentMethod(payment.method)} · ${
        payment.transactionId
      } · Order #${shortId(payment.orderId)}`,
      timestamp: payment.createdAt,
      badge: {
        label: formatPaymentRecordStatus(payment.status),
        tone: getPaymentRecordTone(payment.status),
      },
    })),
  ]
    .sort((a, b) => toTimestamp(b.timestamp) - toTimestamp(a.timestamp))
    .slice(0, MAX_EVENTS);

  const queries = [
    usersQuery,
    listingsQuery,
    ordersQuery,
    applicationsQuery,
    paymentsQuery,
  ];
  const isLoading = queries.some((query) => query.isLoading);
  const isFetching = queries.some((query) => query.isFetching);
  const hasError = queries.some((query) => query.isError);
  const allErrored = queries.every((query) => query.isError);

  const retryFailed = () => {
    for (const query of queries) {
      if (query.isError) {
        void query.refetch();
      }
    }
  };

  return (
    <section aria-labelledby="admin-recent-activity-heading">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2
            id="admin-recent-activity-heading"
            className="font-display text-xl text-foreground"
          >
            Recent Platform Activity
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Latest users, listings, orders, applications, and payment records
            across AbarBazar.
          </p>
        </div>
        {isFetching && !isLoading ? (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Refreshing...
          </span>
        ) : null}
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border border-border bg-card p-4 sm:p-5"
        >
          <span className="sr-only">Loading recent platform activity</span>
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {Array.from({ length: MAX_EVENTS }).map((_, index) => (
              <div
                key={index}
                className="h-20 animate-pulse rounded-xl bg-surface-container"
              />
            ))}
          </div>
        </div>
      ) : allErrored ? (
        <AdminErrorState
          title="Unable to load recent activity"
          message={
            usersQuery.error instanceof Error
              ? usersQuery.error.message
              : "Something went wrong while fetching recent platform activity."
          }
          onRetry={retryFailed}
          isRetrying={isFetching}
        />
      ) : events.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-border bg-card px-5 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-container text-muted-foreground">
            <Activity className="h-5 w-5" />
          </span>
          <h3 className="mt-3 font-sans text-sm font-semibold text-foreground">
            No platform activity yet
          </h3>
          <p className="mt-1 max-w-md text-xs leading-5 text-muted-foreground">
            New users, listings, orders, seller applications, and payment
            records will appear here as they happen.
          </p>
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {events.map((event) => {
              const meta = KIND_META[event.kind];
              const Icon = meta.icon;
              return (
                <li
                  key={event.id}
                  className="flex items-start gap-3 rounded-xl border border-border bg-card p-3.5"
                >
                  {event.avatar ? (
                    <AdminAvatar
                      name={event.avatar.name}
                      email={event.avatar.email}
                      image={event.avatar.image}
                    />
                  ) : (
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${meta.iconClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <p className="min-w-0 break-words text-xs font-semibold leading-5 text-foreground">
                        {event.title}
                      </p>
                      <span
                        title={formatAdminDateTime(event.timestamp)}
                        className="shrink-0 text-[11px] text-muted-foreground"
                      >
                        {formatRelativeTime(event.timestamp)}
                      </span>
                    </div>
                    <p className="mt-0.5 break-words text-[11px] leading-4 text-muted-foreground">
                      {event.description}
                    </p>
                    {event.badge ? (
                      <div className="mt-1.5">
                        <AdminBadge tone={event.badge.tone}>
                          {event.badge.label}
                        </AdminBadge>
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
          {hasError ? (
            <p className="mt-3 text-[11px] text-muted-foreground">
              Some activity sources could not be loaded.{" "}
              <button
                type="button"
                onClick={retryFailed}
                className="font-semibold text-primary hover:underline"
              >
                Retry
              </button>
            </p>
          ) : null}
        </>
      )}
    </section>
  );
}
