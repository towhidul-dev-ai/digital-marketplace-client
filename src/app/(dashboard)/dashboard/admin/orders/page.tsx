"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import { adminOrdersApi } from "@/lib/admin-orders-api";

import type {
  AdminOrder,
  AdminOrderActivity,
  AdminOrderStatistics,
} from "@/types/admin-order";

const PAGE_LIMIT = 10;

const EMPTY_STATISTICS: AdminOrderStatistics = {
  total: 0,
  pending: 0,
  processing: 0,
  completed: 0,
  cancelled: 0,
};

function formatDate(value: string | null): string {
  if (!value) return "N/A";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCurrency(
  amount: number,
  currency = "USD"
): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function formatStatus(status: string): string {
  return status
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (character) =>
      character.toUpperCase()
    );
}

function getOrderStatusClass(status: string): string {
  const styles: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    processing: "bg-blue-100 text-blue-700",
    completed: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
    refunded: "bg-purple-100 text-purple-700",
    unknown: "bg-gray-100 text-gray-600",
  };

  return styles[status] || styles.unknown;
}

function getPaymentStatusClass(status: string): string {
  const styles: Record<string, string> = {
    paid: "bg-green-100 text-green-700",
    pending: "bg-amber-100 text-amber-700",
    failed: "bg-red-100 text-red-700",
    refunded: "bg-purple-100 text-purple-700",
    unknown: "bg-gray-100 text-gray-600",
  };

  return styles[status] || styles.unknown;
}

function OrderStatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getOrderStatusClass(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function PaymentStatusBadge({
  status,
}: {
  status: string;
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${getPaymentStatusClass(
        status
      )}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function StatisticCard({
  title,
  value,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number;
  icon: typeof Package;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-gray-500">
            {title}
          </p>

          <p className="mt-2 text-2xl font-bold text-gray-900">
            {value.toLocaleString()}
          </p>
        </div>

        <div className={`rounded-xl p-3 ${iconClass}`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
}

function ActivityItem({
  activity,
  isLast,
}: {
  activity: AdminOrderActivity;
  isLast: boolean;
}) {
  return (
    <div className="relative flex gap-3">
      <div className="relative flex flex-col items-center">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
          <Clock size={16} />
        </div>

        {!isLast && (
          <div className="mt-1 min-h-8 w-px flex-1 bg-gray-200" />
        )}
      </div>

      <div className="min-w-0 flex-1 pb-5">
        <p className="text-sm font-semibold text-gray-900">
          {formatStatus(activity.action)}
        </p>

        {activity.description && (
          <p className="mt-1 text-sm leading-6 text-gray-600">
            {activity.description}
          </p>
        )}

        <p className="mt-1 text-xs text-gray-400">
          {activity.actorName} · {formatDate(activity.createdAt)}
        </p>
      </div>
    </div>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);

  const [statistics, setStatistics] =
    useState<AdminOrderStatistics>(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [selectedOrder, setSelectedOrder] =
    useState<AdminOrder | null>(null);

  const [activities, setActivities] =
    useState<AdminOrderActivity[]>([]);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const loadOrders = useCallback(
    async (refresh = false) => {
      try {
        setError("");

        if (refresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await adminOrdersApi.getOrders({
          page,
          limit: PAGE_LIMIT,
          search,
          status,
        });

        setOrders(response.orders);
        setStatistics(response.statistics);

        setTotalOrders(
          response.pagination.totalOrders
        );

        setTotalPages(
          Math.max(1, response.pagination.totalPages)
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load orders.";

        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status]
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPage(1);
      setSearch(searchInput.trim());
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleRefresh = () => {
    loadOrders(true);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handleViewOrder = async (orderId: string) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);
      setActivities([]);

      const response = await adminOrdersApi.getOrder(
        orderId
      );

      setSelectedOrder(response.order);
      setActivities(response.activities);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to load order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <ShoppingBag
              size={25}
              className="text-green-700"
            />

            <h1 className="text-2xl font-bold text-gray-900">
              Order Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Monitor customer orders, purchases, payments, and order activities.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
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
        <StatisticCard
          title="Total Orders"
          value={statistics.total}
          icon={ShoppingBag}
          iconClass="bg-gray-100 text-gray-700"
        />

        <StatisticCard
          title="Pending"
          value={statistics.pending}
          icon={Clock}
          iconClass="bg-amber-100 text-amber-700"
        />

        <StatisticCard
          title="Processing"
          value={statistics.processing}
          icon={Truck}
          iconClass="bg-blue-100 text-blue-700"
        />

        <StatisticCard
          title="Completed"
          value={statistics.completed}
          icon={CheckCircle2}
          iconClass="bg-green-100 text-green-700"
        />

        <StatisticCard
          title="Cancelled"
          value={statistics.cancelled}
          icon={XCircle}
          iconClass="bg-red-100 text-red-700"
        />
      </div>

      {/* Payment notice */}
      <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
        <CreditCard
          size={20}
          className="mt-0.5 shrink-0 text-blue-700"
        />

        <div>
          <p className="text-sm font-semibold text-blue-900">
            Payment verification protection
          </p>

          <p className="mt-1 text-sm leading-6 text-blue-800">
            Payment statuses are displayed from backend records.
            Only verified payment events from Stripe can change
            an order to paid. Admins cannot manually mark orders
            as paid.
          </p>
        </div>
      </div>

      {/* Search and filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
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
              placeholder="Search by Order ID or Buyer Email..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) =>
              handleStatusChange(event.target.value)
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600"
          >
            <option value="all">All Order Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      {/* Error */}
      {error && !loading && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={20} />

          <span className="flex-1">{error}</span>

          <button
            type="button"
            onClick={() => loadOrders()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Orders table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              All Orders
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalOrders.toLocaleString()} order(s) found
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2
              size={30}
              className="animate-spin text-green-700"
            />

            <p className="text-sm text-gray-500">
              Loading orders...
            </p>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <ShoppingBag
              size={42}
              className="text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-800">
              No orders found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              There are no orders matching your current search or filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1050px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Order ID
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Buyer
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Products
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Total Amount
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Order Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Payment
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Order Date
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {orders.map((order) => (
                    <tr
                      key={order.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="max-w-[150px] truncate text-sm font-semibold text-gray-900">
                          {order.orderNumber}
                        </p>

                        <p className="mt-1 text-xs text-gray-400">
                          {order.items.length} product(s)
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-900">
                          {order.buyer.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {order.buyer.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <div className="max-w-[220px] space-y-1">
                          {order.items.slice(0, 2).map(
                            (item, index) => (
                              <p
                                key={`${item.productId}-${index}`}
                                className="truncate text-sm text-gray-700"
                              >
                                {item.productName} × {item.quantity}
                              </p>
                            )
                          )}

                          {order.items.length > 2 && (
                            <p className="text-xs text-gray-400">
                              +{order.items.length - 2} more
                            </p>
                          )}

                          {order.items.length === 0 && (
                            <p className="text-sm text-gray-400">
                              No items
                            </p>
                          )}
                        </div>
                      </td>

                      <td className="px-5 py-4 text-sm font-semibold text-gray-900">
                        {formatCurrency(
                          order.totalAmount,
                          order.currency
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <OrderStatusBadge
                          status={order.orderStatus}
                        />
                      </td>

                      <td className="px-5 py-4">
                        <PaymentStatusBadge
                          status={order.paymentStatus}
                        />
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            handleViewOrder(order.id)
                          }
                          disabled={detailsLoading}
                          title="View order details"
                          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                        >
                          {detailsLoading ? (
                            <Loader2
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Eye size={15} />
                          )}

                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Page {page} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() =>
                    setPage((current) => current - 1)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={page >= totalPages || loading}
                  onClick={() =>
                    setPage((current) => current + 1)
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Order details modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-4xl rounded-2xl bg-white shadow-xl">
            {/* Modal header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Order Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {selectedOrder.orderNumber}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[75vh] space-y-6 overflow-y-auto p-6">
              {/* Order status */}
              <div className="flex flex-wrap items-center gap-2">
                <OrderStatusBadge
                  status={selectedOrder.orderStatus}
                />

                <PaymentStatusBadge
                  status={selectedOrder.paymentStatus}
                />
              </div>

              {/* Buyer information */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Buyer Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      Buyer Name
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {selectedOrder.buyer.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Buyer Email
                    </p>

                    <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                      {selectedOrder.buyer.email || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Buyer ID
                    </p>

                    <p className="mt-1 break-all text-sm text-gray-700">
                      {selectedOrder.buyer.id || "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Order Date
                    </p>

                    <p className="mt-1 text-sm text-gray-700">
                      {formatDate(selectedOrder.createdAt)}
                    </p>
                  </div>
                </div>
              </section>

              {/* Purchased products */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Purchased Products
                </h3>

                {selectedOrder.items.length === 0 ? (
                  <div className="rounded-xl border border-gray-200 p-6 text-center text-sm text-gray-500">
                    No purchased products found.
                  </div>
                ) : (
                  <div className="overflow-hidden rounded-xl border border-gray-200">
                    <div className="divide-y divide-gray-100">
                      {selectedOrder.items.map(
                        (item, index) => (
                          <div
                            key={`${item.productId}-${index}`}
                            className="flex items-center gap-3 p-4"
                          >
                            {item.thumbnail ? (
                              <img
                                src={item.thumbnail}
                                alt={item.productName}
                                className="h-14 w-14 shrink-0 rounded-lg border border-gray-200 object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-gray-100">
                                <Package
                                  size={20}
                                  className="text-gray-400"
                                />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-gray-900">
                                {item.productName}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Quantity: {item.quantity}
                              </p>
                            </div>

                            <div className="text-right">
                              <p className="text-sm font-semibold text-gray-900">
                                {formatCurrency(
                                  item.subtotal,
                                  selectedOrder.currency
                                )}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                {formatCurrency(
                                  item.unitPrice,
                                  selectedOrder.currency
                                )}{" "}
                                each
                              </p>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}
              </section>

              {/* Order total */}
              <section className="rounded-xl border border-gray-200 bg-gray-50 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700">
                    Total Amount
                  </span>

                  <span className="text-xl font-bold text-green-700">
                    {formatCurrency(
                      selectedOrder.totalAmount,
                      selectedOrder.currency
                    )}
                  </span>
                </div>
              </section>

              {/* Payment information */}
              <section>
                <h3 className="mb-3 text-sm font-bold text-gray-900">
                  Payment Information
                </h3>

                <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-gray-500">
                      Payment Status
                    </p>

                    <div className="mt-2">
                      <PaymentStatusBadge
                        status={selectedOrder.paymentStatus}
                      />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Paid Date
                    </p>

                    <p className="mt-1 text-sm text-gray-700">
                      {formatDate(selectedOrder.paidAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Stripe Checkout Session
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-700">
                      {selectedOrder.stripeCheckoutSessionId ||
                        "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Stripe Payment Intent
                    </p>

                    <p className="mt-1 break-all text-xs text-gray-700">
                      {selectedOrder.stripePaymentIntentId ||
                        "Not available"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Order activity timeline */}
              <section>
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-bold text-gray-900">
                    Order Activity
                  </h3>

                  <span className="text-xs text-gray-400">
                    {activities.length} event(s)
                  </span>
                </div>

                {activities.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-300 p-6 text-center">
                    <Clock
                      size={25}
                      className="mx-auto text-gray-300"
                    />

                    <p className="mt-2 text-sm font-medium text-gray-700">
                      No activity recorded
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                      Order activities will appear here when
                      the backend records them.
                    </p>
                  </div>
                ) : (
                  <div className="rounded-xl border border-gray-200 p-4">
                    {activities.map(
                      (activity, index) => (
                        <ActivityItem
                          key={activity.id}
                          activity={activity}
                          isLast={
                            index === activities.length - 1
                          }
                        />
                      )
                    )}
                  </div>
                )}
              </section>

              {/* Close */}
              <div className="flex justify-end border-t border-gray-100 pt-4">
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Details loading overlay */}
      {detailsLoading && !selectedOrder && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/30">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-lg">
            <Loader2
              size={22}
              className="animate-spin text-green-700"
            />

            <span className="text-sm font-medium text-gray-700">
              Loading order details...
            </span>
          </div>
        </div>
      )}
    </div>
  );
}