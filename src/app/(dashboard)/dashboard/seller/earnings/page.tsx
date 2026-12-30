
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
  CalendarDays,
  Receipt,
  AlertCircle,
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

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (date: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const escapeCsv = (value: string | number) =>
  `"${String(value ?? "").replace(/"/g, '""')}"`;

export default function SellerEarningsPage() {
  const [earnings, setEarnings] = useState<SellerEarning[]>([]);
  const [summary, setSummary] =
    useState<SellerEarningsSummary>(emptySummary);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const fetchEarnings = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await sellerApi.getEarnings();

      setEarnings(
        Array.isArray(response.earnings) ? response.earnings : []
      );

      setSummary({
        ...emptySummary,
        ...(response.summary ?? {}),
      });
    } catch (err) {
      console.error("Seller earnings error:", err);

      const message =
        err instanceof Error
          ? err.message
          : "Failed to load earnings.";

      setError(message);
      setEarnings([]);
      setSummary(emptySummary);

      toast.error(message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void fetchEarnings();
  }, [fetchEarnings]);

  const filteredEarnings = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return earnings;

    return earnings.filter((item) => {
      const productName = String(item.productName ?? "").toLowerCase();
      const orderId = String(item.orderId ?? "").toLowerCase();

      return (
        productName.includes(query) ||
        orderId.includes(query)
      );
    });
  }, [earnings, search]);

  const exportCsv = () => {
    if (filteredEarnings.length === 0) {
      toast.error("No earnings available to export.");
      return;
    }

    const headers = [
      "Order ID",
      "Product",
      "Purchase Date",
      "Quantity",
      "Unit Price",
      "Gross Sale",
      "Commission Rate",
      "Commission",
      "Net Earnings",
      "Payment Status",
    ];

    const rows = filteredEarnings.map((item) => [
      item.orderId,
      item.productName,
      formatDate(item.purchaseDate),
      item.quantity,
      item.unitPrice,
      item.grossSale,
      `${item.commissionRate}%`,
      item.commission,
      item.netEarnings,
      item.paymentStatus,
    ]);

    const csvContent = [
      headers.map(escapeCsv).join(","),
      ...rows.map((row) => row.map(escapeCsv).join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "pixelmart-seller-earnings.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);

    toast.success("Earnings exported successfully.");
  };

  const statCards = [
    {
      title: "Gross Sales",
      value: formatCurrency(summary.totalGrossSales),
      description: "Total sales before commission",
      icon: TrendingUp,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Platform Commission",
      value: formatCurrency(summary.totalCommission),
      description: `${summary.commissionRate}% platform commission`,
      icon: Percent,
      color: "bg-orange-50 text-orange-600",
    },
    {
      title: "Net Earnings",
      value: formatCurrency(summary.totalNetEarnings),
      description: "Your earnings after commission",
      icon: Wallet,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Items Sold",
      value: summary.totalItemsSold.toLocaleString("en-BD"),
      description: `${summary.totalOrders} paid orders`,
      icon: ShoppingBag,
      color: "bg-purple-50 text-purple-600",
    },
  ];

  return (
    <div className="min-h-screen space-y-7 bg-[#F8FAF8] p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
              <BadgeDollarSign size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-[#26352C] sm:text-3xl">
                Earnings
              </h1>
              <p className="mt-1 text-sm text-gray-500">
                Track your sales, commissions, and net earnings.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void fetchEarnings(true)}
            disabled={refreshing || loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={exportCsv}
            disabled={loading || filteredEarnings.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#394740] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#2D3932] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
          <AlertCircle size={20} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Unable to load earnings</p>
            <p className="mt-1 text-sm">{error}</p>
            <button
              type="button"
              onClick={() => void fetchEarnings()}
              className="mt-2 text-sm font-semibold underline"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {card.title}
                  </p>

                  <p className="mt-3 text-2xl font-bold tracking-tight text-[#26352C]">
                    {loading ? "..." : card.value}
                  </p>
                </div>

                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.color}`}
                >
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-3 text-xs text-gray-400">
                {card.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Commission Information */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#DCE5DE] bg-[#EEF3EF] p-5 sm:flex-row sm:items-center">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-[#607E6A]">
          <Receipt size={22} />
        </div>

        <div className="flex-1">
          <h2 className="font-semibold text-[#394740]">
            Transparent commission policy
          </h2>

          <p className="mt-1 text-sm leading-6 text-[#607066]">
            PixelMart deducts {summary.commissionRate}% platform
            commission from each paid sale. The remaining amount
            represents your net earnings.
          </p>
        </div>

        <div className="rounded-xl bg-white px-4 py-3 text-center">
          <p className="text-xs text-gray-500">Your commission rate</p>
          <p className="mt-1 text-xl font-bold text-[#394740]">
            {summary.commissionRate}%
          </p>
        </div>
      </div>

      {/* Earnings History */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-[#26352C]">
              Earnings History
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Your earnings from successfully paid orders.
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search product or order..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/20"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-[#F8FAF8] text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">Product</th>
                <th className="px-5 py-4 font-semibold">Order ID</th>
                <th className="px-5 py-4 font-semibold">Date</th>
                <th className="px-5 py-4 text-center font-semibold">
                  Qty
                </th>
                <th className="px-5 py-4 text-right font-semibold">
                  Gross Sale
                </th>
                <th className="px-5 py-4 text-right font-semibold">
                  Commission
                </th>
                <th className="px-5 py-4 text-right font-semibold">
                  Net Earnings
                </th>
                <th className="px-5 py-4 text-center font-semibold">
                  Status
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <RefreshCw
                      size={24}
                      className="mx-auto animate-spin text-[#607E6A]"
                    />
                    <p className="mt-3 text-sm text-gray-500">
                      Loading earnings...
                    </p>
                  </td>
                </tr>
              ) : filteredEarnings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                      {search ? (
                        <Search size={24} />
                      ) : (
                        <Wallet size={24} />
                      )}
                    </div>

                    <p className="mt-4 font-semibold text-gray-700">
                      {search
                        ? "No matching earnings found"
                        : "No earnings yet"}
                    </p>

                    <p className="mt-1 text-sm text-gray-400">
                      {search
                        ? "Try another product name or order ID."
                        : "Your paid product sales will appear here."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredEarnings.map((item) => (
                  <tr
                    key={item.id}
                    className="transition hover:bg-[#FAFCFA]"
                  >
                    <td className="px-5 py-4">
                      <div className="max-w-[220px]">
                        <p className="truncate font-semibold text-gray-800">
                          {item.productName || "Unknown Product"}
                        </p>
                        <p className="mt-1 text-xs text-gray-400">
                          {item.productId || "N/A"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-medium text-gray-600">
                      {item.orderId || "N/A"}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays
                          size={14}
                          className="text-gray-400"
                        />
                        {formatDate(item.purchaseDate)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-center font-medium text-gray-700">
                      {item.quantity}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-gray-700">
                      {formatCurrency(item.grossSale)}
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right">
                      <p className="font-medium text-orange-600">
                        -{formatCurrency(item.commission)}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {item.commissionRate}%
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right font-bold text-emerald-700">
                      {formatCurrency(item.netEarnings)}
                    </td>

                    <td className="px-5 py-4 text-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Paid
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        {!loading && filteredEarnings.length > 0 && (
          <div className="flex flex-col gap-2 border-t border-gray-100 px-5 py-4 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
            <p>
              Showing{" "}
              <span className="font-semibold text-gray-700">
                {filteredEarnings.length}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-gray-700">
                {earnings.length}
              </span>{" "}
              earnings records
            </p>

            <p className="font-medium text-[#394740]">
              Total net earnings:{" "}
              {formatCurrency(summary.totalNetEarnings)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
