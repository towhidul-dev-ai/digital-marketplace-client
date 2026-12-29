"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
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
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { featuredProductsApi } from "@/lib/featured-products-api";
import type { PublicProductDetails } from "@/types/featured-product";

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const productId = params.id;

  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [product, setProduct] =
    useState<PublicProductDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await featuredProductsApi.getProductDetails(productId);

        if (active) {
          setProduct(result.product);
          setSelectedImage(
            result.product.thumbnail ||
              result.product.previewImages[0] ||
              ""
          );
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load product details.";

        if (active) {
          setError(message);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (productId) {
      void loadProduct();
    }

    return () => {
      active = false;
    };
  }, [productId]);

  function handlePurchase() {
    if (!session?.user) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(
          `/products/${productId}`
        )}`
      );
      return;
    }

    router.push(
      `/checkout?productId=${encodeURIComponent(productId)}`
    );
  }

  if (loading || sessionLoading) {
    return (
      <main className="min-h-[60vh] bg-[#F8FAF8] px-4 py-16">
        <div className="mx-auto max-w-6xl animate-pulse">
          <div className="h-5 w-32 rounded bg-[#E7ECE8]" />
          <div className="mt-8 grid gap-10 md:grid-cols-2">
            <div className="aspect-square rounded-2xl bg-[#E7ECE8]" />
            <div className="space-y-5">
              <div className="h-8 w-3/4 rounded bg-[#E7ECE8]" />
              <div className="h-5 w-1/2 rounded bg-[#E7ECE8]" />
              <div className="h-24 rounded bg-[#E7ECE8]" />
              <div className="h-12 w-40 rounded bg-[#E7ECE8]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-[#F8FAF8] px-4 py-16">
        <div className="max-w-md text-center">
          <PackageOpen
            size={48}
            className="mx-auto text-[#9AA99E]"
          />
          <h1 className="mt-5 text-2xl font-bold text-[#394740]">
            Product unavailable
          </h1>
          <p className="mt-2 text-sm text-[#77837A]">
            {error || "This product could not be found."}
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white hover:bg-[#607E6A]"
          >
            <ArrowLeft size={16} />
            Back to Explore
          </Link>
        </div>
      </main>
    );
  }

  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  const currentPrice = hasDiscount
    ? product.discountPrice!
    : product.regularPrice;

  const images = [
    product.thumbnail,
    ...product.previewImages,
  ].filter((image, index, array) => {
    return Boolean(image) && array.indexOf(image) === index;
  });

  return (
    <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/explore"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] hover:text-[#394740]"
        >
          <ArrowLeft size={17} />
          Back to Explore
        </Link>

        <div className="grid gap-10 lg:grid-cols-2">
          {/* Product images */}
          <div>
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
            </div>

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-4 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white ${
                      selectedImage === image
                        ? "border-[#607E6A]"
                        : "border-transparent"
                    }`}
                    aria-label={`View product image ${index + 1}`}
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
          </div>

          {/* Product information */}
          <div>
            <span className="inline-flex rounded-full bg-[#E8EEE9] px-3 py-1.5 text-xs font-bold text-[#607E6A]">
              {product.category}
            </span>

            <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#394740] sm:text-4xl">
              {product.productName}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <Star
                  size={17}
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

            <p className="mt-6 text-base leading-7 text-[#77837A]">
              {product.shortDescription}
            </p>

            <div className="mt-7 rounded-2xl border border-[#E6EBE7] bg-white p-5">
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
                      Discount
                    </span>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={handlePurchase}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 font-bold text-white transition hover:bg-[#607E6A]"
              >
                <ShoppingBag size={19} />
                {session?.user
                  ? "Continue to Checkout"
                  : "Sign in to Purchase"}
              </button>

              <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-[#89938C]">
                <CheckCircle2 size={14} />
                {session?.user
                  ? "You are signed in."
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
                    width={44}
                    height={44}
                    className="h-11 w-11 rounded-full object-cover"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8EEE9] font-bold text-[#607E6A]">
                    {product.seller.name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div>
                  <p className="font-bold text-[#394740]">
                    {product.seller.name}
                  </p>
                  <p className="text-xs text-[#89938C]">
                    PixelMart Creator
                  </p>
                </div>
              </div>
            </div>

            {/* Product information */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
                <FileText
                  size={19}
                  className="text-[#607E6A]"
                />
                <p className="mt-2 text-xs text-[#89938C]">
                  File type
                </p>
                <p className="mt-1 font-semibold text-[#394740]">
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

            {product.tags.length > 0 && (
              <div className="mt-6">
                <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#394740]">
                  <Tag size={16} />
                  Product tags
                </h2>

                <div className="flex flex-wrap gap-2">
                  {product.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#DCE5DE] bg-white px-3 py-1.5 text-xs text-[#607E6A]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Full description */}
        <section className="mt-14 max-w-4xl">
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