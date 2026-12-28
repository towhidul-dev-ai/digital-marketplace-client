
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BadgeDollarSign,
  ShoppingBag,
  TrendingUp,
  Wallet,
  RefreshCw,
  Search,
  Download,
} from "lucide-react";
import { toast } from "sonner";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerSale,
  SellerSalesSummary,
} from "@/types/seller-sales";

const emptySummary: SellerSalesSummary = {
  totalSales: 0,
  totalCommission: 0,
  totalEarnings: 0,
  totalItemsSold: 0,
  totalOrders: 0,
};

const currency = (amount: number): string => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number.isFinite(amount) ? amount : 0);
};

const formatDate = (date: string): string => {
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

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SellerSale[]>([]);
  const [summary, setSummary] =
    useState<SellerSalesSummary>(emptySummary);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // ==========================================
  // LOAD SELLER SALES
  // ==========================================

  const loadSales = useCallback(async () => {
    try {
      setLoading(true);

      const response = await sellerApi.getSales();

      setSales(response.sales ?? []);
      setSummary(response.summary ?? emptySummary);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load sales."
      );

      setSales([]);
      setSummary(emptySummary);
    } finally {
      setLoading(false);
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
  // EXPORT CSV
  // ==========================================

  const exportCSV = () => {
    if (filteredSales.length === 0) {
      toast.error("There are no sales to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Product",
      "Purchase Date",
      "Quantity",
      "Gross Sale",
      "Commission",
      "Net Earnings",
    ];

    const rows = filteredSales.map((sale) => [
      sale.orderId,
      sale.productName,
      formatDate(sale.purchaseDate),
      sale.quantity,
      sale.grossSale,
      sale.commission,
      sale.netEarnings,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map(
            (value) =>
              `"${String(value).replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "seller-sales.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);

    toast.success("Sales exported successfully.");
  };

  // ==========================================
  // SUMMARY CARDS
  // ==========================================

  const cards = [
    {
      label: "Gross Sales",
      value: currency(summary.totalSales),
      icon: BadgeDollarSign,
      description: "Total paid sales",
    },
    {
      label: "Commission",
      value: currency(summary.totalCommission),
      icon: TrendingUp,
      description: "Platform commission",
    },
    {
      label: "Net Earnings",
      value: currency(summary.totalEarnings),
      icon: Wallet,
      description: "Your earnings",
    },
    {
      label: "Items Sold",
      value: summary.totalItemsSold.toLocaleString(),
      icon: ShoppingBag,
      description: `${summary.totalOrders} paid orders`,
    },
  ];

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Sales
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Track your paid product sales and earnings.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadSales()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                loading ? "animate-spin" : ""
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

      {/* Summary Cards */}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.label}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500">
                  {card.label}
                </p>

                <div className="rounded-lg bg-green-50 p-2">
                  <Icon className="h-5 w-5 text-green-800" />
                </div>
              </div>

              <p className="mt-4 text-2xl font-bold text-gray-900">
                {card.value}
              </p>

              <p className="mt-1 text-xs text-gray-500">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Sales History */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        {/* Table Header */}

        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Sales History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your successfully paid product orders.
            </p>
          </div>

          {/* Search */}

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search product or order..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        {/* Table */}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Order ID</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Purchase Date</th>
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
              {/* Loading */}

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
              ) : filteredSales.length === 0 ? (
                /* Empty State */

                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex flex-col items-center text-center">
                      <div className="rounded-full bg-gray-100 p-4">
                        <ShoppingBag className="h-7 w-7 text-gray-400" />
                      </div>

                      <h3 className="mt-4 font-semibold text-gray-900">
                        {search
                          ? "No matching sales"
                          : "No sales yet"}
                      </h3>

                      <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {search
                          ? "Try searching with another product name or order ID."
                          : "Your successfully paid product orders will appear here once buyers start purchasing your products."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                /* Sales Rows */

                filteredSales.map((sale) => (
                  <tr
                    key={sale.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-700">
                      #{sale.orderId.slice(-8)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {sale.productName}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {sale.productId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(sale.purchaseDate)}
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

        {/* Footer */}

        {!loading && filteredSales.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
            Showing {filteredSales.length} sale items
          </div>
        )}
      </div>
    </div>
  );
}
