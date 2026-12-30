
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
  Clock3,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Store,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import {
  sellerApplicationApi,
} from "@/lib/seller-application-api";

import type {
  SellerApplication,
  SellerApplicationStatistics,
  SellerApplicationStatus,
  SellerApplicationFilter,
} from "@/lib/seller-application-api";

// ---------------------------------------------
// Constants
// ---------------------------------------------

const EMPTY_STATISTICS: SellerApplicationStatistics = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

const LIMIT = 10;

// ---------------------------------------------
// Helpers
// ---------------------------------------------

function getApplicationId(
  application: SellerApplication
): string {
  return application._id || application.id;
}

function formatDate(date: string | null): string {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusStyles(
  status: SellerApplicationStatus
): string {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-700";

    case "rejected":
      return "bg-red-100 text-red-700";

    default:
      return "bg-amber-100 text-amber-700";
  }
}

function StatusBadge({
  status,
}: {
  status: SellerApplicationStatus;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyles(
        status
      )}`}
    >
      {status}
    </span>
  );
}

// ---------------------------------------------
// Statistic Card
// ---------------------------------------------

function StatisticCard({
  title,
  value,
  icon: Icon,
  iconClass,
}: {
  title: string;
  value: number;
  icon: typeof Store;
  iconClass: string;
}) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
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

// ---------------------------------------------
// Main Admin Seller Applications Page
// ---------------------------------------------

export default function AdminSellerApplicationsPage() {
  const [applications, setApplications] = useState<
    SellerApplication[]
  >([]);

  const [statistics, setStatistics] =
    useState<SellerApplicationStatistics>(
      EMPTY_STATISTICS
    );

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [status, setStatus] =
    useState<SellerApplicationFilter>("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalApplications, setTotalApplications] =
    useState(0);

  const [selectedApplication, setSelectedApplication] =
    useState<SellerApplication | null>(null);

  const [rejectingApplication, setRejectingApplication] =
    useState<SellerApplication | null>(null);

  const [rejectionReason, setRejectionReason] = useState("");

  // -------------------------------------------
  // Load Applications
  // -------------------------------------------

  const loadApplications = useCallback(
    async (isRefresh = false) => {
      try {
        setError("");

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response =
          await sellerApplicationApi.getApplications({
            page,
            limit: LIMIT,
            search,
            status,
          });

        setApplications(response.applications || []);

        setStatistics(
          response.statistics || EMPTY_STATISTICS
        );

        setTotalApplications(
          response.pagination.totalResults ??
            response.pagination.totalApplications ??
            0
        );

        setTotalPages(
          Math.max(
            1,
            response.pagination.totalPages || 1
          )
        );
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load seller applications.";

        setError(message);
        setApplications([]);
        toast.error(message);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status]
  );

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  // -------------------------------------------
  // Search Debounce
  // -------------------------------------------

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const nextSearch = searchInput.trim();

      if (nextSearch !== search) {
        setPage(1);
        setSearch(nextSearch);
      }
    }, 400);

    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  // -------------------------------------------
  // Status Filter
  // -------------------------------------------

  const handleStatusChange = (
    value: SellerApplicationFilter
  ) => {
    setStatus(value);
    setPage(1);
  };

  // -------------------------------------------
  // View Application Details
  // -------------------------------------------

  const handleViewApplication = (
    application: SellerApplication
  ) => {
    setSelectedApplication(application);
  };

  // -------------------------------------------
  // Approve Application
  // -------------------------------------------

  const handleApprove = async (
    application: SellerApplication
  ) => {
    const confirmed = window.confirm(
      `Approve the seller application from ${
        application.fullName || "this applicant"
      }? Their account role will change to seller.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response =
        await sellerApplicationApi.approveApplication(
          getApplicationId(application)
        );

      toast.success(
        response.message ||
          "Seller application approved successfully."
      );

      setSelectedApplication(null);

      await loadApplications(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to approve application."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -------------------------------------------
  // Open Rejection Dialog
  // -------------------------------------------

  const openRejectDialog = (
    application: SellerApplication
  ) => {
    setRejectingApplication(application);
    setRejectionReason("");
  };

  // -------------------------------------------
  // Reject Application
  // -------------------------------------------

  const handleReject = async () => {
    if (!rejectingApplication) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    if (reason.length > 1000) {
      toast.error(
        "Rejection reason cannot exceed 1000 characters."
      );
      return;
    }

    try {
      setActionLoading(true);

      const response =
        await sellerApplicationApi.rejectApplication(
          getApplicationId(rejectingApplication),
          reason
        );

      toast.success(
        response.message ||
          "Seller application rejected successfully."
      );

      setRejectingApplication(null);
      setRejectionReason("");
      setSelectedApplication(null);

      await loadApplications(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to reject application."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // -------------------------------------------
  // Refresh
  // -------------------------------------------

  const handleRefresh = () => {
    loadApplications(true);
  };

  // -------------------------------------------
  // Application Actions
  // -------------------------------------------

  const renderActions = (
    application: SellerApplication
  ) => {
    return (
      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() =>
            handleViewApplication(application)
          }
          title="View application"
          className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
        >
          <Eye size={16} />
        </button>

        {application.status === "pending" && (
          <>
            <button
              type="button"
              onClick={() => handleApprove(application)}
              disabled={actionLoading}
              title="Approve application"
              className="rounded-lg border border-green-200 p-2 text-green-700 transition hover:bg-green-50 disabled:opacity-50"
            >
              <CheckCircle2 size={16} />
            </button>

            <button
              type="button"
              onClick={() =>
                openRejectDialog(application)
              }
              disabled={actionLoading}
              title="Reject application"
              className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle size={16} />
            </button>
          </>
        )}
      </div>
    );
  };

  // -------------------------------------------
  // Render
  // -------------------------------------------

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Page Heading */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Store
              className="text-green-700"
              size={25}
            />

            <h1 className="text-2xl font-bold text-gray-900">
              Seller Applications
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Review, approve, and reject seller applications.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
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

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticCard
          title="Total Applications"
          value={statistics.total}
          icon={Store}
          iconClass="bg-gray-100 text-gray-700"
        />

        <StatisticCard
          title="Pending Applications"
          value={statistics.pending}
          icon={Clock3}
          iconClass="bg-amber-100 text-amber-700"
        />

        <StatisticCard
          title="Approved Applications"
          value={statistics.approved}
          icon={CheckCircle2}
          iconClass="bg-green-100 text-green-700"
        />

        <StatisticCard
          title="Rejected Applications"
          value={statistics.rejected}
          icon={XCircle}
          iconClass="bg-red-100 text-red-700"
        />
      </div>

      {/* Search and Filters */}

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
              placeholder="Search name, email, or store..."
              className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100"
            />
          </div>

          <select
            value={status}
            onChange={(event) =>
              handleStatusChange(
                event.target.value as SellerApplicationFilter
              )
            }
            className="rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-700 outline-none focus:border-green-600"
          >
            <option value="all">
              All Applications
            </option>

            <option value="pending">Pending</option>

            <option value="approved">Approved</option>

            <option value="rejected">Rejected</option>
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
            onClick={() => loadApplications()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Applications Table */}

      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Application Records
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalApplications} application(s) found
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
              Loading applications...
            </p>
          </div>
        ) : applications.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Store
              size={40}
              className="text-gray-300"
            />

            <h3 className="mt-4 font-semibold text-gray-800">
              No applications found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No seller applications match your current search or filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Applicant
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Store
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Category
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Submitted
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {applications.map((application) => (
                    <tr
                      key={getApplicationId(application)}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-gray-900">
                          {application.fullName || "N/A"}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {application.businessEmail ||
                            "No business email"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-800">
                          {application.storeName || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm text-gray-600">
                          {application.businessCategory ||
                            "N/A"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(application.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge
                          status={application.status}
                        />
                      </td>

                      <td className="px-5 py-4">
                        {renderActions(application)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}

            <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row">
              <p className="text-sm text-gray-500">
                Showing page {page} of {totalPages}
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
                  disabled={
                    page >= totalPages || loading
                  }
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

      {/* Application Details Modal */}

      {selectedApplication && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Application Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Review the applicant's information.
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setSelectedApplication(null)
                }
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  Applicant Information
                </h3>

                <StatusBadge
                  status={selectedApplication.status}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">
                    Full Name
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedApplication.fullName || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Business Email
                  </p>

                  <p className="mt-1 break-all text-sm font-semibold text-gray-900">
                    {selectedApplication.businessEmail ||
                      "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Phone
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedApplication.contactPhone ||
                      "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Application Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatDate(
                      selectedApplication.createdAt
                    )}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="font-semibold text-gray-900">
                  Store Information
                </h3>

                <div className="mt-4 space-y-4">
                  <div>
                    <p className="text-xs text-gray-500">
                      Store Name
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {selectedApplication.storeName ||
                        "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Store Category
                    </p>

                    <p className="mt-1 text-sm font-semibold text-gray-900">
                      {selectedApplication.businessCategory ||
                        "N/A"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Store Description
                    </p>

                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                      {selectedApplication.storeDescription ||
                        "No description provided."}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500">
                      Website
                    </p>

                    {selectedApplication.website ? (
                      <a
                        href={selectedApplication.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-block break-all text-sm font-medium text-green-700 underline"
                      >
                        {selectedApplication.website}
                      </a>
                    ) : (
                      <p className="mt-1 text-sm text-gray-600">
                        N/A
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {selectedApplication.rejectionReason && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-800">
                    Rejection Reason
                  </p>

                  <p className="mt-2 whitespace-pre-wrap text-sm text-red-700">
                    {selectedApplication.rejectionReason}
                  </p>
                </div>
              )}

              {selectedApplication.status === "pending" && (
                <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      openRejectDialog(selectedApplication)
                    }
                    disabled={actionLoading}
                    className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Reject Application
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      handleApprove(selectedApplication)
                    }
                    disabled={actionLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    {actionLoading && (
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                    )}

                    Approve Application
                  </button>
                </div>
              )}

              {selectedApplication.status !== "pending" && (
                <div className="border-t border-gray-100 pt-4 text-xs text-gray-500">
                  Reviewed:{" "}
                  {formatDate(
                    selectedApplication.reviewedAt
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Reject Application Modal */}

      {rejectingApplication && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Reject Application
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {rejectingApplication.storeName}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  setRejectingApplication(null)
                }
                disabled={actionLoading}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="rejectionReason"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Rejection Reason
                </label>

                <textarea
                  id="rejectionReason"
                  rows={5}
                  maxLength={1000}
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Explain why this seller application is being rejected..."
                  className="w-full resize-y rounded-lg border border-gray-200 p-3 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {rejectionReason.length}/1000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setRejectingApplication(null)
                  }
                  disabled={actionLoading}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleReject}
                  disabled={
                    actionLoading ||
                    !rejectionReason.trim()
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading && (
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                  )}

                  Confirm Rejection
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
