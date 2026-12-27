"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Package } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  fetchAdminOrderAnalytics,
  fetchAdminRevenueAnalytics,
} from "@/lib/admin-api";
import { adminKeys } from "@/lib/admin-queries";
import {
  formatMoney,
  formatNumber,
  type AdminMonthlyOrderPoint,
  type AdminMonthlyRevenuePoint,
} from "@/types/admin";
import { AdminErrorState } from "../AdminStates";

type TrendRange = 6 | 12;

const RANGE_OPTIONS: Array<{ value: TrendRange; label: string }> = [
  { value: 6, label: "6 months" },
  { value: 12, label: "12 months" },
];

const AXIS_TICK = { fontSize: 11, fill: "#58615a" };
const GRID_STROKE = "#dce3dc";

function formatCompactTaka(value: number): string {
  const compact = new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
  return `৳${compact}`;
}

function formatCompactCount(value: number): string {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function RevenueTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: AdminMonthlyRevenuePoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{point.label}</p>
      <p className="mt-1 font-mono font-semibold text-primary">
        {formatMoney(point.revenue)}
      </p>
      <p className="mt-0.5 text-muted-foreground">
        {formatNumber(point.transactions)} paid{" "}
        {point.transactions === 1 ? "transaction" : "transactions"}
      </p>
    </div>
  );
}

function OrdersTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: AdminMonthlyOrderPoint }>;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{point.label}</p>
      <p className="mt-1 text-muted-foreground">
        Orders:{" "}
        <span className="font-mono font-semibold text-foreground">
          {formatNumber(point.orders)}
        </span>
      </p>
      <p className="mt-0.5 text-muted-foreground">
        Paid orders:{" "}
        <span className="font-mono font-semibold text-foreground">
          {formatNumber(point.paidOrders)}
        </span>
      </p>
      <p className="mt-0.5 text-muted-foreground">
        Order value:{" "}
        <span className="font-mono font-semibold text-foreground">
          {formatMoney(point.amount)}
        </span>
      </p>
    </div>
  );
}

export function AdminTrendCharts() {
  const [months, setMonths] = useState<TrendRange>(6);

  const revenueQuery = useQuery({
    queryKey: adminKeys.analytics.revenue(months),
    queryFn: () => fetchAdminRevenueAnalytics(months),
  });

  const ordersQuery = useQuery({
    queryKey: adminKeys.analytics.orders(months),
    queryFn: () => fetchAdminOrderAnalytics(months),
  });

  const revenuePoints = revenueQuery.data ?? [];
  const orderPoints = ordersQuery.data ?? [];

  const rangeRevenue = revenuePoints.reduce(
    (sum, point) => sum + point.revenue,
    0
  );
  const rangePaidTransactions = revenuePoints.reduce(
    (sum, point) => sum + point.transactions,
    0
  );
  const rangeOrders = orderPoints.reduce((sum, point) => sum + point.orders, 0);
  const rangePaidOrders = orderPoints.reduce(
    (sum, point) => sum + point.paidOrders,
    0
  );
  const rangeOrderValue = orderPoints.reduce(
    (sum, point) => sum + point.amount,
    0
  );

  return (
    <section className="space-y-4" aria-labelledby="admin-trends-heading">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="admin-trends-heading"
            className="font-display text-xl text-foreground"
          >
            Sales &amp; Transaction Analytics
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
            Monthly paid payment revenue and order volume from live AbarBazar
            records over the last {months} months. Only months with recorded
            activity are plotted.
          </p>
        </div>
        <div
          role="group"
          aria-label="Select trend range"
          className="inline-flex w-fit shrink-0 rounded-lg border border-border bg-surface-low p-1"
        >
          {RANGE_OPTIONS.map((option) => {
            const active = option.value === months;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => setMonths(option.value)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {/* Revenue trend */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-sans text-base font-semibold text-foreground">
                Revenue Trend
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Paid payment records by month (BDT)
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary-container">
              <BarChart3 className="h-4 w-4" />
            </span>
          </div>

          {revenueQuery.isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-surface-container" />
          ) : revenueQuery.isError ? (
            <AdminErrorState
              className="mt-4"
              title="Unable to load revenue trends"
              message={
                revenueQuery.error instanceof Error
                  ? revenueQuery.error.message
                  : "Something went wrong while fetching revenue analytics."
              }
              onRetry={() => void revenueQuery.refetch()}
              isRetrying={revenueQuery.isFetching}
            />
          ) : revenuePoints.length === 0 ? (
            <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-surface-low px-4 text-center text-xs leading-5 text-muted-foreground">
              No paid payment records were found in the last {months} months.
            </div>
          ) : (
            <>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenuePoints}
                    margin={{ top: 8, right: 8, left: -4, bottom: 0 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={GRID_STROKE}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                      minTickGap={12}
                    />
                    <YAxis
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      width={56}
                      tickFormatter={(value) =>
                        formatCompactTaka(Number(value))
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(52, 105, 75, 0.08)" }}
                      content={<RevenueTooltip />}
                    />
                    <Bar
                      dataKey="revenue"
                      name="Paid revenue"
                      fill="#34694B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={44}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
                <div>
                  <dt className="text-[11px] text-muted-foreground">
                    Paid revenue in range
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-primary">
                    {formatMoney(rangeRevenue)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted-foreground">
                    Paid transactions
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                    {formatNumber(rangePaidTransactions)}
                  </dd>
                </div>
              </dl>
            </>
          )}
        </div>

        {/* Order trend */}
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="font-sans text-base font-semibold text-foreground">
                Order Trends
              </h3>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Orders placed and paid orders by month
              </p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-tertiary-container text-tertiary">
              <Package className="h-4 w-4" />
            </span>
          </div>

          {orderPoints.length > 0 && !ordersQuery.isLoading ? (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#9BC4A8]" />
                Orders placed
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-primary" />
                Paid orders
              </span>
            </div>
          ) : null}

          {ordersQuery.isLoading ? (
            <div className="mt-4 h-64 animate-pulse rounded-xl bg-surface-container" />
          ) : ordersQuery.isError ? (
            <AdminErrorState
              className="mt-4"
              title="Unable to load order trends"
              message={
                ordersQuery.error instanceof Error
                  ? ordersQuery.error.message
                  : "Something went wrong while fetching order analytics."
              }
              onRetry={() => void ordersQuery.refetch()}
              isRetrying={ordersQuery.isFetching}
            />
          ) : orderPoints.length === 0 ? (
            <div className="mt-4 flex h-64 items-center justify-center rounded-xl border border-dashed border-border bg-surface-low px-4 text-center text-xs leading-5 text-muted-foreground">
              No orders were placed in the last {months} months.
            </div>
          ) : (
            <>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={orderPoints}
                    margin={{ top: 8, right: 8, left: -4, bottom: 0 }}
                    barGap={2}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={GRID_STROKE}
                      vertical={false}
                    />
                    <XAxis
                      dataKey="label"
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      interval="preserveStartEnd"
                      minTickGap={12}
                    />
                    <YAxis
                      tick={AXIS_TICK}
                      tickLine={false}
                      axisLine={false}
                      width={44}
                      allowDecimals={false}
                      tickFormatter={(value) =>
                        formatCompactCount(Number(value))
                      }
                    />
                    <Tooltip
                      cursor={{ fill: "rgba(52, 105, 75, 0.08)" }}
                      content={<OrdersTooltip />}
                    />
                    <Bar
                      dataKey="orders"
                      name="Orders placed"
                      fill="#9BC4A8"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={24}
                    />
                    <Bar
                      dataKey="paidOrders"
                      name="Paid orders"
                      fill="#34694B"
                      radius={[6, 6, 0, 0]}
                      maxBarSize={24}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-border/70 pt-4">
                <div>
                  <dt className="text-[11px] text-muted-foreground">
                    Orders in range
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                    {formatNumber(rangeOrders)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted-foreground">
                    Paid orders
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-foreground">
                    {formatNumber(rangePaidOrders)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted-foreground">
                    Order value
                  </dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-primary">
                    {formatMoney(rangeOrderValue)}
                  </dd>
                </div>
              </dl>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
