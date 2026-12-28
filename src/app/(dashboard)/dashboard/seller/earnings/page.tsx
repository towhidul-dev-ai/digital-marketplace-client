
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Wallet,
  TrendingUp,
  BadgeDollarSign,
  ShoppingBag,
  RefreshCw,
  Search,
  Download,
  Percent,
} from "lucide-react";
import { toast } from "sonner";

import { sellerApi } from "@/lib/seller-api";

import type {
  SellerEarning,
  SellerEarningsSummary,
} from "@/types/seller-earnings";

const emptySummary: SellerEarningsSummary = {
  totalGrossSales: 0,
  totalCommission: 0,
  totalNetEarnings: 0,
  totalItemsSold: 0,
  totalOrders: 0,
  commissionRate: 10,
};

const currency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number.isFinite(amount) ? amount : 0);

const formatDate = (date: string) => {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(parsed);
};

export default function SellerEarningsPage() {
  const [earnings, setEarnings] = useState<SellerEarning[]>([]);
  const [summary, setSummary] =
    useState<SellerEarningsSummary>(emptySummary);

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  // Load earnings
  const loadEarnings = useCallback(async () => {
    try {
      setLoading(true);

      const response = await sellerApi.getEarnings();

      setEarnings(response.earnings ?? []);
      setSummary(response.summary ?? emptySummary);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load earnings."
      );

      setEarnings([]);
      setSummary(emptySummary);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEarnings();
  }, [loadEarnings]);

  // Search
  const filteredEarnings = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return earnings;

    return earnings.filter(
      (item) =>
        item.productName.toLowerCase().includes(query) ||
        item.orderId.toLowerCase().includes(query)
    );
  }, [earnings, search]);

  // CSV export
  const exportCSV = () => {
    if (!filteredEarnings.length) {
      toast.error("No earnings available to export.");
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
      "Payment Status",
    ];

    const rows = filteredEarnings.map((item) => [
      item.orderId,
      item.productName,
      formatDate(item.purchaseDate),
      item.quantity,
      item.grossSale,
      item.commission,
      item.netEarnings,
      item.paymentStatus,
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
    link.download = "seller-earnings.csv";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    window.setTimeout(() => URL.revokeObjectURL(url), 1000);

    toast.success("Earnings exported successfully.");
  };

  const cards = [
    {
      label: "Gross Sales",
      value: currency(summary.totalGrossSales),
      description: "Total successfully paid sales",
      icon: BadgeDollarSign,
    },
    {
      label: "Platform Commission",
      value: currency(summary.totalCommission),
      description: `${summary.commissionRate}% commission`,
      icon: Percent,
    },
    {
      label: "Net Earnings",
      value: currency(summary.totalNetEarnings),
      description: "Your estimated earnings",
      icon: Wallet,
    },
    {
      label: "Items Sold",
      value: summary.totalItemsSold.toLocaleString(),
      description: `${summary.totalOrders} paid orders`,
      icon: ShoppingBag,
    },
  ];

  return (
    <div className="space-y-8 p-4 sm:p-6 lg:p-8">
      {/* Header */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">
            Earnings
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor your sales, platform commission, and net earnings.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadEarnings()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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
            disabled={loading || !filteredEarnings.length}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-green-900 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Commission information */}

      <div className="flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
        <Percent className="mt-0.5 h-5 w-5 text-green-800" />

        <div>
          <h2 className="text-sm font-semibold text-green-900">
            Earnings calculation
          </h2>

          <p className="mt-1 text-sm text-green-800">
            The platform deducts 10% commission from each successful
            product sale. You receive the remaining 90% as estimated
            net earnings.
          </p>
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

      {/* Earnings History */}

      <div className="rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Earnings History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Earnings from successfully paid orders.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product or order..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-5 py-4">Order ID</th>
                <th className="px-5 py-4">Product</th>
                <th className="px-5 py-4">Purchase Date</th>
                <th className="px-5 py-4 text-center">Quantity</th>
                <th className="px-5 py-4 text-right">Gross Sale</th>
                <th className="px-5 py-4 text-right">Commission (10%)</th>
                <th className="px-5 py-4 text-right">Net Earnings (90%)</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-16 text-center text-gray-500"
                  >
                    <div className="flex items-center justify-center gap-2">
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      Loading earnings...
                    </div>
                  </td>
                </tr>
              ) : filteredEarnings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-16">
                    <div className="flex flex-col items-center text-center">
                      <div className="rounded-full bg-gray-100 p-4">
                        <Wallet className="h-7 w-7 text-gray-400" />
                      </div>

                      <h3 className="mt-4 font-semibold text-gray-900">
                        {search
                          ? "No matching earnings"
                          : "No earnings yet"}
                      </h3>

                      <p className="mt-1 max-w-sm text-sm text-gray-500">
                        {search
                          ? "Try another product name or order ID."
                          : "Your earnings will appear here after buyers complete successful payments."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredEarnings.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-5 py-4 font-medium text-gray-700">
                      #{item.orderId.slice(-8)}
                    </td>

                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-900">
                        {item.productName}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {item.productId}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {formatDate(item.purchaseDate)}
                    </td>

                    <td className="px-5 py-4 text-center text-gray-700">
                      {item.quantity}
                    </td>

                    <td className="px-5 py-4 text-right font-medium text-gray-700">
                      {currency(item.grossSale)}
                    </td>

                    <td className="px-5 py-4 text-right text-red-600">
                      -{currency(item.commission)}
                    </td>

                    <td className="px-5 py-4 text-right font-semibold text-green-700">
                      {currency(item.netEarnings)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && filteredEarnings.length > 0 && (
          <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
            Showing {filteredEarnings.length} earnings records
          </div>
        )}
      </div>

      {/* Calculation example */}

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-800" />

          <h2 className="font-semibold text-gray-900">
            Example calculation
          </h2>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-sm text-gray-500">Gross Sale</p>
            <p className="mt-1 text-xl font-bold text-gray-900">
              $100.00
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Platform Commission (10%)
            </p>
            <p className="mt-1 text-xl font-bold text-red-600">
              -$10.00
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">
              Your Net Earnings (90%)
            </p>
            <p className="mt-1 text-xl font-bold text-green-700">
              $90.00
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
