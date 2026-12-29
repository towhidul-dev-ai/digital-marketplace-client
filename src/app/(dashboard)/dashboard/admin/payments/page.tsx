"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  adminPaymentsApi,
  type AdminPaymentsFilters,
} from "@/lib/admin-payments-api";

import type {
  AdminPayment,
  AdminPaymentStatistics,
} from "@/types/admin-payment";

const EMPTY_STATISTICS: AdminPaymentStatistics = {
  totalPayments: 0,
  paidPayments: 0,
  pendingPayments: 0,
  failedPayments: 0,
  refundedPayments: 0,
};

const PAGE_LIMIT = 10;

function formatAmount(
  amount: number,
  currency: string
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency.toUpperCase(),
    }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${amount.toFixed(2)}`;
  }
}

function formatDate(
  value: string | null
): string {
  if (!value) return "Not validated";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleString();
}

function getStatusClasses(status: string): string {
  switch (status.toLowerCase()) {
    case "paid":
      return "bg-green-100 text-green-700";

    case "pending":
      return "bg-amber-100 text-amber-700";

    case "failed":
      return "bg-red-100 text-red-700";

    case "refunded":
      return "bg-purple-100 text-purple-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

function getStatusIcon(status: string) {
  switch (status.toLowerCase()) {
    case "paid":
      return <CheckCircle2 size={14} />;

    case "pending":
      return <Clock3 size={14} />;

    case "failed":
      return <XCircle size={14} />;

    case "refunded":
      return <ArrowDownLeft size={14} />;

    default:
      return <AlertCircle size={14} />;
  }
}

function PaymentStatus({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusClasses(
        status
      )}`}
    >
      {getStatusIcon(status)}
      {status}
    </span>
  );
}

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
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-bold text-gray-900">
            {value.toLocaleString()}
          </h3>

          <p className="mt-1 text-xs text-gray-500">
            {description}
          </p>
        </div>

        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClass}`}
        >
          <Icon size={21} />
        </div>
      </div>
    </div>
  );
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 sm:flex-row sm:items-start sm:justify-between">
      <span className="text-sm text-gray-500">
        {label}
      </span>

      <span className="break-all text-sm font-medium text-gray-900 sm:max-w-[65%] sm:text-right">
        {value || "Not available"}
      </span>
    </div>
  );
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPayment[]>([]);
  const [statistics, setStatistics] =
    useState<AdminPaymentStatistics>(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalPayments, setTotalPayments] = useState(0);

  const [selectedPayment, setSelectedPayment] =
    useState<AdminPayment | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);

    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const fetchPayments = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const filters: AdminPaymentsFilters = {
          page,
          limit: PAGE_LIMIT,
          search,
          status,
        };

        const response =
          await adminPaymentsApi.getPayments(filters);

        setPayments(response.payments || []);
        setStatistics(
          response.statistics || EMPTY_STATISTICS
        );

        setTotalPayments(
          response.pagination?.totalPayments || 0
        );

        setTotalPages(
          Math.max(
            1,
            response.pagination?.totalPages || 1
          )
        );
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : "Failed to load payments.";

        toast.error(message);
        setPayments([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status]
  );

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments]);

  const handleViewPayment = async (id: string) => {
    try {
      setDetailsLoading(true);

      const response =
        await adminPaymentsApi.getPayment(id);

      setSelectedPayment(response.payment);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load payment details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleStatusChange = (
    nextStatus: string
  ) => {
    setPage(1);
    setStatus(nextStatus);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Payment Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Monitor payment transactions and gateway
            validation records.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchPayments(true)}
          disabled={refreshing || loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          title="Total Payments"
          value={statistics.totalPayments}
          description="All recorded transactions"
          icon={CreditCard}
          iconClass="bg-blue-50 text-blue-700"
        />

        <StatCard
          title="Paid"
          value={statistics.paidPayments}
          description="Successfully validated"
          icon={CheckCircle2}
          iconClass="bg-green-50 text-green-700"
        />

        <StatCard
          title="Pending"
          value={statistics.pendingPayments}
          description="Awaiting validation"
          icon={Clock3}
          iconClass="bg-amber-50 text-amber-700"
        />

        <StatCard
          title="Failed"
          value={statistics.failedPayments}
          description="Unsuccessful transactions"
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

      {/* Search and filter */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={searchInput}
              onChange={(event) =>
                setSearchInput(event.target.value)
              }
              placeholder="Search by transaction ID..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label
              htmlFor="payment-status"
              className="text-sm font-medium text-gray-600"
            >
              Payment status
            </label>

            <select
              id="payment-status"
              value={status}
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
              className="rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-green-700"
            >
              <option value="all">All statuses</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>
        </div>
      </div>

      {/* Payments table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col gap-1 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Transactions
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalPayments.toLocaleString()} payment records
            </p>
          </div>

          <span className="text-xs text-gray-500">
            Page {page} of {totalPages}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2
              size={28}
              className="animate-spin text-green-700"
            />
          </div>
        ) : payments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-gray-100">
              <CreditCard
                size={25}
                className="text-gray-400"
              />
            </div>

            <h3 className="font-semibold text-gray-900">
              No payments found
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              No payment records match your search or
              selected status.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-3 font-semibold">
                      Transaction ID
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
                  {payments.map((payment) => (
                    <tr
                      key={payment.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <span
                          className="block max-w-[170px] truncate font-mono text-xs font-medium text-gray-800"
                          title={payment.transactionId}
                        >
                          {payment.transactionId || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-mono text-xs text-gray-600">
                          {payment.orderId || "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-900">
                          {payment.buyer.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {payment.buyer.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-medium capitalize text-gray-700">
                          {payment.paymentGateway}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {formatAmount(
                          payment.amount,
                          payment.currency
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <PaymentStatus
                          status={payment.status}
                        />
                      </td>

                      <td className="px-5 py-4 text-xs text-gray-600">
                        {formatDate(payment.validationDate)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            void handleViewPayment(payment.id)
                          }
                          disabled={detailsLoading}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:border-green-200 hover:bg-green-50 hover:text-green-800 disabled:opacity-50"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Showing{" "}
                {((page - 1) * PAGE_LIMIT) + 1}–
                {Math.min(
                  page * PAGE_LIMIT,
                  totalPayments
                )}{" "}
                of {totalPayments}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((current) =>
                      Math.max(1, current - 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                  Previous
                </button>

                <span className="px-2 text-xs font-medium text-gray-600">
                  {page} / {totalPages}
                </span>

                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() =>
                    setPage((current) =>
                      Math.min(totalPages, current + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Payment details modal */}
      {selectedPayment && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-details-title"
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-100 bg-white px-5 py-4">
              <div>
                <h2
                  id="payment-details-title"
                  className="text-lg font-bold text-gray-900"
                >
                  Payment Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Transaction and gateway validation information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close payment details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-6 p-5">
              {/* Payment overview */}
              <div className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
                      Transaction amount
                    </p>

                    <h3 className="mt-1 text-2xl font-bold text-gray-900">
                      {formatAmount(
                        selectedPayment.amount,
                        selectedPayment.currency
                      )}
                    </h3>
                  </div>

                  <PaymentStatus
                    status={selectedPayment.status}
                  />
                </div>
              </div>

              {/* Transaction information */}
              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Transaction Information
                </h3>

                <DetailRow
                  label="Transaction ID"
                  value={selectedPayment.transactionId}
                />

                <DetailRow
                  label="Order ID"
                  value={selectedPayment.orderId}
                />

                <DetailRow
                  label="Payment Gateway"
                  value={selectedPayment.paymentGateway}
                />

                <DetailRow
                  label="Amount"
                  value={formatAmount(
                    selectedPayment.amount,
                    selectedPayment.currency
                  )}
                />

                <DetailRow
                  label="Payment Status"
                  value={selectedPayment.status}
                />

                <DetailRow
                  label="Created Date"
                  value={formatDate(
                    selectedPayment.createdAt
                  )}
                />

                <DetailRow
                  label="Validation Date"
                  value={formatDate(
                    selectedPayment.validationDate
                  )}
                />
              </section>

              {/* Buyer information */}
              <section>
                <h3 className="mb-2 text-sm font-bold text-gray-900">
                  Buyer Information
                </h3>

                <DetailRow
                  label="Buyer Name"
                  value={selectedPayment.buyer.name}
                />

                <DetailRow
                  label="Buyer Email"
                  value={selectedPayment.buyer.email}
                />
              </section>

              {/* Gateway validation */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <ShieldCheck
                    size={18}
                    className="text-green-700"
                  />

                  <h3 className="text-sm font-bold text-gray-900">
                    Gateway Validation Details
                  </h3>
                </div>

                <div className="rounded-xl border border-gray-200 p-4">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-sm font-medium text-gray-700">
                      Webhook verification
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        selectedPayment.gatewayValidation.verified
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {selectedPayment.gatewayValidation.verified
                        ? "Verified"
                        : "Not verified"}
                    </span>
                  </div>

                  <DetailRow
                    label="Gateway event"
                    value={
                      selectedPayment.gatewayValidation.eventType
                    }
                  />

                  <DetailRow
                    label="Gateway status"
                    value={
                      selectedPayment.gatewayValidation.gatewayStatus
                    }
                  />

                  <DetailRow
                    label="Validation timestamp"
                    value={formatDate(
                      selectedPayment.gatewayValidation.validatedAt
                    )}
                  />

                  <DetailRow
                    label="Webhook event ID"
                    value={
                      selectedPayment.gatewayValidation.webhookEventId
                    }
                  />
                </div>
              </section>

              <div className="flex items-start gap-2 rounded-lg border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                <ShieldCheck
                  size={16}
                  className="mt-0.5 shrink-0"
                />

                <p>
                  Sensitive payment credentials and card
                  information are intentionally hidden.
                  Payment status is controlled by verified
                  gateway events, not this admin page.
                </p>
              </div>
            </div>

            <div className="border-t border-gray-100 px-5 py-4">
              <button
                type="button"
                onClick={() => setSelectedPayment(null)}
                className="w-full rounded-lg bg-gray-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}