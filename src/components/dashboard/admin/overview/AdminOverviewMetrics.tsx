import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  Package,
  RotateCcw,
  Store,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import {
  formatMoney,
  formatNumber,
  type AdminOverviewAnalytics,
} from "@/types/admin";

interface KpiCard {
  label: string;
  value: string;
  meta: string;
  icon: LucideIcon;
  iconClass: string;
  title?: string;
}

export function AdminOverviewMetrics({
  overview,
}: {
  overview: AdminOverviewAnalytics;
}) {
  const { users, listings, orders, revenue } = overview;
  const liveListings =
    (listings.byStatus.active ?? 0) + (listings.byStatus.approved ?? 0);

  const kpis: KpiCard[] = [
    {
      label: "Total Users",
      value: formatNumber(users.total),
      meta: `${formatNumber(users.buyers)} buyers · ${formatNumber(
        users.admins
      )} admins${users.banned > 0 ? ` · ${formatNumber(users.banned)} banned` : ""}`,
      icon: Users,
      iconClass: "bg-primary-container text-on-primary-container",
    },
    {
      label: "Total Sellers",
      value: formatNumber(users.sellers),
      meta: `${formatNumber(users.approvedSellers)} approved · ${formatNumber(
        users.pendingSellers
      )} pending review`,
      icon: Store,
      iconClass: "bg-tertiary-container text-tertiary",
    },
    {
      label: "Active Listings",
      value: formatNumber(liveListings),
      meta: `${formatNumber(
        listings.byStatus.pending ?? 0
      )} pending review · ${formatNumber(
        listings.byStatus.sold ?? 0
      )} sold`,
      icon: Tag,
      iconClass: "bg-primary-container text-on-primary-container",
      title: "Approved and active marketplace listings",
    },
    {
      label: "Total Orders",
      value: formatNumber(orders.total),
      meta: `${formatNumber(
        orders.byStatus.delivered ?? 0
      )} delivered · ${formatNumber(orders.byStatus.pending ?? 0)} pending`,
      icon: Package,
      iconClass: "bg-surface-container text-secondary",
    },
  ];

  const averagePaidValue =
    revenue.paidTransactions > 0
      ? revenue.totalPaid / revenue.paidTransactions
      : 0;
  const refundRate =
    revenue.paidTransactions > 0
      ? (revenue.refundedTransactions / revenue.paidTransactions) * 100
      : 0;

  return (
    <div className="space-y-4">
      <section
        aria-label="Marketplace totals"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              title={kpi.title}
              className="flex items-start justify-between gap-3 rounded-2xl border border-border bg-card p-5"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">
                  {kpi.label}
                </p>
                <p className="mt-1.5 font-mono text-2xl font-semibold text-foreground sm:text-3xl">
                  {kpi.value}
                </p>
                <p className="mt-2 text-[11px] leading-4 text-muted-foreground">
                  {kpi.meta}
                </p>
              </div>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.iconClass}`}
              >
                <Icon className="h-5 w-5" />
              </span>
            </div>
          );
        })}
      </section>

      <section
        aria-label="Payment totals"
        className="grid grid-cols-1 gap-4 lg:grid-cols-2"
      >
        <div className="rounded-2xl border border-primary/20 bg-primary-container/45 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-on-primary-container">
                Total Paid Revenue (BDT)
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-primary sm:text-3xl">
                {formatMoney(revenue.totalPaid)}
              </p>
              <p className="mt-2 text-xs text-on-primary-container">
                {formatNumber(revenue.paidTransactions)} paid payment{" "}
                {revenue.paidTransactions === 1 ? "record" : "records"}
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card/70 text-primary">
              <Banknote className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-primary/15 pt-3">
            <span className="rounded-full bg-card/70 px-3 py-1 text-[11px] font-semibold text-on-primary-container">
              {revenue.paidTransactions > 0
                ? `Avg. paid value ${formatMoney(averagePaidValue)}`
                : "No paid payments yet"}
            </span>
            <Link
              href="/dashboard/admin/payments"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View payments
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-tertiary/20 bg-tertiary-container/35 p-5 sm:p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wide text-tertiary">
                Refunded Payments (BDT)
              </p>
              <p className="mt-1.5 font-mono text-2xl font-semibold text-tertiary sm:text-3xl">
                {formatMoney(revenue.totalRefunded)}
              </p>
              <p className="mt-2 text-xs text-tertiary">
                {formatNumber(revenue.refundedTransactions)} payment{" "}
                {revenue.refundedTransactions === 1 ? "record" : "records"}{" "}
                marked refunded
              </p>
            </div>
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-card/70 text-tertiary">
              <RotateCcw className="h-5 w-5" />
            </span>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-tertiary/15 pt-3">
            <span className="rounded-full bg-card/70 px-3 py-1 text-[11px] font-semibold text-tertiary">
              {revenue.paidTransactions > 0
                ? `${refundRate.toFixed(1)}% of paid payment records`
                : "No paid payments yet"}
            </span>
            <Link
              href="/dashboard/admin/payments?status=refunded"
              className="inline-flex items-center gap-1 text-xs font-semibold text-tertiary hover:underline"
            >
              Review refunds
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </section>

      <p className="px-1 text-[11px] leading-5 text-muted-foreground">
        Revenue reflects paid payment records; refunded totals reflect payments
        marked refunded in AbarBazar. Administrative refunds update records only
        and do not initiate gateway transfers.
      </p>
    </div>
  );
}
