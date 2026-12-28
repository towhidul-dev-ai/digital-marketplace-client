
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { sellerApi } from "@/lib/seller-api";

import type {
  CreateSellerProductInput,
  SellerCategory,
  SellerProduct,
} from "@/types/seller-product";

const FALLBACK_CATEGORIES = [
  "Graphics & Design",
  "Website Templates",
  "UI/UX Design",
  "Fonts & Typography",
  "Audio & Music",
  "Video & Animation",
  "Software & Applications",
  "Documents & E-books",
  "Photography",
  "Other",
];

const FILE_TYPES = [
  "pdf", "zip", "rar", "psd", "ai", "fig", "sketch", "xd",
  "doc", "docx", "ppt", "pptx", "xls", "xlsx", "epub",
  "mp3", "mp4", "png", "jpg", "jpeg", "svg", "json",
  "html", "css", "js", "ts",
];

interface ProductForm {
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string;
  digitalFileUrl: string;
  regularPrice: string;
  discountPrice: string;
  tags: string;
  fileType: string;
  fileSize: string;
}

const EMPTY_FORM: ProductForm = {
  productName: "",
  category: "",
  shortDescription: "",
  fullDescription: "",
  thumbnail: "",
  previewImages: "",
  digitalFileUrl: "",
  regularPrice: "",
  discountPrice: "",
  tags: "",
  fileType: "pdf",
  fileSize: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/10";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

function getProductForm(product: SellerProduct): ProductForm {
  return {
    productName: product.productName,
    category: product.category,
    shortDescription: product.shortDescription,
    fullDescription: product.fullDescription,
    thumbnail: product.thumbnail,
    previewImages: product.previewImages.join(", "),
    digitalFileUrl: product.digitalFileUrl,
    regularPrice: String(product.regularPrice),
    discountPrice:
      product.discountPrice === null
        ? ""
        : String(product.discountPrice),
    tags: product.tags.join(", "),
    fileType: product.fileType,
    fileSize: String(product.fileSize),
  };
}

function getStatusClass(status: SellerProduct["status"]): string {
  switch (status) {
    case "approved":
      return "bg-green-100 text-green-800";
    case "rejected":
      return "bg-red-100 text-red-800";
    case "pending":
      return "bg-amber-100 text-amber-800";
    case "archived":
      return "bg-gray-100 text-gray-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "—";
  }

  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatPrice(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : "0.00";
}

function ProductDetailsModal({
  product,
  onClose,
}: {
  product: SellerProduct;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="text-lg font-bold text-gray-900">
            Product Details
          </h2>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[75vh] space-y-5 overflow-y-auto p-5">
          <div className="overflow-hidden rounded-xl border">
            <img
              src={product.thumbnail}
              alt={product.productName}
              className="max-h-64 w-full object-cover"
            />
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-xl font-bold text-gray-900">
                {product.productName}
              </h3>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
                  product.status
                )}`}
              >
                {product.status}
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-500">
              {product.category}
            </p>
          </div>

          {product.status === "rejected" && product.rejectionReason && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <div className="flex items-center gap-2 font-semibold text-red-800">
                <AlertCircle size={17} />
                Admin rejection reason
              </div>

              <p className="mt-2 whitespace-pre-wrap text-sm text-red-700">
                {product.rejectionReason}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Regular Price</p>
              <p className="mt-1 font-bold text-gray-900">
                {formatPrice(product.regularPrice)}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Discount Price</p>
              <p className="mt-1 font-bold text-gray-900">
                {product.discountPrice === null
                  ? "No discount"
                  : formatPrice(product.discountPrice)}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Sales</p>
              <p className="mt-1 font-bold text-gray-900">
                {product.sales}
              </p>
            </div>

            <div className="rounded-lg bg-gray-50 p-4">
              <p className="text-xs text-gray-500">Rating</p>
              <p className="mt-1 font-bold text-gray-900">
                {product.rating > 0
                  ? `${product.rating.toFixed(1)} / 5`
                  : "No ratings"}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900">
              Short Description
            </h4>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {product.shortDescription}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900">
              Full Description
            </h4>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-gray-600">
              {product.fullDescription}
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900">Product File</h4>
            <p className="mt-1 break-all text-sm text-gray-600">
              {product.digitalFileUrl}
            </p>
            <p className="mt-1 text-xs text-gray-500">
              {product.fileType.toUpperCase()} · {product.fileSize} MB
            </p>
          </div>

          {product.previewImages.length > 0 && (
            <div>
              <h4 className="mb-2 font-semibold text-gray-900">
                Preview Images
              </h4>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {product.previewImages.map((image, index) => (
                  <img
                    key={`${image}-${index}`}
                    src={image}
                    alt={`Preview ${index + 1}`}
                    className="h-28 w-full rounded-lg border object-cover"
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <h4 className="font-semibold text-gray-900">Tags</h4>
            <div className="mt-2 flex flex-wrap gap-2">
              {product.tags.length > 0 ? (
                product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs text-gray-700"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-sm text-gray-400">No tags</span>
              )}
            </div>
          </div>

          <div className="border-t pt-4 text-xs text-gray-500">
            Created: {formatDate(product.createdAt)}
            <br />
            Last updated: {formatDate(product.updatedAt)}
          </div>
        </div>

        <div className="flex justify-end border-t p-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-gray-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

function EditProductModal({
  product,
  onClose,
  onSave,
  saving,
}: {
  product: SellerProduct;
  onClose: () => void;
  onSave: (payload: CreateSellerProductInput) => Promise<void>;
  saving: boolean;
}) {
  const [form, setForm] = useState<ProductForm>(() =>
    getProductForm(product)
  );

  const [categories, setCategories] = useState<string[]>(
    FALLBACK_CATEGORIES
  );

  useEffect(() => {
    let active = true;

    sellerApi
      .getCategories()
      .then((response) => {
        if (active && response.success && response.categories.length > 0) {
          setCategories(response.categories.map((category) => category.name));
        }
      })
      .catch(() => {
        // Use predefined fallback categories if the request fails.
      });

    return () => {
      active = false;
    };
  }, []);

  function updateField<K extends keyof ProductForm>(
    field: K,
    value: ProductForm[K]
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (form.productName.trim().length < 3) {
      toast.error("Product name must contain at least 3 characters.");
      return;
    }

    if (!categories.includes(form.category)) {
      toast.error("Please select a valid category.");
      return;
    }

    if (
      form.shortDescription.trim().length < 10 ||
      form.shortDescription.trim().length > 300
    ) {
      toast.error("Short description must contain 10–300 characters.");
      return;
    }

    if (form.fullDescription.trim().length < 20) {
      toast.error("Full description must contain at least 20 characters.");
      return;
    }

    const isValidUrl = (value: string) => {
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    };

    if (!isValidUrl(form.thumbnail.trim())) {
      toast.error("Please provide a valid thumbnail URL.");
      return;
    }

    if (!isValidUrl(form.digitalFileUrl.trim())) {
      toast.error("Please provide a valid digital product URL.");
      return;
    }

    const previewImages = form.previewImages
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    if (previewImages.length > 5 || !previewImages.every(isValidUrl)) {
      toast.error("Please check your preview image URLs. Maximum 5 images.");
      return;
    }

    const regularPrice = Number(form.regularPrice);
    const discountPrice =
      form.discountPrice.trim() === ""
        ? null
        : Number(form.discountPrice);
    const fileSize = Number(form.fileSize);

    if (!Number.isFinite(regularPrice) || regularPrice < 0) {
      toast.error("Please enter a valid regular price.");
      return;
    }

    if (
      discountPrice !== null &&
      (
        !Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice >= regularPrice
      )
    ) {
      toast.error("Discount price must be lower than regular price.");
      return;
    }

    if (!Number.isFinite(fileSize) || fileSize <= 0 || fileSize > 5000) {
      toast.error("File size must be greater than 0 and at most 5000 MB.");
      return;
    }

    if (!FILE_TYPES.includes(form.fileType)) {
      toast.error("Please select a valid file type.");
      return;
    }

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length > 15) {
      toast.error("You can add a maximum of 15 tags.");
      return;
    }

    await onSave({
      productName: form.productName.trim(),
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnail: form.thumbnail.trim(),
      previewImages,
      digitalFileUrl: form.digitalFileUrl.trim(),
      regularPrice,
      discountPrice,
      tags,
      fileType: form.fileType,
      fileSize,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
      <div className="my-8 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Update Product
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              Important changes to approved or rejected products require
              admin re-approval.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
            aria-label="Close edit form"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
            <div>
              <label className={labelClass}>Product Name *</label>
              <input
                className={inputClass}
                value={form.productName}
                onChange={(event) =>
                  updateField("productName", event.target.value)
                }
                maxLength={150}
                required
              />
            </div>

            <div>
              <label className={labelClass}>Category *</label>
              <select
                className={inputClass}
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                required
              >
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Short Description *</label>
              <textarea
                className={inputClass}
                rows={3}
                maxLength={300}
                value={form.shortDescription}
                onChange={(event) =>
                  updateField("shortDescription", event.target.value)
                }
                required
              />
            </div>

            <div>
              <label className={labelClass}>Full Description *</label>
              <textarea
                className={inputClass}
                rows={5}
                value={form.fullDescription}
                onChange={(event) =>
                  updateField("fullDescription", event.target.value)
                }
                required
              />
            </div>

            <div>
              <label className={labelClass}>Thumbnail Image URL *</label>
              <input
                type="url"
                className={inputClass}
                value={form.thumbnail}
                onChange={(event) =>
                  updateField("thumbnail", event.target.value)
                }
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Preview Image URLs (comma separated)
              </label>
              <textarea
                className={inputClass}
                rows={3}
                value={form.previewImages}
                onChange={(event) =>
                  updateField("previewImages", event.target.value)
                }
                placeholder="https://example.com/one.jpg, https://example.com/two.jpg"
              />
            </div>

            <div>
              <label className={labelClass}>
                Digital Product Download URL *
              </label>
              <input
                type="url"
                className={inputClass}
                value={form.digitalFileUrl}
                onChange={(event) =>
                  updateField("digitalFileUrl", event.target.value)
                }
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Regular Price *</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={form.regularPrice}
                  onChange={(event) =>
                    updateField("regularPrice", event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>Discount Price</label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  className={inputClass}
                  value={form.discountPrice}
                  onChange={(event) =>
                    updateField("discountPrice", event.target.value)
                  }
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Tags (comma separated)</label>
              <input
                className={inputClass}
                value={form.tags}
                onChange={(event) =>
                  updateField("tags", event.target.value)
                }
                placeholder="design, template, premium"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>File Type *</label>
                <select
                  className={inputClass}
                  value={form.fileType}
                  onChange={(event) =>
                    updateField("fileType", event.target.value)
                  }
                  required
                >
                  {FILE_TYPES.map((type) => (
                    <option key={type} value={type}>
                      .{type.toUpperCase()}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={labelClass}>File Size (MB) *</label>
                <input
                  type="number"
                  min="0.01"
                  max="5000"
                  step="0.01"
                  className={inputClass}
                  value={form.fileSize}
                  onChange={(event) =>
                    updateField("fileSize", event.target.value)
                  }
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t p-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-900 disabled:opacity-60"
            >
              {saving && <Loader2 size={16} className="animate-spin" />}
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<SellerProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [selectedProduct, setSelectedProduct] =
    useState<SellerProduct | null>(null);

  const [editingProduct, setEditingProduct] =
    useState<SellerProduct | null>(null);

  const [saving, setSaving] = useState(false);
  const [archivingId, setArchivingId] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await sellerApi.getProducts();

      if (!response.success) {
        throw new Error("Unable to load products.");
      }

      setProducts(response.products);
    } catch (loadError) {
      const message =
        loadError instanceof Error
          ? loadError.message
          : "Unable to load your products.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const filteredProducts = products.filter((product) => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return true;

    return (
      product.productName.toLowerCase().includes(searchValue) ||
      product.category.toLowerCase().includes(searchValue) ||
      product.status.toLowerCase().includes(searchValue)
    );
  });

  async function handleUpdate(payload: CreateSellerProductInput) {
    if (!editingProduct) return;

    try {
      setSaving(true);

      const response = await sellerApi.updateProduct(
        editingProduct.id,
        payload
      );

      toast.success(response.message || "Product updated successfully.");

      setEditingProduct(null);
      await loadProducts();
    } catch (updateError) {
      toast.error(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update product."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleArchive(product: SellerProduct) {
    const confirmed = window.confirm(
      `Are you sure you want to archive "${product.productName}"?`
    );

    if (!confirmed) return;

    try {
      setArchivingId(product.id);

      const response = await sellerApi.archiveProduct(product.id);

      toast.success(response.message || "Product archived successfully.");

      if (selectedProduct?.id === product.id) {
        setSelectedProduct(null);
      }

      if (editingProduct?.id === product.id) {
        setEditingProduct(null);
      }

      await loadProducts();
    } catch (archiveError) {
      toast.error(
        archiveError instanceof Error
          ? archiveError.message
          : "Failed to archive product."
      );
    } finally {
      setArchivingId(null);
    }
  }

  const totalProducts = products.length;
  const pendingProducts = products.filter(
    (product) => product.status === "pending"
  ).length;
  const approvedProducts = products.filter(
    (product) => product.status === "approved"
  ).length;
  const rejectedProducts = products.filter(
    (product) => product.status === "rejected"
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage, update, and track your digital products.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadProducts()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            href="/dashboard/seller/products/add"
            className="inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
          >
            <Plus size={17} />
            Add Product
          </Link>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Total Products</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {totalProducts}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Approved</p>
          <p className="mt-2 text-2xl font-bold text-green-700">
            {approvedProducts}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Pending</p>
          <p className="mt-2 text-2xl font-bold text-amber-600">
            {pendingProducts}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
          <p className="text-sm text-gray-500">Rejected</p>
          <p className="mt-2 text-2xl font-bold text-red-600">
            {rejectedProducts}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by product, category, or status..."
          className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-green-700 focus:ring-2 focus:ring-green-700/10"
        />
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-gray-500">
            <Loader2 size={20} className="animate-spin" />
            Loading your products...
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 p-6 text-center">
            <AlertCircle size={30} className="text-red-500" />
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center p-6 text-center">
            <div className="rounded-full bg-gray-100 p-4">
              <Archive size={26} className="text-gray-500" />
            </div>

            <h3 className="mt-4 font-semibold text-gray-900">
              {search ? "No matching products" : "No products yet"}
            </h3>

            <p className="mt-1 max-w-sm text-sm text-gray-500">
              {search
                ? "Try another search term."
                : "You have not submitted any products yet. Add your first digital product to get started."}
            </p>

            {!search && (
              <Link
                href="/dashboard/seller/products/add"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-green-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-900"
              >
                <Plus size={16} />
                Add Product
              </Link>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="border-b bg-gray-50">
                <tr>
                  <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Product
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Category
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Price
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Sales
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Rating
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Status
                  </th>
                  <th className="px-4 py-4 text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Created
                  </th>
                  <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredProducts.map((product) => (
                  <tr
                    key={product.id}
                    className="transition hover:bg-gray-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex min-w-56 items-center gap-3">
                        <img
                          src={product.thumbnail}
                          alt={product.productName}
                          className="h-12 w-14 rounded-lg border object-cover"
                        />

                        <div className="min-w-0">
                          <p className="max-w-52 truncate text-sm font-semibold text-gray-900">
                            {product.productName}
                          </p>

                          {product.status === "rejected" && (
                            <p className="mt-1 text-xs font-medium text-red-600">
                              Rejected by admin
                            </p>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-600">
                      {product.category}
                    </td>

                    <td className="px-4 py-4">
                      <div className="text-sm font-semibold text-gray-900">
                        {formatPrice(
                          product.discountPrice ?? product.regularPrice
                        )}
                      </div>

                      {product.discountPrice !== null && (
                        <div className="text-xs text-gray-400 line-through">
                          {formatPrice(product.regularPrice)}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {product.sales}
                    </td>

                    <td className="px-4 py-4 text-sm text-gray-700">
                      {product.rating > 0
                        ? `${product.rating.toFixed(1)} / 5`
                        : "—"}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
                          product.status
                        )}`}
                      >
                        {product.status}
                      </span>

                      {product.status === "rejected" &&
                        product.rejectionReason && (
                          <button
                            type="button"
                            onClick={() => setSelectedProduct(product)}
                            className="mt-1 block text-xs font-medium text-red-600 underline"
                          >
                            View reason
                          </button>
                        )}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-gray-600">
                      {formatDate(product.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          title="View details"
                          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"
                        >
                          <Eye size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => setEditingProduct(product)}
                          title="Edit product"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleArchive(product)}
                          disabled={archivingId === product.id}
                          title="Archive product"
                          className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                        >
                          {archivingId === product.id ? (
                            <Loader2 size={17} className="animate-spin" />
                          ) : (
                            <Archive size={17} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Showing {filteredProducts.length} of {products.length} products.
        Archived products are not shown here.
      </p>

      {selectedProduct && (
        <ProductDetailsModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}

      {editingProduct && (
        <EditProductModal
          product={editingProduct}
          onClose={() => setEditingProduct(null)}
          onSave={handleUpdate}
          saving={saving}
        />
      )}
    </div>
  );
}
