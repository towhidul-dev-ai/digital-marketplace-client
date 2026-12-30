
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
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
  SlidersHorizontal,
  X,
  ArrowUpDown,
  Filter,
  RotateCcw,
  Star,
  DollarSign,
  FileType,
  FolderOpen,
} from "lucide-react";

import ProductSearch from "@/components/shared/ProductSearch";
import {
  publicProductsApi,
  type PublicProductSort,
} from "@/lib/public-products-api";

import type {
  PublicProduct,
  PublicProductsPagination,
} from "@/types/public-product";

const PAGE_LIMIT = 12;

const INITIAL_PAGINATION: PublicProductsPagination = {
  page: 1,
  limit: PAGE_LIMIT,
  totalProducts: 0,
  totalPages: 0,
};

const SORT_OPTIONS: {
  value: PublicProductSort;
  label: string;
}[] = [
  { value: "newest", label: "Recently Added" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "best-selling", label: "Best Selling" },
];

interface FilterDraft {
  category: string;
  minPrice: string;
  maxPrice: string;
  rating: string;
  fileType: string;
}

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
    discountPrice > 0 &&
    discountPrice < product.regularPrice
  ) {
    return discountPrice;
  }

  return product.regularPrice;
}

function getSortValue(value: string): PublicProductSort {
  const allowed: PublicProductSort[] = [
    "newest",
    "price-asc",
    "price-desc",
    "best-selling",
  ];

  return allowed.includes(value as PublicProductSort)
    ? (value as PublicProductSort)
    : "newest";
}

function readOptionalNumber(value: string | null): number | undefined {
  if (!value || !value.trim()) return undefined;

  const number = Number(value);

  return Number.isFinite(number) ? number : undefined;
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

      <div className="flex flex-1 flex-col p-5">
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

        <Link href={detailsUrl}>
          <h2 className="line-clamp-1 text-base font-bold text-[#394740] transition-colors hover:text-[#607E6A]">
            {product.productName}
          </h2>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#89938C]">
          {product.shortDescription ||
            "Explore this digital resource and discover what it offers."}
        </p>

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

        <div className="mt-auto mt-5 flex items-center justify-between border-t border-[#EDF0ED] pt-4">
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

        {product.rating !== null && (
          <div className="mt-3 flex items-center gap-1 text-xs text-[#89938C]">
            <Star
              size={13}
              className="fill-amber-400 text-amber-400"
            />
            <span className="font-semibold text-[#394740]">
              {product.rating.toFixed(1)}
            </span>
            <span>rating</span>
          </div>
        )}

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

function FilterField({
  label,
  icon,
  children,
}: {
  label: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <label className="flex items-center gap-2 text-xs font-bold text-[#394740]">
        <span className="text-[#7895A8]">{icon}</span>
        {label}
      </label>
      {children}
    </div>
  );
}

function ExploreProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const queryString = searchParams.toString();
  const params = new URLSearchParams(queryString);

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const fileType = params.get("fileType") || "";
  const minPrice = readOptionalNumber(params.get("minPrice"));
  const maxPrice = readOptionalNumber(params.get("maxPrice"));
  const rating = readOptionalNumber(params.get("rating"));
  const sort = getSortValue(params.get("sort") || "newest");

  const page = Math.max(
    1,
    Math.floor(Number(params.get("page")) || 1)
  );

  const [products, setProducts] = useState<PublicProduct[]>([]);
  const [pagination, setPagination] =
    useState<PublicProductsPagination>(INITIAL_PAGINATION);

  const [draft, setDraft] = useState<FilterDraft>({
    category,
    minPrice: params.get("minPrice") || "",
    maxPrice: params.get("maxPrice") || "",
    rating: params.get("rating") || "",
    fileType,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryKey, setRetryKey] = useState(0);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setDraft({
      category,
      minPrice: params.get("minPrice") || "",
      maxPrice: params.get("maxPrice") || "",
      rating: params.get("rating") || "",
      fileType,
    });
    // Synchronize draft filters when browser navigation or URL changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString]);

  useEffect(() => {
    let isActive = true;

    async function fetchProducts() {
      try {
        setIsLoading(true);
        setError("");

        const response = await publicProductsApi.getProducts({
          search,
          category,
          minPrice,
          maxPrice,
          rating,
          fileType,
          sort,
          page,
          limit: PAGE_LIMIT,
        });

        if (!isActive) return;

        setProducts(response.products);
        setPagination(response.pagination);
      } catch (fetchError) {
        if (!isActive) return;

        setProducts([]);
        setPagination(INITIAL_PAGINATION);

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
    }

    fetchProducts();

    return () => {
      isActive = false;
    };
  }, [
    search,
    category,
    minPrice,
    maxPrice,
    rating,
    fileType,
    sort,
    page,
    retryKey,
  ]);

  function updateUrl(updates: Record<string, string | null>) {
    const nextParams = new URLSearchParams(queryString);

    Object.entries(updates).forEach(([key, value]) => {
      if (value === null || value.trim() === "") {
        nextParams.delete(key);
      } else {
        nextParams.set(key, value);
      }
    });

    const nextUrl = nextParams.toString()
      ? `/explore?${nextParams.toString()}`
      : "/explore";

    router.push(nextUrl, { scroll: false });
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const minimum = draft.minPrice.trim();
    const maximum = draft.maxPrice.trim();

    if (
      (minimum && (!Number.isFinite(Number(minimum)) || Number(minimum) < 0)) ||
      (maximum && (!Number.isFinite(Number(maximum)) || Number(maximum) < 0))
    ) {
      setError("Please enter valid, non-negative price values.");
      return;
    }

    if (
      minimum &&
      maximum &&
      Number(minimum) > Number(maximum)
    ) {
      setError("Minimum price cannot exceed maximum price.");
      return;
    }

    const updates: Record<string, string | null> = {
      category: draft.category.trim() || null,
      minPrice: minimum || null,
      maxPrice: maximum || null,
      rating: draft.rating || null,
      fileType: draft.fileType.trim() || null,
      page: null,
    };

    setError("");
    updateUrl(updates);
    setMobileFiltersOpen(false);
  }

  function clearFilters() {
    setDraft({
      category: "",
      minPrice: "",
      maxPrice: "",
      rating: "",
      fileType: "",
    });

    updateUrl({
      category: null,
      minPrice: null,
      maxPrice: null,
      rating: null,
      fileType: null,
      page: null,
    });
  }

  function clearAll() {
    setDraft({
      category: "",
      minPrice: "",
      maxPrice: "",
      rating: "",
      fileType: "",
    });

    router.push("/explore");
  }

  function handleSortChange(value: string) {
    updateUrl({
      sort: value === "newest" ? null : value,
      page: null,
    });
  }

  function handlePageChange(nextPage: number) {
    updateUrl({
      page: nextPage > 1 ? String(nextPage) : null,
    });

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  const activeFilterCount = [
    category,
    minPrice !== undefined ? "minPrice" : "",
    maxPrice !== undefined ? "maxPrice" : "",
    rating !== undefined ? "rating" : "",
    fileType,
  ].filter(Boolean).length;

  const filterPanel = (
    <form
      onSubmit={applyFilters}
      className="space-y-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={17} className="text-[#607E6A]" />
          <h3 className="text-sm font-bold text-[#394740]">
            Filters
          </h3>

          {activeFilterCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E8F0E9] px-1.5 text-[10px] font-bold text-[#607E6A]">
              {activeFilterCount}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={clearFilters}
          className="text-xs font-semibold text-[#7895A8] transition hover:text-[#394740]"
        >
          Reset
        </button>
      </div>

      <div className="space-y-5">
        <FilterField
          label="Category"
          icon={<FolderOpen size={15} />}
        >
          <input
            type="text"
            value={draft.category}
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                category: event.target.value,
              }))
            }
            placeholder="e.g. Design"
            className="w-full rounded-xl border border-[#E1E8E1] bg-[#FAFCFA] px-3 py-2.5 text-sm text-[#394740] outline-none transition placeholder:text-[#A0AAA2] focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/10"
          />
        </FilterField>

        <FilterField
          label="Price Range (USD)"
          icon={<DollarSign size={15} />}
        >
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.minPrice}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  minPrice: event.target.value,
                }))
              }
              placeholder="Min"
              aria-label="Minimum price"
              className="min-w-0 rounded-xl border border-[#E1E8E1] bg-[#FAFCFA] px-3 py-2.5 text-sm text-[#394740] outline-none focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/10"
            />

            <input
              type="number"
              min="0"
              step="0.01"
              value={draft.maxPrice}
              onChange={(event) =>
                setDraft((previous) => ({
                  ...previous,
                  maxPrice: event.target.value,
                }))
              }
              placeholder="Max"
              aria-label="Maximum price"
              className="min-w-0 rounded-xl border border-[#E1E8E1] bg-[#FAFCFA] px-3 py-2.5 text-sm text-[#394740] outline-none focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/10"
            />
          </div>
        </FilterField>

        <FilterField
          label="Minimum Rating"
          icon={<Star size={15} />}
        >
          <select
            value={draft.rating}
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                rating: event.target.value,
              }))
            }
            className="w-full rounded-xl border border-[#E1E8E1] bg-[#FAFCFA] px-3 py-2.5 text-sm text-[#394740] outline-none focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/10"
          >
            <option value="">Any rating</option>
            <option value="1">1 star and above</option>
            <option value="2">2 stars and above</option>
            <option value="3">3 stars and above</option>
            <option value="4">4 stars and above</option>
            <option value="4.5">4.5 stars and above</option>
            <option value="5">5 stars</option>
          </select>
        </FilterField>

        <FilterField
          label="File Type"
          icon={<FileType size={15} />}
        >
          <input
            type="text"
            value={draft.fileType}
            onChange={(event) =>
              setDraft((previous) => ({
                ...previous,
                fileType: event.target.value,
              }))
            }
            placeholder="e.g. PSD, PDF, ZIP"
            className="w-full rounded-xl border border-[#E1E8E1] bg-[#FAFCFA] px-3 py-2.5 text-sm text-[#394740] outline-none transition placeholder:text-[#A0AAA2] focus:border-[#7895A8] focus:ring-2 focus:ring-[#7895A8]/10"
          />
        </FilterField>
      </div>

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#607E6A]"
      >
        <Filter size={15} />
        Apply Filters
      </button>
    </form>
  );

  return (
    <main className="min-h-screen bg-[#F8FAF8]">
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

            <div className="mt-8">
              <ProductSearch
                variant="page"
                initialQuery={search}
                placeholder="Search products, creators, categories, and tags..."
              />
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-9 sm:px-6 lg:px-8">
        {/* Results toolbar */}
        <div className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-4 py-2.5 text-sm font-semibold text-[#394740] transition hover:bg-[#F1F5F1] lg:hidden"
            >
              <SlidersHorizontal size={16} />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#E8F0E9] px-2 py-0.5 text-[10px] text-[#607E6A]">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label className="flex items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-3 py-2.5">
              <ArrowUpDown size={15} className="text-[#7895A8]" />

              <span className="hidden text-xs font-semibold text-[#89938C] sm:inline">
                Sort:
              </span>

              <select
                value={sort}
                onChange={(event) =>
                  handleSortChange(event.target.value)
                }
                aria-label="Sort products"
                className="max-w-[190px] bg-transparent text-xs font-semibold text-[#394740] outline-none"
              >
                {SORT_OPTIONS.map((option) => (
                  <option
                    key={option.value}
                    value={option.value}
                  >
                    {option.label}
                  </option>
                ))}
              </select>
            </label>

            {(search || activeFilterCount > 0 || sort !== "newest") && (
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#7895A8] transition hover:bg-[#E8F0E9] hover:text-[#394740]"
              >
                <RotateCcw size={14} />
                Clear all
              </button>
            )}
          </div>
        </div>

        {/* Mobile filter panel */}
        {mobileFiltersOpen && (
          <div className="mb-6 rounded-2xl border border-[#E1E8E1] bg-white p-5 lg:hidden">
            {filterPanel}
          </div>
        )}

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* Desktop filter sidebar */}
          <aside className="hidden h-fit rounded-2xl border border-[#E5E9E4] bg-white p-5 lg:sticky lg:top-24 lg:block">
            {filterPanel}
          </aside>

          {/* Product results */}
          <div className="min-w-0">
            {isLoading && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <ProductCardSkeleton key={index} />
                ))}
              </div>
            )}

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
                  onClick={() => setRetryKey((previous) => previous + 1)}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
                >
                  <RefreshCw size={15} />
                  Try again
                </button>
              </div>
            )}

            {!isLoading && !error && products.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#CBD8CD] bg-white px-6 py-20 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0E9] text-[#607E6A]">
                  <Search size={28} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#394740]">
                  No products found
                </h3>

                <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#89938C]">
                  No products match your current search and filters.
                  Try adjusting your criteria to discover more products.
                </p>

                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
                >
                  <X size={15} />
                  Clear search and filters
                </button>
              </div>
            )}

            {!isLoading && !error && products.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                    />
                  ))}
                </div>

                {pagination.totalPages > 1 && (
                  <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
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
                      disabled={page >= pagination.totalPages}
                      onClick={() => handlePageChange(page + 1)}
                      className="flex h-10 items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-4 text-sm font-semibold text-[#394740] transition hover:bg-[#E8F0E9] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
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
