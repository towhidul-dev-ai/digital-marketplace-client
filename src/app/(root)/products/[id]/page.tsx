



// "use client";

// import { Suspense, useEffect, useState } from "react";
// import { useParams, useRouter } from "next/navigation";
// import Link from "next/link";
// import { toast } from "sonner";

// import {
//   ArrowLeft,
//   PackageOpen,
//   RefreshCw,
// } from "lucide-react";

// import { authClient } from "@/lib/auth-client";
// import { featuredProductsApi } from "@/lib/featured-products-api";
// import { paymentApi } from "@/lib/payment-api";

// import ProductDetailsView from "@/components/products/ProductDetailsView";

// import type { PublicProductDetails } from "@/types/featured-product";

// // ============================================
// // USER ROLE AND ACCOUNT STATUS
// // ============================================

// type UserAccessDetails = {
//   role?: string;
//   accountStatus?: string;
// };

// type PurchaseAccess =
//   | "guest"
//   | "buyer"
//   | "seller"
//   | "admin"
//   | "blocked"
//   | "ineligible";

// // ============================================
// // PRODUCT DETAILS SKELETON
// // ============================================

// function ProductDetailsSkeleton() {
//   return (
//     <main className="min-h-[70vh] bg-[#F8FAF8] px-4 py-16 sm:px-6">
//       <div className="mx-auto max-w-7xl animate-pulse">
//         <div className="h-5 w-32 rounded bg-[#E7ECE8]" />

//         <div className="mt-8 grid gap-10 lg:grid-cols-2">
//           <div className="aspect-square rounded-2xl bg-[#E7ECE8]" />

//           <div className="space-y-5">
//             <div className="h-6 w-28 rounded bg-[#E7ECE8]" />
//             <div className="h-10 w-3/4 rounded bg-[#E7ECE8]" />
//             <div className="h-5 w-1/2 rounded bg-[#E7ECE8]" />
//             <div className="h-24 rounded bg-[#E7ECE8]" />
//             <div className="h-36 rounded-2xl bg-[#E7ECE8]" />
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }

// // ============================================
// // PRODUCT DETAILS CONTENT
// // ============================================

// function ProductDetailsContent() {
//   const params = useParams<{ id: string }>();
//   const router = useRouter();

//   const productId = params.id;

//   // ============================================
//   // AUTHENTICATION SESSION
//   // ============================================

//   const {
//     data: session,
//     isPending: sessionLoading,
//   } = authClient.useSession();

//   // Read custom Better Auth user fields.
//   const sessionUser = session?.user as
//     | (typeof session.user & UserAccessDetails)
//     | undefined;

//   const userRole = String(
//     sessionUser?.role || ""
//   ).toLowerCase();

//   const accountStatus = String(
//     sessionUser?.accountStatus || "active"
//   ).toLowerCase();

//   const isAuthenticated = Boolean(sessionUser);

//   const isBlocked =
//     accountStatus === "blocked" ||
//     accountStatus === "suspended";

//   // ============================================
//   // PURCHASE PERMISSION
//   // ============================================

//   const purchaseAccess: PurchaseAccess = !isAuthenticated
//     ? "guest"
//     : isBlocked
//       ? "blocked"
//       : userRole === "buyer"
//         ? "buyer"
//         : userRole === "seller"
//           ? "seller"
//           : userRole === "admin"
//             ? "admin"
//             : "ineligible";

//   // ============================================
//   // STATES
//   // ============================================

//   const [product, setProduct] =
//     useState<PublicProductDetails | null>(null);

//   const [loading, setLoading] = useState(true);

//   const [error, setError] = useState<string | null>(null);

//   const [retryKey, setRetryKey] = useState(0);

//   const [purchaseLoading, setPurchaseLoading] = useState(false);

//   // ============================================
//   // FETCH PRODUCT DETAILS
//   // ============================================

//   useEffect(() => {
//     let active = true;

//     async function loadProduct() {
//       try {
//         setLoading(true);
//         setError(null);

//         const result =
//           await featuredProductsApi.getProductDetails(productId);

//         if (!result.success || !result.product) {
//           throw new Error(
//             "Product information is unavailable."
//           );
//         }

//         if (active) {
//           setProduct(result.product);
//         }
//       } catch (err) {
//         if (active) {
//           setProduct(null);

//           setError(
//             err instanceof Error
//               ? err.message
//               : "Unable to load product details."
//           );
//         }
//       } finally {
//         if (active) {
//           setLoading(false);
//         }
//       }
//     }

//     if (!productId) {
//       setError("Invalid product ID.");
//       setProduct(null);
//       setLoading(false);

//       return () => {
//         active = false;
//       };
//     }

//     void loadProduct();

//     return () => {
//       active = false;
//     };
//   }, [productId, retryKey]);

//   // ============================================
//   // BUY NOW - STRIPE CHECKOUT
//   // BUYER ONLY
//   // ============================================

//   async function handleBuyNow() {
//     // Prevent duplicate checkout requests.
//     if (purchaseLoading) return;

//     // Only active buyers can purchase.
//     if (purchaseAccess !== "buyer") {
//       if (purchaseAccess === "guest") {
//         const currentProductUrl = `/products/${encodeURIComponent(
//           productId
//         )}`;

//         router.push(
//           `/login?callbackURL=${encodeURIComponent(
//             currentProductUrl
//           )}`
//         );
//       } else {
//         toast.error(
//           "Only active buyer accounts can purchase products."
//         );
//       }

//       return;
//     }

//     try {
//       setPurchaseLoading(true);

//       // Backend creates pending order and Stripe session.
//       const result =
//         await paymentApi.createCheckoutSession(productId);

//       if (!result.success || !result.checkoutUrl) {
//         throw new Error(
//           result.message ||
//             "Unable to start Stripe checkout."
//         );
//       }

//       // Redirect buyer to Stripe hosted checkout.
//       window.location.assign(result.checkoutUrl);
//     } catch (err) {
//       toast.error(
//         err instanceof Error
//           ? err.message
//           : "Unable to start payment. Please try again."
//       );

//       setPurchaseLoading(false);
//     }
//   }

//   // ============================================
//   // LOADING STATE
//   // ============================================

//   if (loading || sessionLoading) {
//     return <ProductDetailsSkeleton />;
//   }

//   // ============================================
//   // ERROR STATE
//   // ============================================

//   if (error || !product) {
//     return (
//       <main className="flex min-h-[70vh] items-center justify-center bg-[#F8FAF8] px-4 py-16">
//         <div className="max-w-md text-center">
//           <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0E9]">
//             <PackageOpen
//               size={34}
//               strokeWidth={1.4}
//               className="text-[#607E6A]"
//             />
//           </div>

//           <h1 className="mt-5 text-2xl font-bold text-[#394740]">
//             Product unavailable
//           </h1>

//           <p className="mt-2 text-sm leading-6 text-[#77837A]">
//             {error || "This product could not be found."}
//           </p>

//           <div className="mt-6 flex flex-wrap justify-center gap-3">
//             <button
//               type="button"
//               onClick={() =>
//                 setRetryKey((previous) => previous + 1)
//               }
//               className="inline-flex items-center gap-2 rounded-xl border border-[#C9D5CC] bg-white px-5 py-3 text-sm font-semibold text-[#394740] transition hover:bg-[#F1F5F1]"
//             >
//               <RefreshCw size={16} />
//               Try Again
//             </button>

//             <Link
//               href="/explore"
//               className="inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
//             >
//               <ArrowLeft size={16} />
//               Back to Explore
//             </Link>
//           </div>
//         </div>
//       </main>
//     );
//   }

//   // ============================================
//   // PRODUCT DETAILS
//   // ============================================

//   return (
//     <ProductDetailsView
//       product={product}
//       purchaseAccess={purchaseAccess}
//       onBuyNow={handleBuyNow}
//       purchaseLoading={purchaseLoading}
//     />
//   );
// }

// // ============================================
// // PAGE COMPONENT WITH SUSPENSE
// // ============================================

// export default function ProductDetailsPage() {
//   return (
//     <Suspense fallback={<ProductDetailsSkeleton />}>
//       <ProductDetailsContent />
//     </Suspense>
//   );
// }



"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";

import {
  ArrowLeft,
  PackageOpen,
  RefreshCw,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { featuredProductsApi } from "@/lib/featured-products-api";
import { paymentApi } from "@/lib/payment-api";

import ProductDetailsView from "@/components/products/ProductDetailsView";

import type { PublicProductDetails } from "@/types/featured-product";

// ============================================
// USER ROLE AND ACCOUNT STATUS
// ============================================

type UserAccessDetails = {
  role?: string;
  accountStatus?: string;
};

type PurchaseAccess =
  | "guest"
  | "buyer"
  | "seller"
  | "admin"
  | "blocked"
  | "ineligible";

// ============================================
// PRODUCT DETAILS SKELETON
// ============================================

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

// ============================================
// PRODUCT DETAILS CONTENT
// ============================================

function ProductDetailsContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const productId = params.id;

  // ============================================
  // AUTHENTICATION SESSION
  // ============================================

  const {
    data: session,
    isPending: sessionLoading,
  } = authClient.useSession();

  // Safely access the user type when session may be null.
  type SessionUser = NonNullable<typeof session>["user"] &
    UserAccessDetails;

  const sessionUser = session?.user as
    | SessionUser
    | undefined;

  const userRole = String(
    sessionUser?.role || ""
  ).toLowerCase();

  const accountStatus = String(
    sessionUser?.accountStatus || "active"
  ).toLowerCase();

  const isAuthenticated = Boolean(sessionUser);

  const isBlocked =
    accountStatus === "blocked" ||
    accountStatus === "suspended";

  // ============================================
  // PURCHASE PERMISSION
  // ============================================

  const purchaseAccess: PurchaseAccess = !isAuthenticated
    ? "guest"
    : isBlocked
      ? "blocked"
      : userRole === "buyer"
        ? "buyer"
        : userRole === "seller"
          ? "seller"
          : userRole === "admin"
            ? "admin"
            : "ineligible";

  // ============================================
  // STATES
  // ============================================

  const [product, setProduct] =
    useState<PublicProductDetails | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [retryKey, setRetryKey] = useState(0);

  const [purchaseLoading, setPurchaseLoading] = useState(false);

  // ============================================
  // FETCH PRODUCT DETAILS
  // ============================================

  useEffect(() => {
    let active = true;

    async function loadProduct() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await featuredProductsApi.getProductDetails(productId);

        if (!result.success || !result.product) {
          throw new Error(
            "Product information is unavailable."
          );
        }

        if (active) {
          setProduct(result.product);
        }
      } catch (err) {
        if (active) {
          setProduct(null);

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

    if (!productId) {
      setError("Invalid product ID.");
      setProduct(null);
      setLoading(false);

      return () => {
        active = false;
      };
    }

    void loadProduct();

    return () => {
      active = false;
    };
  }, [productId, retryKey]);

  // ============================================
  // BUY NOW - STRIPE CHECKOUT
  // BUYER ONLY
  // ============================================

  async function handleBuyNow() {
    if (purchaseLoading) return;

    // Only active buyers can purchase.
    if (purchaseAccess !== "buyer") {
      if (purchaseAccess === "guest") {
        const currentProductUrl = `/products/${encodeURIComponent(
          productId
        )}`;

        router.push(
          `/login?callbackURL=${encodeURIComponent(
            currentProductUrl
          )}`
        );
      } else {
        toast.error(
          "Only active buyer accounts can purchase products."
        );
      }

      return;
    }

    try {
      setPurchaseLoading(true);

      const result =
        await paymentApi.createCheckoutSession(productId);

      if (!result.success || !result.checkoutUrl) {
        throw new Error(
          result.message ||
            "Unable to start Stripe checkout."
        );
      }

      window.location.assign(result.checkoutUrl);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to start payment. Please try again."
      );

      setPurchaseLoading(false);
    }
  }

  // ============================================
  // LOADING STATE
  // ============================================

  if (loading || sessionLoading) {
    return <ProductDetailsSkeleton />;
  }

  // ============================================
  // ERROR STATE
  // ============================================

  if (error || !product) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-[#F8FAF8] px-4 py-16">
        <div className="max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8F0E9]">
            <PackageOpen
              size={34}
              strokeWidth={1.4}
              className="text-[#607E6A]"
            />
          </div>

          <h1 className="mt-5 text-2xl font-bold text-[#394740]">
            Product unavailable
          </h1>

          <p className="mt-2 text-sm leading-6 text-[#77837A]">
            {error || "This product could not be found."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                setRetryKey((previous) => previous + 1)
              }
              className="inline-flex items-center gap-2 rounded-xl border border-[#C9D5CC] bg-white px-5 py-3 text-sm font-semibold text-[#394740] transition hover:bg-[#F1F5F1]"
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

  // ============================================
  // PRODUCT DETAILS
  // ============================================

  return (
    <ProductDetailsView
      product={product}
      purchaseAccess={purchaseAccess}
      onBuyNow={handleBuyNow}
      purchaseLoading={purchaseLoading}
    />
  );
}

// ============================================
// PAGE COMPONENT WITH SUSPENSE
// ============================================

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<ProductDetailsSkeleton />}>
      <ProductDetailsContent />
    </Suspense>
  );
}
