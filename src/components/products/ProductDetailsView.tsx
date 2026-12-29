"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  PackageOpen,
  ShoppingBag,
  Star,
  Tag,
  CalendarDays,
  UserRound,
} from "lucide-react";

import type { PublicProductDetails } from "@/types/featured-product";

interface ProductDetailsViewProps {
  product: PublicProductDetails;
  isAuthenticated: boolean;
  onBuyNow: () => void;
  purchaseLoading?: boolean;
}

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

function formatDate(date: string | null): string {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(parsedDate);
}

export default function ProductDetailsView({
  product,
  isAuthenticated,
  onBuyNow,
  purchaseLoading = false,
}: ProductDetailsViewProps) {
  const images = useMemo(() => {
    return [
      product.thumbnail,
      ...product.previewImages,
    ].filter(
      (image, index, array) =>
        Boolean(image) && array.indexOf(image) === index
    );
  }, [product.thumbnail, product.previewImages]);

  const [selectedImage, setSelectedImage] = useState(
    images[0] || ""
  );

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  const currentPrice = hasDiscount
    ? product.discountPrice!
    : product.regularPrice;

  const discountPercentage =
    hasDiscount && product.regularPrice > 0
      ? Math.round(
          ((product.regularPrice - currentPrice) /
            product.regularPrice) *
            100
        )
      : 0;

  const lastUpdated = product.updatedAt || product.createdAt;

  return (
    <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        {/* Back navigation */}
        <Link
          href="/explore"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
        >
          <ArrowLeft size={17} />
          Back to Explore
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Product gallery */}
          <section aria-label="Product image gallery">
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt={product.productName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <PackageOpen
                    size={60}
                    className="text-[#9AA99E]"
                  />
                </div>
              )}

              {hasDiscount && (
                <span className="absolute left-4 top-4 rounded-full bg-[#394740] px-4 py-2 text-xs font-bold text-white shadow-sm">
                  Save {discountPercentage}%
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === image}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
                      selectedImage === image
                        ? "border-[#607E6A]"
                        : "border-transparent hover:border-[#C9D5CC]"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.productName} preview ${index + 1}`}
                      fill
                      sizes="120px"
                      className="object-cover"
                      unoptimized
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Product information */}
          <section>
            <span className="inline-flex rounded-full bg-[#E8EEE9] px-3 py-1.5 text-xs font-bold text-[#607E6A]">
              {product.category}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#394740] sm:text-4xl">
              {product.productName}
            </h1>

            {/* Rating */}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Star
                  size={18}
                  className="fill-[#E6AD43] text-[#E6AD43]"
                />

                <span className="font-bold text-[#394740]">
                  {product.averageRating > 0
                    ? product.averageRating.toFixed(1)
                    : "New"}
                </span>

                <span className="text-sm text-[#89938C]">
                  ({product.totalReviews} reviews)
                </span>
              </div>
            </div>

            {/* Short description */}
            <p className="mt-6 text-base leading-7 text-[#77837A]">
              {product.shortDescription ||
                "Explore this digital product from PixelMart."}
            </p>

            {/* Pricing and purchase */}
            <div className="mt-7 rounded-2xl border border-[#E6EBE7] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-end gap-3">
                <span className="text-3xl font-extrabold text-[#394740]">
                  {formatPrice(currentPrice)}
                </span>

                {hasDiscount && (
                  <>
                    <span className="pb-1 text-base text-[#89938C] line-through">
                      {formatPrice(product.regularPrice)}
                    </span>

                    <span className="mb-1 rounded-full bg-[#E8EEE9] px-2.5 py-1 text-xs font-bold text-[#607E6A]">
                      {discountPercentage}% OFF
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={onBuyNow}
                disabled={purchaseLoading}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <ShoppingBag size={19} />

                {purchaseLoading
                  ? "Please wait..."
                  : isAuthenticated
                    ? "Buy Now"
                    : "Sign in to Purchase"}
              </button>

              <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-[#89938C]">
                <CheckCircle2 size={14} />

                {isAuthenticated
                  ? "Continue securely to checkout."
                  : "Sign in is required before purchasing."}
              </p>
            </div>

            {/* Seller information */}
            <div className="mt-6 rounded-2xl border border-[#E6EBE7] bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#89938C]">
                Created by
              </p>

              <div className="mt-3 flex items-center gap-3">
                {product.seller.image ? (
                  <Image
                    src={product.seller.image}
                    alt={product.seller.name}
                    width={48}
                    height={48}
                    className="h-12 w-12 rounded-full object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8EEE9] text-[#607E6A]">
                    <UserRound size={22} />
                  </div>
                )}

                <div className="min-w-0">
                  <p className="truncate font-bold text-[#394740]">
                    {product.seller.name}
                  </p>

                  <p className="text-xs text-[#89938C]">
                    PixelMart Creator
                  </p>
                </div>
              </div>
            </div>

            {/* File information */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
                <FileText
                  size={19}
                  className="text-[#607E6A]"
                />

                <p className="mt-2 text-xs text-[#89938C]">
                  File type
                </p>

                <p className="mt-1 break-words font-semibold text-[#394740]">
                  {product.fileType || "Digital"}
                </p>
              </div>

              <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
                <PackageOpen
                  size={19}
                  className="text-[#607E6A]"
                />

                <p className="mt-2 text-xs text-[#89938C]">
                  File size
                </p>

                <p className="mt-1 font-semibold text-[#394740]">
                  {product.fileSize > 0
                    ? `${product.fileSize} MB`
                    : "Not specified"}
                </p>
              </div>
            </div>

            {/* Last updated */}
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E6EBE7] bg-white p-4 text-sm text-[#77837A]">
              <CalendarDays
                size={17}
                className="shrink-0 text-[#607E6A]"
              />

              <span>
                Last updated:{" "}
                <span className="font-semibold text-[#394740]">
                  {formatDate(lastUpdated)}
                </span>
              </span>
            </div>

            {/* Tags */}
            {product.tags.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#394740]">
                  <Tag size={16} />
                  Product tags
                </h2>

                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag, index) => (
                    <span
                      key={`${tag}-${index}`}
                      className="rounded-full border border-[#DCE5DE] bg-white px-3 py-1.5 text-xs text-[#607E6A]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Full description */}
        <section className="mt-14 rounded-2xl border border-[#E6EBE7] bg-white p-6 sm:p-8">
          <h2 className="text-2xl font-extrabold text-[#394740]">
            Product Description
          </h2>

          <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#77837A]">
            {product.fullDescription ||
              product.shortDescription ||
              "No additional description is available."}
          </div>
        </section>
      </div>
    </main>
  );
}