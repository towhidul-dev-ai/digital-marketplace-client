
"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  Activity,
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";

import {
  adminPaymentsApi,
} from "@/lib/admin-payments-api";

import type {
  AdminPayment,
  AdminPaymentStatistics,
  AdminPaymentStatus,
} from "@/types/admin-payment";

// ========================================
// CONSTANTS
// ========================================

const PAGE_LIMIT = 10;

const EMPTY_STATISTICS: AdminPaymentStatistics = {
  totalPayments: 0,
  paidPayments: 0,
  pendingPayments: 0,
  failedPayments: 0,
  cancelledPayments: 0,
  refundedPayments: 0,
};

// ========================================
// HELPERS
// ========================================

function formatCurrency(
  amount: number,
  currency: string
) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

function formatDate(date: string | null) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function shortenId(
  value: string,
  start = 12
) {
  if (!value) return "Not available";

  if (value.length <= start + 8) {
    return value;
  }

  return `${value.slice(0, start)}...${value.slice(-6)}`;
}

function getStatusStyles(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-green-50 text-green-700 border-green-200";

    case "pending":
      return "bg-amber-50 text-amber-700 border-amber-200";

    case "failed":
      return "bg-red-50 text-red-700 border-red-200";

    case "refunded":
      return "bg-purple-50 text-purple-700 border-purple-200";

    case "cancelled":
      return "bg-gray-100 text-gray-600 border-gray-200";

    default:
      return "bg-gray-100 text-gray-600 border-gray-200";
  }
}

function getStatusIcon(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return CheckCircle2;

    case "pending":
      return Clock3;

    case "failed":
      return XCircle;

    case "refunded":
      return ArrowDownLeft;

    default:
      return AlertCircle;
  }
}

function StatusBadge({
  status,
}: {
  status: AdminPaymentStatus;
}) {
  const Icon = getStatusIcon(status);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold capitalize ${getStatusStyles(
        status
      )}`}
    >
      <Icon size={13} />
      {status}
    </span>
  );
}

// ========================================
// STAT CARD
// ========================================

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number;
  description: string;
  icon: typeof CreditCard;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold tracking-tight text-gray-900">
            {value.toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

// ========================================
// PAYMENT DETAILS MODAL
// ========================================

function PaymentDetailsModal({
  payment,
  onClose,
}: {
  payment: AdminPayment;
  onClose: () => void;
}) {
  const validation = payment.gatewayValidation;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
        {/* Modal header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-6 py-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment Details
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Transaction information and gateway validation.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close payment details"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          {/* Amount summary */}
          <div className="rounded-xl border border-gray-200 bg-gray-50 p-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm text-gray-500">
                  Transaction Amount
                </p>

                <h3 className="mt-2 text-3xl font-bold tracking-tight text-gray-900">
                  {formatCurrency(
                    payment.amount,
                    payment.currency
                  )}
                </h3>
              </div>

              <StatusBadge status={payment.status} />
            </div>
          </div>

          {/* Transaction information */}
          <section>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
              <CreditCard
                size={17}
                className="text-gray-500"
              />
              Transaction Information
            </h3>

            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              <DetailRow
                label="Transaction ID"
                value={payment.transactionId || "Not available"}
                mono
              />

              <DetailRow
                label="Order ID"
                value={payment.orderId}
                mono
              />

              <DetailRow
                label="Payment Gateway"
                value={payment.paymentGateway}
                capitalize
              />

              <DetailRow
                label="Currency"
                value={payment.currency}
              />

              <DetailRow
                label="Created At"
                value={formatDate(payment.createdAt)}
              />

              <DetailRow
                label="Validation Date"
                value={formatDate(payment.validationDate)}
              />
            </div>
          </section>

          {/* Buyer information */}
          <section>
            <h3 className="mb-4 text-sm font-bold text-gray-900">
              Buyer Information
            </h3>

            <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              <DetailRow
                label="Buyer Name"
                value={payment.buyer.name}
              />

              <DetailRow
                label="Email Address"
                value={payment.buyer.email || "Not available"}
              />

              <DetailRow
                label="Buyer ID"
                value={payment.buyer.id || "Not available"}
                mono
              />
            </div>
          </section>

          {/* Gateway validation */}
          <section>
            <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-gray-900">
              <ShieldCheck
                size={17}
                className="text-gray-500"
              />
              Gateway Validation
            </h3>

            <div className="rounded-xl border border-gray-200 p-5">
              <div className="flex items-start gap-3">
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                    validation.verified
                      ? "bg-green-50 text-green-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  {validation.verified ? (
                    <CheckCircle2 size={21} />
                  ) : (
                    <Clock3 size={21} />
                  )}
                </div>

                <div>
                  <p className="text-sm font-semibold text-gray-900">
                    {validation.verified
                      ? "Payment verified"
                      : "Payment not verified"}
                  </p>

                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {validation.verified
                      ? "This payment was marked paid after your backend verified the Stripe webhook."
                      : "This payment has not been recorded as successfully verified."}
                  </p>
                </div>
              </div>

              <div className="mt-5 space-y-3 border-t border-gray-100 pt-4">
                <DetailRow
                  label="Gateway Status"
                  value={validation.gatewayStatus || "Not available"}
                  capitalize
                />

                <DetailRow
                  label="Webhook Event"
                  value={validation.eventType || "Not stored"}
                />

                <DetailRow
                  label="Webhook Event ID"
                  value={validation.webhookEventId || "Not stored"}
                  mono
                />

                <DetailRow
                  label="Checkout Session ID"
                  value={
                    validation.checkoutSessionId ||
                    "Not available"
                  }
                  mono
                />

                <DetailRow
                  label="Payment Intent ID"
                  value={
                    validation.paymentIntentId ||
                    "Not available"
                  }
                  mono
                />

                <DetailRow
                  label="Verified At"
                  value={formatDate(validation.validatedAt)}
                />
              </div>
            </div>
          </section>

          {/* Security note */}
          <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
            <ShieldCheck
              size={19}
              className="mt-0.5 shrink-0 text-blue-700"
            />

            <p className="text-xs leading-5 text-blue-800">
              Sensitive card information, security codes,
              and payment credentials are intentionally
              excluded from this dashboard.
            </p>
          </div>
        </div>

        <div className="flex justify-end border-t border-gray-100 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ========================================
// DETAIL ROW
// ========================================

function DetailRow({
  label,
  value,
  mono = false,
  capitalize = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  capitalize?: boolean;
}) {
  return (
    <div className="flex flex-col justify-between gap-1 px-4 py-3 sm:flex-row sm:items-start sm:gap-6">
      <span className="shrink-0 text-xs font-medium text-gray-500">
        {label}
      </span>

      <span
        className={`break-all text-sm text-gray-900 sm:text-right ${
          mono ? "font-mono text-xs" : "font-medium"
        } ${capitalize ? "capitalize" : ""}`}
      >
        {value}
      </span>
    </div>
  );
}

// ========================================
// MAIN PAGE
// ========================================

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);

  const [statistics, setStatistics] =
    useState<AdminPaymentStatistics>(EMPTY_STATISTICS);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] = useState(1);
  const [totalPayments, setTotalPayments] = useState(0);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedPayment, setSelectedPayment] =
    useState<AdminPayment | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  // Debounce search
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  // ========================================
  // FETCH PAYMENTS
  // ========================================

  const fetchPayments = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await adminPaymentsApi.getPayments({
          page,
          limit: PAGE_LIMIT,
          search: debouncedSearch,
          status,
        });

        if (!response.success) {
          throw new Error("Unable to retrieve payment records.");
        }

        setPayments(response.payments || []);

        setStatistics({
          ...EMPTY_STATISTICS,
          ...response.statistics,
        });

        setTotalPayments(
          response.pagination?.totalPayments ?? 0
        );

        setTotalPages(
          Math.max(1, response.pagination?.totalPages ?? 1)
        );
      } catch (err: unknown) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load payment records.";

        setError(message);
        setPayments([]);
        setTotalPayments(0);
        setTotalPages(1);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, debouncedSearch, status]
  );

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments]);

  // ========================================
  // PAYMENT DETAILS
  // ========================================

  const handleViewPayment = async (payment: AdminPayment) => {
    setDetailLoading(true);
    setDetailError("");
    setSelectedPayment(payment);

    try {
      const response = await adminPaymentsApi.getPayment(
        payment.id
      );

      if (!response.success || !response.payment) {
        throw new Error("Unable to retrieve payment details.");
      }

      setSelectedPayment(response.payment);
    } catch (err: unknown) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Failed to load payment details."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  // ========================================
  // CLEAR FILTERS
  // ========================================

  const clearFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("all");
    setPage(1);
  };

  const hasFilters =
    search.trim() !== "" || status !== "all";

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="space-y-6 pb-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
              <CreditCard size={21} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gray-900">
                Payment Management
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Monitor transactions and Stripe payment verification.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchPayments(true)}
          disabled={loading || refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={
              refreshing ? "animate-spin" : ""
            }
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Payments"
          value={statistics.totalPayments}
          description="All recorded orders"
          icon={CreditCard}
          iconClass="bg-gray-100 text-gray-700"
        />

        <StatCard
          title="Paid"
          value={statistics.paidPayments}
          description="Successfully verified"
          icon={CheckCircle2}
          iconClass="bg-green-50 text-green-700"
        />

        <StatCard
          title="Pending"
          value={statistics.pendingPayments}
          description="Awaiting payment"
          icon={Clock3}
          iconClass="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Failed"
          value={statistics.failedPayments}
          description="Unsuccessful payments"
          icon={XCircle}
          iconClass="bg-red-50 text-red-700"
        />

        <StatCard
          title="Refunded"
          value={statistics.refundedPayments}
          description="Recorded refunds"
          icon={ArrowDownLeft}
          iconClass="bg-purple-50 text-purple-700"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search transaction ID..."
              className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/15"
            />
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2">
              <label
                htmlFor="payment-status"
                className="whitespace-nowrap text-sm font-medium text-gray-600"
              >
                Status
              </label>

              <select
                id="payment-status"
                value={status}
                onChange={(event) => {
                  setStatus(event.target.value);
                  setPage(1);
                }}
                className="min-w-36 rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/15"
              >
                <option value="all">All statuses</option>
                <option value="paid">Paid</option>
                <option value="pending">Pending</option>
                <option value="failed">Failed</option>
                <option value="cancelled">Cancelled</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg px-3 py-2.5 text-sm font-semibold text-gray-500 transition hover:bg-gray-100 hover:text-gray-900"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle
            size={20}
            className="mt-0.5 shrink-0 text-red-600"
          />

          <div className="flex-1">
            <h3 className="text-sm font-semibold text-red-800">
              Unable to load payments
            </h3>

            <p className="mt-1 text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() => void fetchPayments()}
              className="mt-2 text-sm font-semibold text-red-800 underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Transactions table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">
              Transactions
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {loading
                ? "Loading payment records..."
                : `${totalPayments.toLocaleString()} payment records found`}
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Activity size={15} />
            <span>Read-only payment records</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-3 font-semibold">
                  Transaction
                </th>

                <th className="px-5 py-3 font-semibold">
                  Order ID
                </th>

                <th className="px-5 py-3 font-semibold">
                  Buyer
                </th>

                <th className="px-5 py-3 font-semibold">
                  Gateway
                </th>

                <th className="px-5 py-3 font-semibold">
                  Amount
                </th>

                <th className="px-5 py-3 font-semibold">
                  Status
                </th>

                <th className="px-5 py-3 font-semibold">
                  Validation Date
                </th>

                <th className="px-5 py-3 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-20 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <Loader2
                        size={28}
                        className="animate-spin text-[#607E6A]"
                      />

                      <p className="mt-3 text-sm font-medium text-gray-600">
                        Loading transactions...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : payments.length > 0 ? (
                payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition hover:bg-gray-50/80"
                  >
                    <td className="px-5 py-4">
                      <div className="max-w-[190px]">
                        <p
                          className="truncate font-mono text-xs font-semibold text-gray-800"
                          title={payment.transactionId}
                        >
                          {payment.transactionId
                            ? shortenId(payment.transactionId)
                            : "Not available"}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {payment.transactionId
                            ? "Stripe transaction"
                            : "No transaction ID"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className="font-mono text-xs text-gray-700"
                        title={payment.orderId}
                      >
                        {shortenId(payment.orderId, 10)}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div>
                        <p className="font-medium text-gray-900">
                          {payment.buyer.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {payment.buyer.email || "No email available"}
                        </p>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold capitalize text-gray-700">
                        <CreditCard
                          size={14}
                          className="text-[#607E6A]"
                        />
                        {payment.paymentGateway}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(
                          payment.amount,
                          payment.currency
                        )}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={payment.status} />
                    </td>

                    <td className="px-5 py-4">
                      <span className="whitespace-nowrap text-xs text-gray-600">
                        {formatDate(payment.validationDate)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          void handleViewPayment(payment)
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-[#607E6A] hover:bg-[#F0F3F0] hover:text-[#394740]"
                      >
                        View Details
                        <ExternalLink size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-16 text-center"
                  >
                    <div className="mx-auto flex max-w-md flex-col items-center">
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
                        <CreditCard
                          size={25}
                          className="text-gray-400"
                        />
                      </div>

                      <h3 className="mt-4 text-base font-semibold text-gray-900">
                        {hasFilters
                          ? "No matching transactions"
                          : "No payment records found"}
                      </h3>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        {hasFilters
                          ? "Try changing your search term or payment status filter."
                          : "Payment records will appear here when orders are created through checkout."}
                      </p>

                      {hasFilters && (
                        <button
                          type="button"
                          onClick={clearFilters}
                          className="mt-4 rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && payments.length > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
            <p className="text-xs text-gray-500">
              Showing{" "}
              <span className="font-semibold text-gray-800">
                {(page - 1) * PAGE_LIMIT + 1}
              </span>
              {" "}to{" "}
              <span className="font-semibold text-gray-800">
                {Math.min(
                  page * PAGE_LIMIT,
                  totalPayments
                )}
              </span>
              {" "}of{" "}
              <span className="font-semibold text-gray-800">
                {totalPayments}
              </span>
              {" "}records
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ArrowLeft size={14} />
                Previous
              </button>

              <span className="px-2 text-xs font-medium text-gray-600">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() =>
                  setPage((current) =>
                    Math.min(totalPages, current + 1)
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Security information */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4">
        <ShieldCheck
          size={20}
          className="mt-0.5 shrink-0 text-blue-700"
        />

        <div>
          <h3 className="text-sm font-semibold text-blue-900">
            Payment Security
          </h3>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            Payment information is displayed for administrative
            monitoring only. Card numbers, security codes,
            secret keys, and sensitive payment credentials
            are never exposed. Payment verification is
            handled by the backend through verified Stripe
            webhook events.
          </p>
        </div>
      </div>

      {/* Payment detail modal */}
      {selectedPayment && (
        <>
          {detailLoading ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-5 shadow-xl">
                <Loader2
                  size={22}
                  className="animate-spin text-[#607E6A]"
                />

                <span className="text-sm font-medium text-gray-700">
                  Loading payment details...
                </span>
              </div>
            </div>
          ) : detailError ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
              <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
                <div className="flex items-center gap-3">
                  <AlertCircle
                    size={22}
                    className="text-red-600"
                  />

                  <h3 className="font-semibold text-gray-900">
                    Unable to load details
                  </h3>
                </div>

                <p className="mt-3 text-sm text-gray-600">
                  {detailError}
                </p>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPayment(null);
                      setDetailError("");
                    }}
                    className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <PaymentDetailsModal
              payment={selectedPayment}
              onClose={() => setSelectedPayment(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
