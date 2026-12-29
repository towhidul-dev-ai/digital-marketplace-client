"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  PackageOpen,
  RefreshCw,
  Star,
} from "lucide-react";
import { toast } from "sonner";

import { featuredProductsApi } from "@/lib/featured-products-api";
import type { FeaturedProduct } from "@/types/featured-product";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

function ProductSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white">
      <div className="aspect-[4/3] animate-pulse bg-[#EEF2EF]" />

      <div className="space-y-4 p-5">
        <div className="h-3 w-24 animate-pulse rounded bg-[#EEF2EF]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#EEF2EF]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#EEF2EF]" />

        <div className="flex items-center justify-between">
          <div className="h-5 w-20 animate-pulse rounded bg-[#EEF2EF]" />
          <div className="h-8 w-24 animate-pulse rounded-lg bg-[#EEF2EF]" />
        </div>
      </div>
    </div>
  );
}

function ProductCard({
  product,
}: {
  product: FeaturedProduct;
}) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  const displayPrice = hasDiscount
    ? product.discountPrice!
    : product.regularPrice;

  return (
    <article className="group overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B8C9BD] hover:shadow-xl hover:shadow-[#394740]/10">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F0F3F0]"
        aria-label={`View ${product.productName}`}
      >
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.productName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            unoptimized
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PackageOpen
              size={42}
              className="text-[#9AA99E]"
            />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#394740] shadow-sm">
          {product.category}
        </span>

        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-full bg-[#394740] px-3 py-1.5 text-xs font-semibold text-white">
            Sale
          </span>
        )}
      </Link>

      <div className="p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <span className="truncate text-xs font-medium text-[#7895A8]">
            {product.category}
          </span>

          <div className="flex shrink-0 items-center gap-1 text-sm">
            <Star
              size={14}
              className="fill-[#E6AD43] text-[#E6AD43]"
            />
            <span className="font-semibold text-[#394740]">
              {product.averageRating > 0
                ? product.averageRating.toFixed(1)
                : "New"}
            </span>
            {product.totalReviews > 0 && (
              <span className="text-xs text-[#89938C]">
                ({product.totalReviews})
              </span>
            )}
          </div>
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="line-clamp-1 text-lg font-bold text-[#394740] transition-colors group-hover:text-[#607E6A]">
            {product.productName}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#77837A]">
          {product.shortDescription || "Explore this digital product."}
        </p>

        <div className="mt-4 flex items-center gap-2">
          {product.sellerImage ? (
            <Image
              src={product.sellerImage}
              alt={product.sellerName}
              width={28}
              height={28}
              className="h-7 w-7 rounded-full object-cover"
              unoptimized
            />
          ) : (
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8EEE9] text-xs font-bold text-[#607E6A]">
              {product.sellerName.charAt(0).toUpperCase()}
            </div>
          )}

          <span className="truncate text-sm text-[#77837A]">
            By{" "}
            <span className="font-semibold text-[#394740]">
              {product.sellerName}
            </span>
          </span>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#EDF0ED] pt-4">
          <div className="min-w-0">
            <p className="text-lg font-bold text-[#394740]">
              {formatPrice(displayPrice)}
            </p>

            {hasDiscount && (
              <p className="text-xs text-[#89938C] line-through">
                {formatPrice(product.regularPrice)}
              </p>
            )}
          </div>

          <Link
            href={`/products/${product.id}`}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#394740] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
          >
            View Details
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function FeaturedProducts() {
  const [products, setProducts] = useState<FeaturedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await featuredProductsApi.getFeaturedProducts();

        if (active) {
          setProducts(result.products);
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load featured products.";

        if (active) {
          setError(message);
          toast.error(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadProducts();

    return () => {
      active = false;
    };
  }, [retryKey]);

  return (
    <section className="bg-[#F8FAF8] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-9 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-bold uppercase tracking-[0.18em] text-[#7895A8]">
              Handpicked for you
            </span>

            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-[#394740] sm:text-4xl">
              Featured Products
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-6 text-[#77837A] sm:text-base">
              Discover popular digital resources from talented
              creators in our marketplace.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#C9D5CC] px-5 py-3 text-sm font-semibold text-[#394740] transition hover:border-[#607E6A] hover:bg-white"
          >
            Explore All Products
            <ArrowRight size={17} />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-[#E6EBE7] bg-white px-6 py-12 text-center">
            <PackageOpen
              size={38}
              className="mx-auto text-[#9AA99E]"
            />
            <h3 className="mt-4 text-lg font-bold text-[#394740]">
              Unable to load featured products
            </h3>
            <p className="mt-2 text-sm text-[#77837A]">
              {error}
            </p>

            <button
              type="button"
              onClick={() => setRetryKey((value) => value + 1)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white hover:bg-[#607E6A]"
            >
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        ) : products.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C9D5CC] bg-white px-6 py-14 text-center">
            <PackageOpen
              size={42}
              className="mx-auto text-[#9AA99E]"
            />
            <h3 className="mt-4 text-lg font-bold text-[#394740]">
              No featured products yet
            </h3>
            <p className="mt-2 text-sm text-[#77837A]">
              Approved products will appear here when they are
              available.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}