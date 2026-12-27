
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowDownToLine,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Clock3,
  DollarSign,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  TrendingUp,
  XCircle,
} from "lucide-react";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerOverview,
  SellerMonthlyStatistic,
  BestSellingProduct,
} from "@/types/seller";

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr",
  "May", "Jun", "Jul", "Aug",
  "Sep", "Oct", "Nov", "Dec",
];

const EMPTY_OVERVIEW: SellerOverview = {
  totalProducts: 0,
  approvedProducts: 0,
  pendingProducts: 0,
  rejectedProducts: 0,
  totalSales: 0,
  totalRevenue: 0,
  estimatedEarnings: 0,
  averageRating: 0,
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(Number.isFinite(value) ? value : 0);
}

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(
    Number.isFinite(value) ? value : 0
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconColor,
  iconBackground,
}: {
  title: string;
  value: string;
  description: string;
  icon: React.ElementType;
  iconColor: string;
  iconBackground: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-3 text-2xl font-bold tracking-tight text-gray-900">
            {value}
          </h3>

          <p className="mt-2 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconBackground} ${iconColor}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function ProductStatusCard({
  title,
  value,
  icon: Icon,
  color,
  background,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  background: string;
}) {
  return (
    <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div>
        <p className="text-sm font-medium text-gray-500">
          {title}
        </p>

        <p className="mt-2 text-2xl font-bold text-gray-900">
          {formatNumber(value)}
        </p>
      </div>

      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${background} ${color}`}
      >
        <Icon size={21} />
      </div>
    </div>
  );
}

function MonthlyBarChart({
  statistics,
  dataKey,
  title,
  description,
  barColor,
  valueFormatter,
}: {
  statistics: SellerMonthlyStatistic[];
  dataKey: "sales" | "earnings";
  title: string;
  description: string;
  barColor: string;
  valueFormatter: (value: number) => string;
}) {
  const values = useMemo(() => {
    return Array.from({ length: 12 }, (_, index) => {
      const existing = statistics.find(
        (item) => item.month === index + 1
      );

      return {
        month: MONTH_NAMES[index],
        value: existing
          ? Number(existing[dataKey]) || 0
          : 0,
      };
    });
  }, [statistics, dataKey]);

  const maximum = Math.max(
    ...values.map((item) => item.value),
    0
  );

  const chartMaximum = maximum > 0 ? maximum * 1.2 : 1;

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-7">
        <h3 className="text-lg font-bold text-gray-900">
          {title}
        </h3>

        <p className="mt-1 text-sm text-gray-500">
          {description}
        </p>
      </div>

      <div className="mb-5 flex items-center justify-between">
        <span className="text-sm text-gray-500">
          Total
        </span>

        <span className="text-lg font-bold text-gray-900">
          {valueFormatter(
            values.reduce(
              (sum, item) => sum + item.value,
              0
            )
          )}
        </span>
      </div>

      <div className="flex h-56 items-end gap-2 border-b border-gray-200 px-1 sm:gap-3">
        {values.map((item) => {
          const height =
            item.value > 0
              ? Math.max(
                  (item.value / chartMaximum) * 100,
                  3
                )
              : 0;

          return (
            <div
              key={item.month}
              className="group flex h-full min-w-0 flex-1 flex-col justify-end"
            >
              <div className="relative flex h-full items-end justify-center">
                {item.value > 0 && (
                  <div
                    className="absolute z-10 mb-2 hidden whitespace-nowrap rounded-md bg-gray-900 px-2 py-1 text-xs text-white group-hover:block"
                    style={{ bottom: `${height}%` }}
                  >
                    {valueFormatter(item.value)}
                  </div>
                )}

                <div
                  className={`w-full max-w-8 rounded-t-md transition-all duration-300 ${barColor} group-hover:opacity-80`}
                  style={{
                    height: `${height}%`,
                    minHeight:
                      item.value > 0 ? "4px" : "0px",
                  }}
                  title={`${item.month}: ${valueFormatter(item.value)}`}
                />
              </div>

              <span className="mt-3 text-center text-[10px] font-medium text-gray-400 sm:text-xs">
                {item.month}
              </span>
            </div>
          );
        })}
      </div>

      {maximum === 0 && (
        <p className="mt-5 text-center text-sm text-gray-400">
          No recorded activity for this year yet.
        </p>
      )}
    </div>
  );
}

function BestSellingProductCard({
  product,
  index,
}: {
  product: BestSellingProduct;
  index: number;
}) {
  const [imageError, setImageError] = useState(false);

  return (
    <div className="flex items-center gap-4 border-b border-gray-100 py-4 last:border-0 last:pb-0">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-green-50 text-sm font-bold text-green-700">
        {index + 1}
      </div>

      <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100">
        {product.productImage && !imageError ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.productImage}
            alt={product.productName}
            className="h-full w-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <Package size={21} className="text-gray-400" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4 className="truncate text-sm font-semibold text-gray-900">
          {product.productName}
        </h4>

        <p className="mt-1 text-xs text-gray-500">
          {formatNumber(product.unitsSold)} units sold
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-sm font-bold text-gray-900">
          {formatCurrency(product.totalSales)}
        </p>

        <p className="mt-1 text-xs text-gray-400">
          Sales
        </p>
      </div>
    </div>
  );
}

export default function DashboardSeller() {
  const [overview, setOverview] =
    useState<SellerOverview>(EMPTY_OVERVIEW);

  const [monthlyStatistics, setMonthlyStatistics] =
    useState<SellerMonthlyStatistic[]>([]);

  const [bestSellingProducts, setBestSellingProducts] =
    useState<BestSellingProduct[]>([]);

  // FIX: Do not read the current date during prerender.
  const [year, setYear] = useState<number>(2026);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] =
    useState<Date | null>(null);

  // Calculate the current year after the component mounts.
  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const data = await sellerApi.getDashboardData();

      setOverview(data.overview);
      setMonthlyStatistics(data.monthlyStatistics);
      setBestSellingProducts(data.bestSellingProducts);

      if (Number.isInteger(data.year)) {
        setYear(data.year);
      }

      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load seller dashboard."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchDashboard();
  }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="flex min-h-[450px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-green-700" />

          <p className="mt-4 text-sm font-medium text-gray-500">
            Loading seller dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (error && !lastUpdated) {
    return (
      <div className="mx-auto flex min-h-[400px] max-w-2xl items-center justify-center px-4">
        <div className="w-full rounded-xl border border-red-200 bg-white p-7 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
            <AlertCircle size={24} />
          </div>

          <h2 className="mt-4 text-lg font-bold text-gray-900">
            Unable to load seller dashboard
          </h2>

          <p className="mt-2 text-sm text-gray-500">
            {error}
          </p>

          <button
            type="button"
            onClick={() => void fetchDashboard()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white hover:bg-green-800"
          >
            <RefreshCw size={16} />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-green-700">
            <BarChart3 size={17} />
            Seller Dashboard
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Monitor your products, sales, earnings, and performance.
          </p>

          {lastUpdated && (
            <p className="mt-2 text-xs text-gray-400">
              Last updated: {lastUpdated.toLocaleTimeString()}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void fetchDashboard()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh Dashboard
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Performance Overview */}

      <section>
        <div className="mb-4 flex items-center gap-2">
          <TrendingUp size={19} className="text-green-700" />
          <h2 className="text-lg font-bold text-gray-900">
            Performance Overview
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Products"
            value={formatNumber(overview.totalProducts)}
            description="All your listed products"
            icon={Package}
            iconColor="text-blue-700"
            iconBackground="bg-blue-50"
          />

          <StatCard
            title="Total Sales"
            value={formatNumber(overview.totalSales)}
            description="Successfully paid orders"
            icon={ShoppingBag}
            iconColor="text-purple-700"
            iconBackground="bg-purple-50"
          />

          <StatCard
            title="Total Revenue"
            value={formatCurrency(overview.totalRevenue)}
            description="Revenue from recorded sales"
            icon={DollarSign}
            iconColor="text-amber-700"
            iconBackground="bg-amber-50"
          />

          <StatCard
            title="Estimated Earnings"
            value={formatCurrency(overview.estimatedEarnings)}
            description="Your recorded seller earnings"
            icon={ArrowUpRight}
            iconColor="text-green-700"
            iconBackground="bg-green-50"
          />
        </div>
      </section>

      {/* Product Status */}

      <section>
        <h2 className="mb-4 text-lg font-bold text-gray-900">
          Product Status
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <ProductStatusCard
            title="Total Products"
            value={overview.totalProducts}
            icon={Package}
            color="text-blue-700"
            background="bg-blue-50"
          />

          <ProductStatusCard
            title="Approved Products"
            value={overview.approvedProducts}
            icon={CheckCircle2}
            color="text-green-700"
            background="bg-green-50"
          />

          <ProductStatusCard
            title="Pending Products"
            value={overview.pendingProducts}
            icon={Clock3}
            color="text-amber-700"
            background="bg-amber-50"
          />

          <ProductStatusCard
            title="Rejected Products"
            value={overview.rejectedProducts}
            icon={XCircle}
            color="text-red-700"
            background="bg-red-50"
          />
        </div>
      </section>

      {/* Rating */}

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Average Product Rating
            </p>

            <div className="mt-2 flex items-center gap-2">
              <h3 className="text-3xl font-bold text-gray-900">
                {Number(overview.averageRating || 0).toFixed(2)}
              </h3>

              <span className="text-sm text-gray-400">
                / 5
              </span>
            </div>

            <p className="mt-2 text-xs text-gray-500">
              Average rating across your products
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-50 text-yellow-600">
            <Star size={25} fill="currentColor" />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <p className="text-sm font-medium text-gray-500">
              Total Sales Revenue
            </p>

            <h3 className="mt-2 text-3xl font-bold text-gray-900">
              {formatCurrency(overview.totalRevenue)}
            </h3>

            <p className="mt-2 text-xs text-gray-500">
              Based on successful paid orders
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <DollarSign size={25} />
          </div>
        </div>
      </section>

      {/* Monthly Charts */}

      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-900">
            Monthly Performance
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Sales and earnings statistics for {year}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          <MonthlyBarChart
            statistics={monthlyStatistics}
            dataKey="sales"
            title="Monthly Sales"
            description="Number of successfully paid orders each month."
            barColor="bg-blue-600"
            valueFormatter={formatNumber}
          />

          <MonthlyBarChart
            statistics={monthlyStatistics}
            dataKey="earnings"
            title="Monthly Earnings"
            description="Your recorded seller earnings each month."
            barColor="bg-green-600"
            valueFormatter={formatCurrency}
          />
        </div>
      </section>

      {/* Best-Selling Products */}

      <section>
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                Best-Selling Products
              </h2>

              <p className="mt-1 text-sm text-gray-500">
                Your top products based on actual recorded sales.
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-green-700">
              <TrendingUp size={20} />
            </div>
          </div>

          {bestSellingProducts.length > 0 ? (
            <div>
              {bestSellingProducts.map((product, index) => (
                <BestSellingProductCard
                  key={product.productId || index}
                  product={product}
                  index={index}
                />
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                <ArrowDownToLine size={23} />
              </div>

              <h3 className="mt-4 font-semibold text-gray-800">
                No sales yet
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Your best-selling products will appear here after successful sales.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Empty Products */}

      {overview.totalProducts === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white px-5 py-10 text-center">
          <Package size={30} className="mx-auto text-gray-400" />

          <h3 className="mt-3 font-semibold text-gray-900">
            No products listed yet
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Your product statistics will appear here after you list products.
          </p>
        </div>
      )}
    </div>
  );
}
