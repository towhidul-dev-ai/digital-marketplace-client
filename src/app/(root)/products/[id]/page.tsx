"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  PackageOpen,
  RefreshCw,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { featuredProductsApi } from "@/lib/featured-products-api";

import ProductDetailsView from "@/components/products/ProductDetailsView";

import type { PublicProductDetails } from "@/types/featured-product";

function ProductDetailsSkeleton() {
  return (
    <main className="min-h-[70vh] bg-[#F8FAF8] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-7xl animate-pulse">
        <div className="h-5 w-32 rounded bg-[#E7ECE8]" />

        <div className="mt-8 grid gap-10 lg:grid-cols-2">
          <div className="aspect-square rounded-2xl bg-[#E7ECE8]" />

          <div className="space-y-5">
            <div className="h-6 w-28 rounded bg-[#E7ECE8]" />
            <div className="h-10 w-3/4 rounded bg-[#E7ECE8]" />
            <div className="h-5 w-1/2 rounded bg-[#E7ECE8]" />
            <div className="h-24 rounded bg-[#E7ECE8]" />
            <div className="h-36 rounded-2xl bg-[#E7ECE8]" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const productId = params.id;

  const {
    data: session,
    isPending: sessionLoading,
  } = authClient.useSession();

  const [product, setProduct] =
    useState<PublicProductDetails | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await featuredProductsApi.getProductDetails(productId);

        if (!result.success || !result.product) {
          throw new Error("Product information is unavailable.");
        }

        if (active) {
          setProduct(result.product);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load product details."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (productId) {
      void loadProduct();
    } else {
      setError("Invalid product ID.");
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [productId]);

  function handleBuyNow() {
    const checkoutUrl =
      `/checkout?productId=${encodeURIComponent(productId)}`;

    if (!session?.user) {
      router.push(
        `/login?callbackURL=${encodeURIComponent(checkoutUrl)}`
      );

      return;
    }

    router.push(checkoutUrl);
  }

  if (loading || sessionLoading) {
    return <ProductDetailsSkeleton />;
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8FAF8] px-4 py-16">
        <div className="max-w-md text-center">
          <PackageOpen
            size={48}
            className="mx-auto text-[#9AA99E]"
          />

          <h1 className="mt-5 text-2xl font-bold text-[#394740]">
            Product unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#77837A]">
            {error || "This product could not be found."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 rounded-xl border border-[#C9D5CC] px-5 py-3 text-sm font-semibold text-[#394740] transition hover:bg-white"
            >
              <RefreshCw size={16} />
              Try Again
            </button>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
            >
              <ArrowLeft size={16} />
              Back to Explore
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <ProductDetailsView
      product={product}
      isAuthenticated={Boolean(session?.user)}
      onBuyNow={handleBuyNow}
    />
  );
}