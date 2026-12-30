
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  BadgeDollarSign,
  ShoppingBag,
  TrendingUp,
  Wallet,
  RefreshCw,
  Search,
  Download,
  AlertCircle,
  CalendarDays,
  Package,
} from "lucide-react";

import { toast } from "sonner";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerSale,
  SellerSalesSummary,
} from "@/types/seller-sales";

// ==========================================
// CONSTANTS
// ==========================================

const emptySummary: SellerSalesSummary = {
  totalSales: 0,
  totalCommission: 0,
  totalEarnings: 0,
  totalItemsSold: 0,
  totalOrders: 0,
};

// ==========================================
// HELPERS
// ==========================================

const currency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (date: string | null): string => {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsedDate);
};

const shortenId = (id: string): string => {
  return id.length > 12
    ? `${id.slice(0, 6)}...${id.slice(-6)}`
    : id;
};

// ==========================================
// PAGE
// ==========================================

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSale[]>([]);

  const [summary, setSummary] =
    useState<SellerSalesSummary>(emptySummary);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  // ==========================================
  // LOAD SALES
  // ==========================================

  const loadSales = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError(null);

      const response = await sellerApi.getSales();

      if (!response.success) {
        throw new Error("Unable to retrieve seller sales.");
      }

      setSales(
        Array.isArray(response.sales)
          ? response.sales
          : []
      );

      setSummary({
        totalSales: Number(
          response.summary?.totalSales ?? 0
        ),
        totalCommission: Number(
          response.summary?.totalCommission ?? 0
        ),
        totalEarnings: Number(
          response.summary?.totalEarnings ?? 0
        ),
        totalItemsSold: Number(
          response.summary?.totalItemsSold ?? 0
        ),
        totalOrders: Number(
          response.summary?.totalOrders ?? 0
        ),
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load sales.";

      setError(message);

      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadSales();
  }, [loadSales]);

  // ==========================================
  // SEARCH
  // ==========================================

  const filteredSales = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return sales;

    return sales.filter((sale) => {
      return (
        sale.productName.toLowerCase().includes(query) ||
        sale.orderId.toLowerCase().includes(query) ||
        sale.productId.toLowerCase().includes(query)
      );
    });
  }, [sales, search]);

  // ==========================================
  // CSV EXPORT
  // ==========================================

  const exportCSV = useCallback(() => {
    if (filteredSales.length === 0) {
      toast.error("There are no sales to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Product",
      "Product ID",
      "Purchase Date",
      "Quantity",
      "Unit Price",
      "Gross Sale",
      "Commission",
      "Commission Rate",
      "Net Earnings",
    ];

    const rows = filteredSales.map((sale) => [
      sale.orderId,
      sale.productName,
      sale.productId,
      formatDate(sale.purchaseDate),
      sale.quantity,
      sale.unitPrice,
      sale.grossSale,
      sale.commission,
      `${sale.commissionRate}%`,
      sale.netEarnings,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF", csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `pixelmart-seller-sales-${new Date()
      .toISOString()
      .slice(0, 10)}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    toast.success("Sales exported successfully.");
  }, [filteredSales]);

  // ==========================================
  // SUMMARY CARDS
  // ==========================================

  const cards = [
    {
      label: "Gross Sales",
      value: currency(summary.totalSales),
      icon: BadgeDollarSign,
      description: "Total successfully paid sales",
      iconStyle: "bg-blue-50 text-blue-700",
    },
    {
      label: "Commission",
      value: currency(summary.totalCommission),
      icon: TrendingUp,
      description: "Platform commission",
      iconStyle: "bg-orange-50 text-orange-700",
    },
    {
      label: "Net Earnings",
      value: currency(summary.totalEarnings),
      icon: Wallet,
      description: "Your earnings after commission",
      iconStyle: "bg-green-50 text-green-700",
    },
    {
      label: "Items Sold",
      value: summary.totalItemsSold.toLocaleString(),
      icon: ShoppingBag,
      description: `${summary.totalOrders} paid orders`,
      iconStyle: "bg-purple-50 text-purple-700",
    },
  ];

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">

      {/* HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Sales
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your paid product sales, platform commission,
            and earnings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadSales(true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshing ? "animate-spin" : ""
              }`}
            />

            Refresh
          </button>

          <button
            type="button"
            onClick={exportCSV}
            disabled={!filteredSales.length || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* ERROR MESSAGE */}

      {error && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

            <div>
              <p className="font-medium text-red-800">
                Unable to load sales
              </p>

              <p className="mt-1 text-sm text-red-700">
                {error}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSales()}
            disabled={loading}
            className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            Try again
          </button>
        </div>
      )}

      {/* SUMMARY CARDS */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-sm font-medium text-gray-500">
                  {card.label}
                </p>

                <div
                  className={`rounded-lg p-2 ${card.iconStyle}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-900">
                {loading ? "..." : card.value}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* SALES HISTORY */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">

        {/* TABLE HEADER */}

        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Sales History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your successfully paid product order items.
            </p>
          </div>

          {/* SEARCH */}

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search product or order..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* TABLE */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">

            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">
                  Order ID
                </th>

                <th className="px-5 py-4">
                  Product
                </th>

                <th className="px-5 py-4">
                  Purchase Date
                </th>

                <th className="px-5 py-4 text-center">
                  Quantity
                </th>

                <th className="px-5 py-4 text-right">
                  Gross Sale
                </th>

                <th className="px-5 py-4 text-right">
                  Commission
                </th>

                <th className="px-5 py-4 text-right">
                  Net Earnings
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {/* LOADING */}

              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-gray-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading sales...
                    </div>
                  </td>
                </tr>
              ) : error ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-gray-500"
                  >
                    Sales could not be loaded. Please try again.
                  </td>
                </tr>
              ) : filteredSales.length === 0 ? (
                /* EMPTY STATE */

                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex flex-col items-center text-center">

                      <div className="rounded-full bg-gray-100 p-4">
                        {search ? (
                          <Search className="h-7 w-7 text-gray-400" />
                        ) : (
                          <Package className="h-7 w-7 text-gray-400" />
                        )}
                      </div>

                      <h3 className="mt-4 font-semibold text-gray-900">
                        {search
                          ? "No matching sales"
                          : "No sales yet"}
                      </h3>

                      <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {search
                          ? "Try another product name, product ID, or order ID."
                          : "Your successfully paid product orders will appear here once buyers purchase your products."}
                      </p>

                      {search && (
                        <button
                          type="button"
                          onClick={() => setSearch("")}
                          className="mt-4 text-sm font-medium text-green-800 hover:text-green-900"
                        >
                          Clear search
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                /* SALES ROWS */

                filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-700">
                      <span title={sale.orderId}>
                        #{sale.orderId.slice(-8)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {sale.productName}
                      </p>

                      <p
                        className="mt-1 text-xs text-gray-400"
                        title={sale.productId}
                      >
                        {shortenId(sale.productId)}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-gray-400" />
                        {formatDate(sale.purchaseDate)}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-center text-gray-700">
                      {sale.quantity}
                    </td>

                    <td className="px-5 py-4 text-right font-medium text-gray-700">
                      {currency(sale.grossSale)}
                    </td>

                    <td className="px-5 py-4 text-right text-red-600">
                      -{currency(sale.commission)}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold text-green-700">
                      {currency(sale.netEarnings)}
                    </td>
                  </tr>
                ))
              )}

            </tbody>
          </table>
        </div>

        {/* TABLE FOOTER */}

        {!loading && !error && filteredSales.length > 0 && (
          <div className="flex flex-col justify-between gap-2 border-t border-gray-100 px-5 py-4 text-sm text-gray-500 sm:flex-row sm:items-center">
            <p>
              Showing {filteredSales.length} sale{" "}
              {filteredSales.length === 1 ? "item" : "items"}
            </p>

            <p>
              {sales.length} total sale{" "}
              {sales.length === 1 ? "item" : "items"}
            </p>
          </div>
        )}
      </div>

      {/* COMMISSION INFORMATION */}

      <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-white p-2">
            <Wallet className="h-5 w-5 text-green-800" />
          </div>

          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              Earnings calculation
            </h3>

            <p className="mt-1 text-sm text-gray-600">
              PixelMart deducts a 10% platform commission from
              each successfully paid sale. Your net earnings
              represent the remaining 90%.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
