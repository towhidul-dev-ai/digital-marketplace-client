
"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";

import {
  Search,
  PackageOpen,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Eye,
  ShoppingBag,
  Tag,
} from "lucide-react";

import ProductSearch from "@/components/shared/ProductSearch";
import { publicProductsApi } from "@/lib/public-products-api";

import type {
  PublicProduct,
  PublicProductsPagination,
} from "@/types/public-product";

const INITIAL_PAGINATION: PublicProductsPagination = {
  page: 1,
  limit: 12,
  totalProducts: 0,
  totalPages: 0,
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function getProductPrice(product: PublicProduct): number {
  const discountPrice = product.discountPrice;

  if (
    discountPrice !== null &&
    Number.isFinite(discountPrice) &&
    discountPrice >= 0 &&
    discountPrice < product.regularPrice
  ) {
    return discountPrice;
  }

  return product.regularPrice;
}

function ProductCard({
  product,
}: {
  product: PublicProduct;
}) {
  const price = getProductPrice(product);
  const hasDiscount = price < product.regularPrice;

  const detailsUrl = `/products/${encodeURIComponent(product.id)}`;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#E5E9E4] bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#B9CCBD] hover:shadow-[0_14px_35px_rgba(57,71,64,0.09)]">
      {/* Product Image */}
      <Link
        href={detailsUrl}
        aria-label={`View ${product.productName} details`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F1F5F1]"
      >
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={product.productName}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PackageOpen
              size={42}
              strokeWidth={1.3}
              className="text-[#A8BFAE]"
            />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-lg border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-[#607E6A] shadow-sm backdrop-blur-sm">
          {product.category || "Other"}
        </span>

        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-lg bg-[#394740] px-3 py-1.5 text-[10px] font-bold text-white">
            Discount
          </span>
        )}
      </Link>

      {/* Product Information */}
      <div className="flex flex-1 flex-col p-5">
        {/* Creator */}
        <div className="mb-3 flex items-center gap-2">
          {product.creatorImage ? (
            <img
              src={product.creatorImage}
              alt={`${product.creatorName} profile`}
              loading="lazy"
              className="h-6 w-6 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F0E9] text-[10px] font-bold text-[#607E6A]">
              {product.creatorName?.charAt(0).toUpperCase() || "C"}
            </div>
          )}

          <span className="truncate text-xs font-medium text-[#89938C]">
            By {product.creatorName || "Creator"}
          </span>
        </div>

        {/* Name */}
        <Link href={detailsUrl}>
          <h2 className="line-clamp-1 text-base font-bold text-[#394740] transition-colors hover:text-[#607E6A]">
            {product.productName}
          </h2>
        </Link>

        {/* Description */}
        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#89938C]">
          {product.shortDescription ||
            "Explore this digital resource and discover what it offers."}
        </p>

        {/* Tags */}
        {product.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {product.tags.slice(0, 3).map((tag, index) => (
              <span
                key={`${tag}-${index}`}
                className="rounded-md bg-[#F1F5F1] px-2 py-1 text-[10px] font-medium text-[#718077]"
              >
                {tag}
              </span>
            ))}

            {product.tags.length > 3 && (
              <span className="rounded-md bg-[#F1F5F1] px-2 py-1 text-[10px] font-medium text-[#718077]">
                +{product.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Price and File Type */}
        <div className="mt-auto flex items-center justify-between border-t border-[#EDF0ED] pt-4 mt-5">
          <div>
            <p className="text-[10px] font-medium text-[#89938C]">
              Price
            </p>

            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="text-lg font-extrabold text-[#394740]">
                {formatPrice(price)}
              </span>

              {hasDiscount && (
                <span className="text-xs text-[#A0AAA2] line-through">
                  {formatPrice(product.regularPrice)}
                </span>
              )}
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#E8F0E9] px-3 py-2 text-[10px] font-bold uppercase text-[#607E6A]">
            <Tag size={12} />
            {product.fileType || "Digital"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Link
            href={detailsUrl}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-3 py-3 text-xs font-bold text-[#394740] transition hover:border-[#B9CCBD] hover:bg-[#F1F5F1]"
          >
            <Eye size={15} />
            View Details
          </Link>

          <Link
            href={detailsUrl}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#394740] px-3 py-3 text-xs font-bold text-white transition hover:bg-[#607E6A]"
          >
            <ShoppingBag size={15} />
            Buy Now
          </Link>
        </div>
      </div>
    </article>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-[#E5E9E4] bg-white">
      <div className="aspect-[4/3] animate-pulse bg-[#E8F0E9]" />

      <div className="space-y-3 p-5">
        <div className="h-4 w-28 animate-pulse rounded bg-[#E8F0E9]" />
        <div className="h-5 w-3/4 animate-pulse rounded bg-[#E8F0E9]" />
        <div className="h-4 w-full animate-pulse rounded bg-[#E8F0E9]" />
        <div className="h-7 w-24 animate-pulse rounded bg-[#E8F0E9]" />
        <div className="grid grid-cols-2 gap-2">
          <div className="h-11 animate-pulse rounded-xl bg-[#E8F0E9]" />
          <div className="h-11 animate-pulse rounded-xl bg-[#E8F0E9]" />
        </div>
      </div>
    </div>
  );
}

function ExploreProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const search = searchParams.get("search") || "";

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [pagination, setPagination] =
    useState<PublicProductsPagination>(INITIAL_PAGINATION);

  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  useEffect(() => {
    let isActive = true;

    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        setError("");

        const response = await publicProductsApi.getProducts({
          search,
          page: currentPage,
          limit: 12,
        });

        if (!isActive) return;

        setProducts(response.products);
        setPagination(response.pagination);
      } catch (fetchError) {
        if (!isActive) return;

        setProducts([]);
        setError(
          fetchError instanceof Error
            ? fetchError.message
            : "Unable to load products."
        );
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => {
      isActive = false;
    };
  }, [search, currentPage, retryKey]);

  const clearSearch = () => {
    router.push("/explore");
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleRetry = () => {
    setRetryKey((previous) => previous + 1);
  };

  return (
    <main className="min-h-screen bg-[#F8FAF8]">
      {/* Page Header */}
      <section className="border-b border-[#E5E9E4] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#E8F0E9] px-3.5 py-2 text-xs font-semibold text-[#607E6A]">
              <Sparkles size={14} />
              Discover something useful
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-[#394740] sm:text-4xl">
              Explore Digital Products
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#89938C] sm:text-base">
              Find creative resources, professional templates, software,
              and digital tools to support your next project.
            </p>

            {/* Search Field */}
            <div className="mt-8">
              <ProductSearch
                variant="page"
                initialQuery={search}
                placeholder="Search by product, creator, category, or tags..."
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Listing */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-[#394740]">
              {search ? "Search Results" : "Discover Products"}
            </h2>

            <p className="mt-1 text-sm text-[#89938C]">
              {isLoading
                ? "Finding products..."
                : `${pagination.totalProducts} ${
                    pagination.totalProducts === 1
                      ? "product"
                      : "products"
                  } found`}
              {search ? ` for "${search}"` : ""}
            </p>
          </div>

          {search && (
            <button
              type="button"
              onClick={clearSearch}
              className="w-fit rounded-xl border border-[#DCE5DD] bg-white px-4 py-2.5 text-xs font-semibold text-[#607E6A] transition hover:bg-[#E8F0E9]"
            >
              Clear search
            </button>
          )}
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductCardSkeleton key={index} />
            ))}
          </div>
        )}

        {/* Error */}
        {!isLoading && error && (
          <div className="rounded-2xl border border-red-100 bg-white px-6 py-16 text-center">
            <PackageOpen
              size={40}
              className="mx-auto text-red-300"
            />

            <h3 className="mt-4 text-lg font-bold text-[#394740]">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-[#89938C]">
              {error}
            </p>

            <button
              type="button"
              onClick={handleRetry}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-[#CBD8CD] bg-white px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0E9] text-[#607E6A]">
              <Search size={28} />
            </div>

            <h3 className="mt-6 text-xl font-bold text-[#394740]">
              No products found
            </h3>

            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#89938C]">
              {search
                ? `We couldn't find any products matching "${search}". Try another keyword or a broader search.`
                : "There are no approved products available right now. Please check again later."}
            </p>

            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
              >
                Explore all products
              </button>
            )}
          </div>
        )}

        {/* Product Grid */}
        {!isLoading && !error && products.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                  className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-4 text-sm font-semibold text-[#394740] transition hover:bg-[#E8F0E9] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={16} />
                  Previous
                </button>

                <span className="px-3 text-sm font-medium text-[#77837A]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage >= pagination.totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                  className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-4 text-sm font-semibold text-[#394740] transition hover:bg-[#E8F0E9] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default function ExploreProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#F8FAF8] px-4 py-20 text-center text-sm text-[#89938C]">
          Loading products...
        </div>
      }
    >
      <ExploreProductsContent />
    </Suspense>
  );
}
