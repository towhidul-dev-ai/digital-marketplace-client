
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  ArrowUpRight,
  Box,
  CheckCircle2,
  CircleDollarSign,
  RefreshCw,
  ShoppingBag,
  Store,
  Users,
  UserRound,
} from "lucide-react";

import {
  getAdminOverview,
} from "@/lib/admin-api";

import type {
  AdminOverviewResponse,
} from "@/types/admin";

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconClass: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={20} />
        </div>
      </div>

      <h3 className="mt-5 text-2xl font-bold tracking-tight text-slate-900">
        {value}
      </h3>

      <p className="mt-2 text-xs text-slate-500">{description}</p>
    </div>
  );
}

function MonthlySalesChart({
  data,
}: {
  data: AdminOverviewResponse["monthlySales"];
}) {
  const maxSales = Math.max(1, ...data.map((item) => item.sales));
  const maxRevenue = Math.max(1, ...data.map((item) => item.revenue));

  return (
    <div className="mt-6">
      <div className="mb-5 flex flex-wrap gap-5 text-xs text-slate-500">
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-indigo-500" />
          Paid orders
        </span>
        <span className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-violet-400" />
          Revenue
        </span>
      </div>

      <div className="flex h-64 items-end gap-2 overflow-x-auto border-b border-slate-100 pb-2">
        {data.map((item) => (
          <div
            key={item.month}
            className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2"
          >
            <div className="flex h-48 w-full items-end justify-center gap-1">
              <div
                title={`${item.sales} paid orders`}
                className="w-3 rounded-t-md bg-indigo-500 transition-all"
                style={{
                  height: `${Math.max(
                    item.sales > 0 ? 4 : 0,
                    (item.sales / maxSales) * 100
                  )}%`,
                }}
              />

              <div
                title={formatCurrency(item.revenue)}
                className="w-3 rounded-t-md bg-violet-400 transition-all"
                style={{
                  height: `${Math.max(
                    item.revenue > 0 ? 4 : 0,
                    (item.revenue / maxRevenue) * 100
                  )}%`,
                }}
              />
            </div>

            <span className="text-[10px] text-slate-500">
              {item.month.split(" ")[0]}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 text-xs text-slate-400">
        Both series use independent scales. Hover over a bar to see its value.
      </p>
    </div>
  );
}

function RegistrationChart({
  data,
}: {
  data: AdminOverviewResponse["monthlyRegistrations"];
}) {
  const maxValue = Math.max(
    1,
    ...data.map((item) => item.registrations)
  );

  return (
    <div className="mt-6 space-y-4">
      {data.map((item) => (
        <div key={item.month}>
          <div className="mb-1.5 flex justify-between text-xs">
            <span className="text-slate-500">{item.month}</span>
            <span className="font-semibold text-slate-700">
              {formatNumber(item.registrations)}
            </span>
          </div>

          <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-indigo-500 transition-all"
              style={{
                width: `${(item.registrations / maxValue) * 100}%`,
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoryChart({
  data,
}: {
  data: AdminOverviewResponse["categoryDistribution"];
}) {
  const total = data.reduce(
    (sum, item) => sum + item.products,
    0
  );

  return (
    <div className="mt-6 space-y-5">
      {data.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">
          No product categories found.
        </p>
      ) : (
        data.map((item) => {
          const percentage =
            total > 0 ? (item.products / total) * 100 : 0;

          return (
            <div key={item.category}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="truncate text-sm text-slate-600">
                  {item.category}
                </span>
                <span className="shrink-0 text-sm font-semibold text-slate-800">
                  {item.products} ({percentage.toFixed(1)}%)
                </span>
              </div>

              <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-violet-500"
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const result = await getAdminOverview();

      if (!result.success) {
        throw new Error("Unable to retrieve dashboard information.");
      }

      setData(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <RefreshCw className="mx-auto animate-spin text-indigo-600" size={28} />
          <p className="mt-3 text-sm text-slate-500">
            Loading admin dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-6">
        <div className="flex items-center gap-2 font-semibold text-red-700">
          <AlertCircle size={20} />
          Dashboard loading failed
        </div>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={() => void loadDashboard()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!data) return null;

  const overview = data.overview;

  const stats = [
    {
      title: "Total Users",
      value: formatNumber(overview.totalUsers),
      description: "All registered accounts",
      icon: Users,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      title: "Total Sellers",
      value: formatNumber(overview.totalSellers),
      description: "Registered seller accounts",
      icon: Store,
      iconClass: "bg-violet-50 text-violet-600",
    },
    {
      title: "Total Buyers",
      value: formatNumber(overview.totalBuyers),
      description: "Registered buyer accounts",
      icon: UserRound,
      iconClass: "bg-cyan-50 text-cyan-600",
    },
    {
      title: "Total Products",
      value: formatNumber(overview.totalProducts),
      description: "Non-archived products",
      icon: Box,
      iconClass: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Pending Approvals",
      value: formatNumber(overview.pendingApprovals),
      description: "Products waiting for review",
      icon: CheckCircle2,
      iconClass: "bg-amber-50 text-amber-600",
    },
    {
      title: "Total Orders",
      value: formatNumber(overview.totalOrders),
      description: "All recorded orders",
      icon: ShoppingBag,
      iconClass: "bg-pink-50 text-pink-600",
    },
    {
      title: "Verified Gross Revenue",
      value: formatCurrency(overview.verifiedGrossRevenue),
      description: `${formatNumber(overview.paidOrders)} paid orders`,
      icon: CircleDollarSign,
      iconClass: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="min-h-screen space-y-7 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Administration
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Monitor marketplace activity and business performance.
          </p>
        </div>

        <button
          onClick={() => void loadDashboard(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          {error} Showing the last successfully loaded data.
        </div>
      )}

      {/* Statistics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </section>

      {/* Revenue summary */}
      <section className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Verified Gross Revenue
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {formatCurrency(overview.verifiedGrossRevenue)}
              </h2>
              <p className="mt-2 text-xs text-slate-500">
                Calculated from successfully paid orders.
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <ArrowUpRight size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Activity size={22} />
            </div>
            <div>
              <p className="text-sm text-slate-500">Verified Orders</p>
              <h2 className="mt-1 text-2xl font-bold text-slate-900">
                {formatNumber(overview.paidOrders)}
              </h2>
            </div>
          </div>
          <p className="mt-5 text-xs text-slate-500">
            Orders with confirmed paid status.
          </p>
        </div>
      </section>

      {/* Monthly sales */}
      <section className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="font-bold text-slate-900">
              Monthly Sales & Revenue
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Verified paid orders over the last 12 months.
            </p>
          </div>

          <MonthlySalesChart data={data.monthlySales} />
        </div>

        {/* Registrations */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="font-bold text-slate-900">
              User Registrations
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              New user accounts created each month.
            </p>
          </div>

          <RegistrationChart data={data.monthlyRegistrations} />
        </div>
      </section>

      {/* Product categories */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
            <Box size={20} />
          </div>
          <div>
            <h2 className="font-bold text-slate-900">
              Product Category Distribution
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Distribution of active, non-archived products.
            </p>
          </div>
        </div>

        <CategoryChart data={data.categoryDistribution} />
      </section>
    </div>
  );
}
