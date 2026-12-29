"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  AlertCircle,
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  Search,
  Trash2,
  X,
  XCircle,
} from "lucide-react";

import { toast } from "sonner";

import { adminProductsApi } from "@/lib/admin-products-api";

import type {
  AdminProduct,
  AdminProductStatus,
  AdminProductStatistics,
} from "@/types/admin-product";

const LIMIT = 10;

const EMPTY_STATISTICS: AdminProductStatistics = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
  archived: 0,
};

function formatDate(date: string | null): string {
  if (!date) return "N/A";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "N/A";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function getStatusClass(status: AdminProductStatus): string {
  const styles: Record<AdminProductStatus, string> = {
    pending: "bg-amber-100 text-amber-700",
    approved: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    archived: "bg-gray-200 text-gray-700",
  };

  return styles[status];
}

function StatusBadge({
  status,
}: {
  status: AdminProductStatus;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
        status
      )}`}
    >
      {status}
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

export default function AdminProductsPage() {
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [statistics, setStatistics] =
    useState<AdminProductStatistics>(EMPTY_STATISTICS);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState("");

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [selectedProduct, setSelectedProduct] =
    useState<AdminProduct | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);

  const [rejectingProduct, setRejectingProduct] =
    useState<AdminProduct | null>(null);

  const [rejectionReason, setRejectionReason] = useState("");

  const loadProducts = useCallback(
    async (isRefresh = false) => {
      try {
        setError("");

        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await adminProductsApi.getProducts({
          page,
          limit: LIMIT,
          search,
          status,
        });

        setProducts(response.products);
        setStatistics(response.statistics);
        setTotalProducts(response.pagination.totalProducts);
        setTotalPages(Math.max(1, response.pagination.totalPages));
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load products.";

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
    loadProducts();
  }, [loadProducts]);

  const handleRefresh = () => {
    loadProducts(true);
  };

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handleViewProduct = async (id: string) => {
    try {
      setDetailsLoading(true);

      const response = await adminProductsApi.getProduct(id);

      setSelectedProduct(response.product);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to load product details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleApprove = async (product: AdminProduct) => {
    const confirmed = window.confirm(
      `Are you sure you want to approve "${product.productName}"?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await adminProductsApi.approveProduct(
        product.id
      );

      toast.success(response.message);

      setSelectedProduct(null);

      await loadProducts(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to approve product."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openRejectDialog = (product: AdminProduct) => {
    setRejectingProduct(product);
    setRejectionReason("");
  };

  const handleReject = async () => {
    if (!rejectingProduct) return;

    const reason = rejectionReason.trim();

    if (!reason) {
      toast.error("Please enter a rejection reason.");
      return;
    }

    if (reason.length > 1000) {
      toast.error("Rejection reason cannot exceed 1000 characters.");
      return;
    }

    try {
      setActionLoading(true);

      const response = await adminProductsApi.rejectProduct(
        rejectingProduct.id,
        {
          rejectionReason: reason,
        }
      );

      toast.success(response.message);

      setRejectingProduct(null);
      setRejectionReason("");
      setSelectedProduct(null);

      await loadProducts(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to reject product."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async (product: AdminProduct) => {
    const confirmed = window.confirm(
      `Archive "${product.productName}"? It will no longer appear as an active product.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await adminProductsApi.archiveProduct(
        product.id
      );

      toast.success(response.message);

      setSelectedProduct(null);

      await loadProducts(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to archive product."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async (product: AdminProduct) => {
    const confirmed = window.confirm(
      `Permanently delete "${product.productName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setActionLoading(true);

      const response = await adminProductsApi.deleteProduct(
        product.id
      );

      toast.success(response.message);

      setSelectedProduct(null);

      await loadProducts(true);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Failed to delete product."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const renderActions = (product: AdminProduct) => (
    <div className="flex items-center justify-end gap-2">
      <button
        type="button"
        onClick={() => handleViewProduct(product.id)}
        disabled={detailsLoading}
        title="View product"
        className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
      >
        {detailsLoading ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <Eye size={16} />
        )}
      </button>

      {product.status === "pending" && (
        <>
          <button
            type="button"
            onClick={() => handleApprove(product)}
            disabled={actionLoading}
            title="Approve product"
            className="rounded-lg border border-green-200 p-2 text-green-700 hover:bg-green-50 disabled:opacity-50"
          >
            <CheckCircle2 size={16} />
          </button>

          <button
            type="button"
            onClick={() => openRejectDialog(product)}
            disabled={actionLoading}
            title="Reject product"
            className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            <XCircle size={16} />
          </button>
        </>
      )}

      {product.status !== "archived" && (
        <button
          type="button"
          onClick={() => handleArchive(product)}
          disabled={actionLoading}
          title="Archive product"
          className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:opacity-50"
        >
          <Archive size={16} />
        </button>
      )}

      <button
        type="button"
        onClick={() => handleDelete(product)}
        disabled={actionLoading}
        title="Permanently delete product"
        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );

  return (
    <div className="space-y-7 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Package size={25} className="text-green-700" />

            <h1 className="text-2xl font-bold text-gray-900">
              Product Management
            </h1>
          </div>

          <p className="mt-2 text-sm text-gray-500">
            Review and manage all marketplace products.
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
          title="Total Products"
          value={statistics.total}
          icon={Package}
          iconClass="bg-gray-100 text-gray-700"
        />

        <StatisticCard
          title="Pending"
          value={statistics.pending}
          icon={AlertCircle}
          iconClass="bg-amber-100 text-amber-700"
        />

        <StatisticCard
          title="Approved"
          value={statistics.approved}
          icon={CheckCircle2}
          iconClass="bg-green-100 text-green-700"
        />

        <StatisticCard
          title="Rejected"
          value={statistics.rejected}
          icon={XCircle}
          iconClass="bg-red-100 text-red-700"
        />

        <StatisticCard
          title="Archived"
          value={statistics.archived}
          icon={Archive}
          iconClass="bg-gray-200 text-gray-700"
        />
      </div>

      {/* Search and filter */}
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
              placeholder="Search product, seller, or category..."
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
            <option value="all">All Products</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="archived">Archived</option>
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
            onClick={() => loadProducts()}
            className="font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Product table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-4">
          <div>
            <h2 className="font-semibold text-gray-900">
              Product Records
            </h2>

            <p className="mt-1 text-xs text-gray-500">
              {totalProducts} product(s) found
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
              Loading products...
            </p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Package size={40} className="text-gray-300" />

            <h3 className="mt-4 font-semibold text-gray-800">
              No products found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              No products match your current search or filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">
                      Product
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Seller
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Category
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Price
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Status
                    </th>

                    <th className="px-5 py-4 font-semibold">
                      Submission Date
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr
                      key={product.id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.productName}
                              className="h-12 w-12 rounded-lg border border-gray-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
                              <Package
                                size={20}
                                className="text-gray-400"
                              />
                            </div>
                          )}

                          <div className="max-w-[190px]">
                            <p className="truncate text-sm font-semibold text-gray-900">
                              {product.productName}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                              {product.fileType || "Digital product"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <p className="text-sm font-medium text-gray-800">
                          {product.seller.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {product.seller.email || "No email"}
                        </p>
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {product.category}
                      </td>

                      <td className="px-5 py-4">
                        <div className="text-sm font-semibold text-gray-900">
                          {formatPrice(product.displayPrice)}
                        </div>

                        {product.discountPrice !== null &&
                          product.discountPrice <
                            product.regularPrice && (
                            <div className="mt-1 text-xs text-gray-400 line-through">
                              {formatPrice(product.regularPrice)}
                            </div>
                          )}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={product.status} />
                      </td>

                      <td className="px-5 py-4 text-sm text-gray-600">
                        {formatDate(product.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        {renderActions(product)}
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

      {/* Product details modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Product Details
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Review product information and manage its status.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedProduct(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex flex-col gap-4 sm:flex-row">
                {selectedProduct.thumbnail && (
                  <img
                    src={selectedProduct.thumbnail}
                    alt={selectedProduct.productName}
                    className="h-40 w-full rounded-xl border border-gray-200 object-cover sm:w-48"
                  />
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={selectedProduct.status} />
                  </div>

                  <h3 className="mt-3 text-xl font-bold text-gray-900">
                    {selectedProduct.productName}
                  </h3>

                  <p className="mt-2 text-sm text-gray-500">
                    {selectedProduct.category}
                  </p>

                  <p className="mt-3 text-lg font-bold text-green-700">
                    {formatPrice(selectedProduct.displayPrice)}
                  </p>

                  {selectedProduct.discountPrice !== null &&
                    selectedProduct.discountPrice <
                      selectedProduct.regularPrice && (
                      <p className="text-sm text-gray-400 line-through">
                        {formatPrice(selectedProduct.regularPrice)}
                      </p>
                    )}
                </div>
              </div>

              {selectedProduct.previewImages.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Preview Images
                  </h3>

                  <div className="mt-3 flex flex-wrap gap-3">
                    {selectedProduct.previewImages.map(
                      (image, index) => (
                        <img
                          key={`${image}-${index}`}
                          src={image}
                          alt={`Product preview ${index + 1}`}
                          className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
                        />
                      )
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-gray-500">Seller</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedProduct.seller.name}
                  </p>

                  <p className="mt-1 break-all text-xs text-gray-500">
                    {selectedProduct.seller.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">
                    Submission Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {formatDate(selectedProduct.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">File Type</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedProduct.fileType || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-gray-500">File Size</p>

                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    {selectedProduct.fileSize
                      ? `${selectedProduct.fileSize} MB`
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-100 pt-5">
                <h3 className="text-sm font-semibold text-gray-900">
                  Short Description
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                  {selectedProduct.shortDescription || "No description."}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-semibold text-gray-900">
                  Full Description
                </h3>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                  {selectedProduct.fullDescription || "No description."}
                </p>
              </div>

              {selectedProduct.tags.length > 0 && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-900">
                    Tags
                  </h3>

                  <div className="mt-2 flex flex-wrap gap-2">
                    {selectedProduct.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-600"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {selectedProduct.rejectionReason && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-4">
                  <h3 className="text-sm font-semibold text-red-800">
                    Rejection Reason
                  </h3>

                  <p className="mt-2 whitespace-pre-wrap text-sm text-red-700">
                    {selectedProduct.rejectionReason}
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:flex-wrap sm:justify-end">
                {selectedProduct.status === "pending" && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        openRejectDialog(selectedProduct)
                      }
                      disabled={actionLoading}
                      className="rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      Reject Product
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        handleApprove(selectedProduct)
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
                      Approve Product
                    </button>
                  </>
                )}

                {selectedProduct.status !== "archived" && (
                  <button
                    type="button"
                    onClick={() =>
                      handleArchive(selectedProduct)
                    }
                    disabled={actionLoading}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  >
                    <Archive size={16} />
                    Archive
                  </button>
                )}

                <button
                  type="button"
                  onClick={() =>
                    handleDelete(selectedProduct)
                  }
                  disabled={actionLoading}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  <Trash2 size={16} />
                  Delete Permanently
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reject product modal */}
      {rejectingProduct && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  Reject Product
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  {rejectingProduct.productName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRejectingProduct(null)}
                disabled={actionLoading}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div>
                <label
                  htmlFor="productRejectionReason"
                  className="mb-2 block text-sm font-semibold text-gray-700"
                >
                  Rejection Reason
                </label>

                <textarea
                  id="productRejectionReason"
                  rows={5}
                  maxLength={1000}
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Explain why this product is being rejected..."
                  className="w-full resize-y rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
                />

                <p className="mt-1 text-right text-xs text-gray-400">
                  {rejectionReason.length}/1000
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setRejectingProduct(null)}
                  disabled={actionLoading}
                  className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleReject}
                  disabled={
                    actionLoading || !rejectionReason.trim()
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