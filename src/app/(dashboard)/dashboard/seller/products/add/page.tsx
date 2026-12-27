"use client";

import {
  useEffect,
  useState,
  type FormEvent,
} from "react";

import Link from "next/link";
import {
  ArrowLeft,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
} from "lucide-react";

import { toast } from "sonner";

import {
  createSellerProduct,
  getSellerCategories,
} from "@/lib/seller-product-api";

import type {
  CreateSellerProductInput,
  SellerCategory,
} from "@/types/seller-product";

const FILE_TYPES = [
  "pdf",
  "zip",
  "rar",
  "psd",
  "ai",
  "fig",
  "sketch",
  "xd",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "epub",
  "mp3",
  "mp4",
  "png",
  "jpg",
  "jpeg",
  "svg",
  "json",
  "html",
  "css",
  "js",
  "ts",
];

interface ProductForm {
  productName: string;
  category: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  previewImages: string[];
  digitalFileUrl: string;
  regularPrice: string;
  discountPrice: string;
  tags: string;
  fileType: string;
  fileSize: string;
}

const INITIAL_FORM: ProductForm = {
  productName: "",
  category: "",
  shortDescription: "",
  fullDescription: "",
  thumbnail: "",
  previewImages: [""],
  digitalFileUrl: "",
  regularPrice: "",
  discountPrice: "",
  tags: "",
  fileType: "pdf",
  fileSize: "",
};

const inputClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-green-700 focus:ring-2 focus:ring-green-700/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function AddSellerProductPage() {
  const [form, setForm] = useState<ProductForm>(INITIAL_FORM);

  const [categories, setCategories] = useState<SellerCategory[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [categoryError, setCategoryError] = useState("");

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadCategories() {
      try {
        setLoadingCategories(true);
        setCategoryError("");

        const response = await getSellerCategories();

        if (!active) return;

        if (!response.success || !Array.isArray(response.categories)) {
          throw new Error(
            response.message || "Unable to load product categories."
          );
        }

        setCategories(response.categories);
      } catch (error) {
        if (!active) return;

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load product categories.";

        setCategoryError(message);
      } finally {
        if (active) {
          setLoadingCategories(false);
        }
      }
    }

    loadCategories();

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

  function updatePreviewImage(index: number, value: string) {
    setForm((previous) => ({
      ...previous,
      previewImages: previous.previewImages.map((image, imageIndex) =>
        imageIndex === index ? value : image
      ),
    }));
  }

  function addPreviewImage() {
    if (form.previewImages.length >= 5) {
      toast.error("You can add a maximum of 5 preview images.");
      return;
    }

    setForm((previous) => ({
      ...previous,
      previewImages: [...previous.previewImages, ""],
    }));
  }

  function removePreviewImage(index: number) {
    setForm((previous) => ({
      ...previous,
      previewImages: previous.previewImages.filter(
        (_, imageIndex) => imageIndex !== index
      ),
    }));
  }

  function isValidUrl(value: string): boolean {
    try {
      const url = new URL(value);

      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  }

  function validateForm(): boolean {
    if (form.productName.trim().length < 3) {
      toast.error("Product name must contain at least 3 characters.");
      return false;
    }

    if (!form.category) {
      toast.error("Please select a product category.");
      return false;
    }

    if (form.shortDescription.trim().length < 10) {
      toast.error("Short description must contain at least 10 characters.");
      return false;
    }

    if (form.shortDescription.trim().length > 300) {
      toast.error("Short description cannot exceed 300 characters.");
      return false;
    }

    if (form.fullDescription.trim().length < 20) {
      toast.error("Full description must contain at least 20 characters.");
      return false;
    }

    if (!isValidUrl(form.thumbnail.trim())) {
      toast.error("Please enter a valid thumbnail image URL.");
      return false;
    }

    const previews = form.previewImages
      .map((image) => image.trim())
      .filter(Boolean);

    if (!previews.every(isValidUrl)) {
      toast.error("Please check your preview image URLs.");
      return false;
    }

    if (!isValidUrl(form.digitalFileUrl.trim())) {
      toast.error("Please enter a valid digital product URL.");
      return false;
    }

    const regularPrice = Number(form.regularPrice);

    if (!Number.isFinite(regularPrice) || regularPrice < 0) {
      toast.error("Please enter a valid regular price.");
      return false;
    }

    if (form.discountPrice.trim() !== "") {
      const discountPrice = Number(form.discountPrice);

      if (
        !Number.isFinite(discountPrice) ||
        discountPrice < 0 ||
        discountPrice >= regularPrice
      ) {
        toast.error(
          "Discount price must be lower than the regular price."
        );
        return false;
      }
    }

    const fileSize = Number(form.fileSize);

    if (
      !Number.isFinite(fileSize) ||
      fileSize <= 0 ||
      fileSize > 5000
    ) {
      toast.error("File size must be between 0 and 5000 MB.");
      return false;
    }

    const tags = form.tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    if (tags.length > 15) {
      toast.error("You can add a maximum of 15 tags.");
      return false;
    }

    return true;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!validateForm()) return;

    const payload: CreateSellerProductInput = {
      productName: form.productName.trim(),
      category: form.category,
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      thumbnail: form.thumbnail.trim(),
      previewImages: form.previewImages
        .map((image) => image.trim())
        .filter(Boolean),
      digitalFileUrl: form.digitalFileUrl.trim(),
      regularPrice: Number(form.regularPrice),
      discountPrice:
        form.discountPrice.trim() === ""
          ? null
          : Number(form.discountPrice),
      tags: form.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      fileType: form.fileType,
      fileSize: Number(form.fileSize),
    };

    try {
      setSubmitting(true);

      const response = await createSellerProduct(payload);

      if (!response.success) {
        throw new Error(response.message || "Product submission failed.");
      }

      toast.success(
        response.message || "Product submitted for admin approval."
      );

      setForm(INITIAL_FORM);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to submit product."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            href="/dashboard/seller/products"
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Back to products
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Add New Product
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Submit your digital product for admin review.
          </p>
        </div>

        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-800">
          Pending admin approval
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic information */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Basic Information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the basic details of your digital product.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Product Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                value={form.productName}
                onChange={(event) =>
                  updateField("productName", event.target.value)
                }
                placeholder="Enter your product name"
                maxLength={150}
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Category <span className="text-red-500">*</span>
              </label>

              <select
                value={form.category}
                onChange={(event) =>
                  updateField("category", event.target.value)
                }
                className={inputClass}
                disabled={loadingCategories}
                required
              >
                <option value="">
                  {loadingCategories
                    ? "Loading categories..."
                    : "Select a category"}
                </option>

                {categories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              {loadingCategories && (
                <p className="mt-2 flex items-center gap-2 text-xs text-gray-500">
                  <Loader2 size={14} className="animate-spin" />
                  Loading categories...
                </p>
              )}

              {categoryError && (
                <div className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {categoryError}

                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        setLoadingCategories(true);
                        setCategoryError("");

                        const response = await getSellerCategories();

                        if (!response.success) {
                          throw new Error(
                            response.message || "Unable to load categories."
                          );
                        }

                        setCategories(response.categories);
                      } catch (error) {
                        setCategoryError(
                          error instanceof Error
                            ? error.message
                            : "Unable to load categories."
                        );
                      } finally {
                        setLoadingCategories(false);
                      }
                    }}
                    className="ml-2 font-semibold underline"
                  >
                    Retry
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className={labelClass}>
                Short Description <span className="text-red-500">*</span>
              </label>

              <textarea
                value={form.shortDescription}
                onChange={(event) =>
                  updateField("shortDescription", event.target.value)
                }
                placeholder="Write a short description of your product"
                rows={3}
                maxLength={300}
                className={inputClass}
                required
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {form.shortDescription.length}/300
              </p>
            </div>

            <div>
              <label className={labelClass}>
                Full Description <span className="text-red-500">*</span>
              </label>

              <textarea
                value={form.fullDescription}
                onChange={(event) =>
                  updateField("fullDescription", event.target.value)
                }
                placeholder="Describe your product in detail..."
                rows={7}
                className={inputClass}
                required
              />
            </div>
          </div>
        </section>

        {/* Images */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Product Images
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Provide publicly accessible image URLs.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Thumbnail Image URL <span className="text-red-500">*</span>
              </label>

              <input
                type="url"
                value={form.thumbnail}
                onChange={(event) =>
                  updateField("thumbnail", event.target.value)
                }
                placeholder="https://example.com/thumbnail.jpg"
                className={inputClass}
                required
              />

              {form.thumbnail && isValidUrl(form.thumbnail) && (
                <div className="mt-3 overflow-hidden rounded-lg border border-gray-200">
                  <img
                    src={form.thumbnail}
                    alt="Product thumbnail preview"
                    className="h-48 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <label className="text-sm font-semibold text-gray-700">
                  Preview Image URLs
                </label>

                <button
                  type="button"
                  onClick={addPreviewImage}
                  disabled={form.previewImages.length >= 5}
                  className="inline-flex items-center gap-2 rounded-lg border border-green-700 px-3 py-2 text-sm font-semibold text-green-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Plus size={15} />
                  Add Image
                </button>
              </div>

              <div className="space-y-3">
                {form.previewImages.map((image, index) => (
                  <div key={index} className="flex items-center gap-2">
                    <input
                      type="url"
                      value={image}
                      onChange={(event) =>
                        updatePreviewImage(index, event.target.value)
                      }
                      placeholder="https://example.com/preview.jpg"
                      className={inputClass}
                    />

                    <button
                      type="button"
                      onClick={() => removePreviewImage(index)}
                      disabled={form.previewImages.length === 1}
                      className="rounded-lg border border-red-200 p-3 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                      aria-label="Remove preview image"
                    >
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>

              <p className="mt-2 text-xs text-gray-400">
                You can add up to 5 preview images.
              </p>
            </div>
          </div>
        </section>

        {/* Digital file */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Digital Product File
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Enter the URL where your digital product is hosted.
            </p>
          </div>

          <div className="space-y-5">
            <div>
              <label className={labelClass}>
                Digital Product Download URL{" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                type="url"
                value={form.digitalFileUrl}
                onChange={(event) =>
                  updateField("digitalFileUrl", event.target.value)
                }
                placeholder="https://example.com/product.zip"
                className={inputClass}
                required
              />

              <p className="mt-2 text-xs text-gray-500">
                Use a URL that points to your hosted product file.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  File Type <span className="text-red-500">*</span>
                </label>

                <select
                  value={form.fileType}
                  onChange={(event) =>
                    updateField("fileType", event.target.value)
                  }
                  className={inputClass}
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
                <label className={labelClass}>
                  File Size (MB) <span className="text-red-500">*</span>
                </label>

                <input
                  type="number"
                  min="0.01"
                  max="5000"
                  step="0.01"
                  value={form.fileSize}
                  onChange={(event) =>
                    updateField("fileSize", event.target.value)
                  }
                  placeholder="Example: 25"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900">
              Pricing
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Set your product price and optional discount.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Regular Price <span className="text-red-500">*</span>
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.regularPrice}
                onChange={(event) =>
                  updateField("regularPrice", event.target.value)
                }
                placeholder="Example: 100"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Discount Price
                <span className="ml-2 font-normal text-gray-400">
                  (Optional)
                </span>
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.discountPrice}
                onChange={(event) =>
                  updateField("discountPrice", event.target.value)
                }
                placeholder="Example: 80"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Tags */}
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-gray-900">
              Product Tags
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Add keywords separated by commas.
            </p>
          </div>

          <input
            type="text"
            value={form.tags}
            onChange={(event) => updateField("tags", event.target.value)}
            placeholder="Example: design, template, premium, modern"
            className={inputClass}
          />
        </section>

        {/* Approval information */}
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-start gap-3">
            <ImagePlus className="mt-0.5 text-amber-700" size={20} />

            <div>
              <h3 className="font-semibold text-amber-900">
                Admin approval required
              </h3>

              <p className="mt-1 text-sm leading-6 text-amber-800">
                After submission, your product will have Pending status.
                It will become publicly available only after an admin
                approves it.
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex flex-wrap justify-end gap-3">
          <Link
            href="/dashboard/seller/products"
            className="rounded-lg border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={submitting || loadingCategories || !!categoryError}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Product"
            )}
          </button>
        </div>
      </form>
    </div>
  );
}