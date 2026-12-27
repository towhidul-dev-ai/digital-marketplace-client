
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

import type {
  BuyerPurchase,
  BuyerPurchasesResponse,
  BuyerPurchaseDetailsResponse,
} from "@/types/route";

const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const PAGE_LIMIT = 10;

function formatCurrency(
  amount?: number | null,
  currency = "BDT"
): string {
  return new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount ?? 0);
}

function formatDate(value?: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-BD", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getPaymentStatusClass(status?: string): string {
  switch (status?.toLowerCase()) {
    case "paid":
    case "succeeded":
    case "completed":
      return "bg-emerald-50 text-emerald-700";

    case "pending":
    case "processing":
      return "bg-amber-50 text-amber-700";

    case "failed":
    case "cancelled":
    case "refunded":
      return "bg-red-50 text-red-700";

    default:
      return "bg-slate-100 text-slate-600";
  }
}

function getOrderStatusClass(status?: string): string {
  switch (status?.toLowerCase()) {
    case "completed":
    case "delivered":
      return "bg-emerald-50 text-emerald-700";

    case "pending":
    case "processing":
      return "bg-amber-50 text-amber-700";

    case "cancelled":
    case "rejected":
      return "bg-red-50 text-red-700";

    default:
      return "bg-blue-50 text-blue-700";
  }
}

function getProductNames(purchase: BuyerPurchase): string {
  if (!purchase.products?.length) {
    return "Product information unavailable";
  }

  return purchase.products
    .map(
      (product) =>
        product.productName || product.name || "Unnamed product"
    )
    .join(", ");
}

function StatusBadge({
  status,
  type,
}: {
  status?: string;
  type: "payment" | "order";
}) {
  const normalized = status || "Unknown";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
        type === "payment"
          ? getPaymentStatusClass(status)
          : getOrderStatusClass(status)
      }`}
    >
      {normalized}
    </span>
  );
}

export default function BuyerPurchasesPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [purchases, setPurchases] = useState<BuyerPurchase[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPurchases, setTotalPurchases] = useState(0);

  const [selectedPurchase, setSelectedPurchase] =
    useState<BuyerPurchase | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const user = session?.user;

  const fetchPurchases = useCallback(
    async (currentPage: number, refresh = false) => {
      if (!user?.id) return;

      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/buyer/purchases?page=${currentPage}&limit=${PAGE_LIMIT}`,
          {
            method: "GET",
            credentials: "include",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
          }
        );

        const result =
          (await response.json()) as BuyerPurchasesResponse;

        if (response.status === 401) {
          throw new Error(
            "The buyer API returned 401 Unauthorized. Your frontend session is separate from the Express API authentication."
          );
        }

        if (response.status === 403) {
          throw new Error(
            result.message || "You do not have permission to view purchases."
          );
        }

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "Unable to retrieve your purchases."
          );
        }

        setPurchases(result.data.purchases || []);
        setTotalPurchases(result.data.pagination.total);
        setTotalPages(
          Math.max(1, result.data.pagination.totalPages)
        );
        setPage(result.data.pagination.page);
      } catch (err) {
        console.error("Buyer purchases error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading purchases."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?.id]
  );

  const fetchPurchaseDetails = async (orderId: string) => {
    setSelectedPurchase(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/buyer/purchases/${encodeURIComponent(orderId)}`,
        {
          method: "GET",
          credentials: "include",
          headers: {
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result =
        (await response.json()) as BuyerPurchaseDetailsResponse;

      if (response.status === 401) {
        throw new Error(
          "The buyer API returned 401 Unauthorized. Authentication must be resolved by the backend."
        );
      }

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to retrieve purchase details."
        );
      }

      setSelectedPurchase(result.data);
    } catch (err) {
      console.error("Purchase details error:", err);

      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load purchase details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  useEffect(() => {
    if (isPending) return;

    if (!user) {
      router.replace("/sign-in");
      return;
    }

    void fetchPurchases(page);
  }, [isPending, user, router, page, fetchPurchases]);

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="animate-spin text-[#315BDB]" size={32} />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ShoppingBag size={16} />
              Buyer Dashboard
              <span>/</span>
              <span className="font-medium text-[#315BDB]">
                My Purchases
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight text-[#17233D] sm:text-3xl">
              My Purchases
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View your orders, payments, and transaction details.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void fetchPurchases(page, true)}
            disabled={loading || refreshing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Total orders
                </p>
                <p className="mt-2 text-3xl font-bold text-[#17233D]">
                  {totalPurchases}
                </p>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-[#315BDB]">
                <ShoppingBag size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  Current page
                </p>
                <p className="mt-2 text-3xl font-bold text-[#17233D]">
                  {page} / {totalPages}
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <Package size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />

            <div>
              <p className="font-semibold text-red-800">
                Unable to load purchases
              </p>
              <p className="mt-1 text-sm text-red-700">{error}</p>

              <button
                type="button"
                onClick={() => void fetchPurchases(page, true)}
                className="mt-3 text-sm font-semibold text-red-800 underline"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {/* Purchases table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-5 sm:px-6">
            <div>
              <h2 className="font-bold text-[#17233D]">
                Order history
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your purchases and payment information.
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#315BDB]">
              {totalPurchases} orders
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2
                className="animate-spin text-[#315BDB]"
                size={32}
              />
            </div>
          ) : purchases.length === 0 && !error ? (
            <div className="px-5 py-16 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ShoppingBag size={30} />
              </div>

              <h3 className="mt-4 font-bold text-[#17233D]">
                No purchases found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your orders will appear here after you make a purchase.
              </p>

              <button
                type="button"
                onClick={() => router.push("/products")}
                className="mt-5 rounded-xl bg-[#315BDB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Explore products
              </button>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left text-sm">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">
                        Order ID
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Purchase Date
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Purchased Products
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Total Amount
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Payment Status
                      </th>
                      <th className="px-5 py-4 font-semibold">
                        Order Status
                      </th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {purchases.map((purchase) => {
                      const orderId =
                        purchase.orderId || purchase._id;

                      return (
                        <tr
                          key={purchase._id}
                          className="transition hover:bg-slate-50"
                        >
                          <td className="px-5 py-4 font-semibold text-[#315BDB]">
                            <span className="block max-w-[140px] truncate">
                              {orderId}
                            </span>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                            <span className="inline-flex items-center gap-2">
                              <CalendarDays size={15} />
                              {formatDate(
                                purchase.purchaseDate ||
                                  purchase.createdAt
                              )}
                            </span>
                          </td>

                          <td className="max-w-[240px] px-5 py-4">
                            <p className="truncate text-slate-700">
                              {getProductNames(purchase)}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {purchase.products?.length || 0} product(s)
                            </p>
                          </td>

                          <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#17233D]">
                            {formatCurrency(
                              purchase.totalAmount,
                              purchase.currency || "BDT"
                            )}
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge
                              status={purchase.paymentStatus}
                              type="payment"
                            />
                          </td>

                          <td className="px-5 py-4">
                            <StatusBadge
                              status={purchase.orderStatus}
                              type="order"
                            />
                          </td>

                          <td className="px-5 py-4 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                void fetchPurchaseDetails(orderId)
                              }
                              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-[#315BDB] hover:text-[#315BDB]"
                            >
                              <Eye size={15} />
                              Details
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:px-6">
                <p className="text-sm text-slate-500">
                  Showing {purchases.length} of {totalPurchases} orders
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    disabled={page <= 1 || loading}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>

                  <span className="px-2 text-sm font-semibold text-[#17233D]">
                    {page} / {totalPages}
                  </span>

                  <button
                    type="button"
                    onClick={() =>
                      setPage((current) =>
                        Math.min(totalPages, current + 1)
                      )
                    }
                    disabled={page >= totalPages || loading}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Purchase details modal */}
      {(detailsLoading || detailsError || selectedPurchase) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          onClick={() => {
            if (!detailsLoading) {
              setSelectedPurchase(null);
              setDetailsError("");
            }
          }}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="font-bold text-[#17233D]">
                  Purchase details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Order and transaction information
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedPurchase(null);
                  setDetailsError("");
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close purchase details"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-64 items-center justify-center">
                <Loader2
                  className="animate-spin text-[#315BDB]"
                  size={32}
                />
              </div>
            ) : detailsError ? (
              <div className="p-6">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {detailsError}
                </div>
              </div>
            ) : selectedPurchase ? (
              <div className="space-y-6 p-5 sm:p-6">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Order ID
                  </p>
                  <p className="mt-2 break-all font-bold text-[#315BDB]">
                    {selectedPurchase.orderId || selectedPurchase._id}
                  </p>

                  <p className="mt-3 text-xs text-slate-500">
                    Purchased on{" "}
                    {formatDate(
                      selectedPurchase.purchaseDate ||
                        selectedPurchase.createdAt
                    )}
                  </p>
                </div>

                <div>
                  <h3 className="mb-3 font-bold text-[#17233D]">
                    Purchased products
                  </h3>

                  <div className="space-y-3">
                    {selectedPurchase.products?.length ? (
                      selectedPurchase.products.map((product, index) => (
                        <div
                          key={`${product.productId || index}`}
                          className="flex items-center justify-between gap-4 rounded-xl border border-slate-100 p-3"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="rounded-lg bg-blue-50 p-2 text-[#315BDB]">
                              <Package size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-[#17233D]">
                                {product.productName ||
                                  product.name ||
                                  "Product"}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                Quantity: {product.quantity ?? 1}
                              </p>
                            </div>
                          </div>

                          <p className="shrink-0 text-sm font-semibold text-[#17233D]">
                            {formatCurrency(
                              product.price ??
                                product.unitPrice
                            )}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        Product information is unavailable.
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 font-bold text-[#17233D]">
                    Payment information
                  </h3>

                  <div className="space-y-3 rounded-xl border border-slate-200 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">
                        Payment status
                      </span>
                      <StatusBadge
                        status={selectedPurchase.paymentStatus}
                        type="payment"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">
                        Order status
                      </span>
                      <StatusBadge
                        status={selectedPurchase.orderStatus}
                        type="order"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">
                        Payment method
                      </span>
                      <span className="text-right text-sm font-medium text-[#17233D]">
                        {selectedPurchase.paymentMethod || "—"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">
                        Transaction ID
                      </span>
                      <span className="max-w-[60%] break-all text-right text-xs font-medium text-[#17233D]">
                        {selectedPurchase.transactionId ||
                          selectedPurchase.stripePaymentIntentId ||
                          "Not available"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <span className="text-sm text-slate-500">
                        Checkout session
                      </span>
                      <span className="max-w-[60%] break-all text-right text-xs text-slate-600">
                        {selectedPurchase.stripeCheckoutSessionId ||
                          "Not available"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
                      <span className="font-semibold text-[#17233D]">
                        Total amount
                      </span>
                      <span className="text-lg font-bold text-[#315BDB]">
                        {formatCurrency(
                          selectedPurchase.totalAmount,
                          selectedPurchase.currency || "BDT"
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
