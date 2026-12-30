


// "use client";

// import { useEffect, useMemo, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";

// import {
//   ArrowLeft,
//   CalendarDays,
//   CheckCircle2,
//   FileText,
//   PackageOpen,
//   RefreshCw,
//   ShoppingBag,
//   Star,
//   Tag,
//   UserRound,
// } from "lucide-react";

// import type { PublicProductDetails } from "@/types/featured-product";

// interface ProductDetailsViewProps {
//   product: PublicProductDetails;
//   isAuthenticated: boolean;
//   onBuyNow: () => void;
//   purchaseLoading?: boolean;
// }

// // ============================================
// // FORMAT PRICE
// // ============================================

// function formatPrice(price: number): string {
//   return new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//   }).format(price);
// }

// // ============================================
// // FORMAT DATE
// // FIXED: ACCEPTS NULL
// // ============================================

// function formatDate(date?: string | Date | null): string {
//   if (!date) {
//     return "Not available";
//   }

//   const parsedDate = new Date(date);

//   if (Number.isNaN(parsedDate.getTime())) {
//     return "Not available";
//   }

//   return parsedDate.toLocaleDateString("en-US", {
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   });
// }

// // ============================================
// // PRODUCT DETAILS VIEW
// // ============================================

// export default function ProductDetailsView({
//   product,
//   isAuthenticated,
//   onBuyNow,
//   purchaseLoading = false,
// }: ProductDetailsViewProps) {
//   // ============================================
//   // PRODUCT IMAGES
//   // ============================================

//   const images = useMemo(
//     () =>
//       [product.thumbnail, ...(product.previewImages || [])].filter(
//         (image, index, array) =>
//           Boolean(image) && array.indexOf(image) === index
//       ),
//     [product.thumbnail, product.previewImages]
//   );

//   const [selectedImage, setSelectedImage] = useState(images[0] || "");

//   useEffect(() => {
//     setSelectedImage(images[0] || "");
//   }, [images]);

//   // ============================================
//   // PRICE CALCULATION
//   // ============================================

//   const regularPrice = Number(product.regularPrice || 0);
//   const discountPrice = Number(product.discountPrice || 0);

//   const hasDiscount =
//     discountPrice > 0 && discountPrice < regularPrice;

//   const finalPrice = hasDiscount ? discountPrice : regularPrice;

//   const discountPercentage = hasDiscount
//     ? Math.round(
//         ((regularPrice - discountPrice) / regularPrice) * 100
//       )
//     : 0;

//   // ============================================
//   // RATING
//   // ============================================

//   const averageRating = Number(product.averageRating || 0);
//   const totalReviews = Number(product.totalReviews || 0);

//   // ============================================
//   // SELLER
//   // ============================================

//   const sellerName = product.seller?.name || "PixelMart Creator";
//   const sellerImage = product.seller?.image || "";

//   // ============================================
//   // FILE INFORMATION
//   // ============================================

//   const fileType = product.fileType || "Digital Product";
//   const fileSize = product.fileSize || "Not specified";

//   // ============================================
//   // COMPONENT
//   // ============================================

//   return (
//     <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-7xl">

//         {/* BACK BUTTON */}

//         <Link
//           href="/explore"
//           className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
//         >
//           <ArrowLeft size={17} />
//           Back to Explore Products
//         </Link>

//         {/* PRODUCT CONTENT */}

//         <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">

//           {/* PRODUCT IMAGE GALLERY */}

//           <section>
//             <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E3EAE4] bg-white shadow-sm">
//               {selectedImage ? (
//                 <Image
//                   src={selectedImage}
//                   alt={product.productName}
//                   fill
//                   priority
//                   unoptimized
//                   sizes="(max-width: 1024px) 100vw, 50vw"
//                   className="object-cover"
//                 />
//               ) : (
//                 <div className="flex h-full flex-col items-center justify-center gap-3 text-[#8A988D]">
//                   <PackageOpen size={55} strokeWidth={1.2} />
//                   <span className="text-sm">
//                     No product image available
//                   </span>
//                 </div>
//               )}

//               {hasDiscount && (
//                 <span className="absolute left-5 top-5 rounded-full bg-[#607E6A] px-4 py-2 text-xs font-bold text-white shadow">
//                   {discountPercentage}% OFF
//                 </span>
//               )}
//             </div>

//             {/* IMAGE THUMBNAILS */}

//             {images.length > 1 && (
//               <div className="mt-4 grid grid-cols-5 gap-3">
//                 {images.map((image, index) => (
//                   <button
//                     key={`${image}-${index}`}
//                     type="button"
//                     onClick={() => setSelectedImage(image)}
//                     aria-label={`View product image ${index + 1}`}
//                     aria-pressed={selectedImage === image}
//                     className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
//                       selectedImage === image
//                         ? "border-[#607E6A] ring-2 ring-[#607E6A]/20"
//                         : "border-transparent hover:border-[#C9D5CC]"
//                     }`}
//                   >
//                     <Image
//                       src={image}
//                       alt={`${product.productName} preview ${index + 1}`}
//                       fill
//                       unoptimized
//                       sizes="100px"
//                       className="object-cover"
//                     />
//                   </button>
//                 ))}
//               </div>
//             )}
//           </section>

//           {/* PRODUCT INFORMATION */}

//           <section className="flex flex-col">

//             {/* CATEGORY */}

//             <div className="mb-4">
//               <span className="inline-flex items-center gap-2 rounded-full bg-[#E8F0E9] px-4 py-2 text-xs font-semibold text-[#607E6A]">
//                 <Tag size={14} />
//                 {product.category || "Digital Product"}
//               </span>
//             </div>

//             {/* PRODUCT NAME */}

//             <h1 className="text-3xl font-bold leading-tight text-[#394740] sm:text-4xl">
//               {product.productName}
//             </h1>

//             {/* RATING */}

//             <div className="mt-4 flex flex-wrap items-center gap-2">
//               <div className="flex items-center gap-1">
//                 <Star
//                   size={18}
//                   className="fill-amber-400 text-amber-400"
//                 />

//                 <span className="text-sm font-bold text-[#394740]">
//                   {averageRating > 0
//                     ? averageRating.toFixed(1)
//                     : "New"}
//                 </span>
//               </div>

//               <span className="text-sm text-[#8A988D]">
//                 ({totalReviews}{" "}
//                 {totalReviews === 1 ? "review" : "reviews"})
//               </span>
//             </div>

//             {/* SHORT DESCRIPTION */}

//             <p className="mt-6 text-sm leading-7 text-[#77837A] sm:text-base">
//               {product.shortDescription}
//             </p>

//             {/* PRICE CARD */}

//             <div className="mt-7 rounded-2xl border border-[#E1E9E2] bg-white p-6">
//               <div className="flex flex-wrap items-center gap-3">
//                 <span className="text-3xl font-bold text-[#394740]">
//                   {formatPrice(finalPrice)}
//                 </span>

//                 {hasDiscount && (
//                   <>
//                     <span className="text-lg text-gray-400 line-through">
//                       {formatPrice(regularPrice)}
//                     </span>

//                     <span className="rounded-lg bg-[#E8F0E9] px-3 py-1 text-xs font-bold text-[#607E6A]">
//                       Save {discountPercentage}%
//                     </span>
//                   </>
//                 )}
//               </div>

//               <p className="mt-2 text-xs text-[#8A988D]">
//                 One-time payment · Digital download
//               </p>

//               {/* BUY NOW */}

//               <button
//                 type="button"
//                 onClick={onBuyNow}
//                 disabled={purchaseLoading}
//                 className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 {purchaseLoading ? (
//                   <>
//                     <RefreshCw
//                       size={19}
//                       className="animate-spin"
//                     />
//                     Redirecting to Stripe...
//                   </>
//                 ) : (
//                   <>
//                     <ShoppingBag size={19} />
//                     Buy Now
//                   </>
//                 )}
//               </button>

//               {!isAuthenticated && (
//                 <p className="mt-4 text-center text-xs text-[#8A988D]">
//                   Please{" "}
//                   <Link
//                     href={`/login?callbackURL=${encodeURIComponent(
//                       `/products/${product.id}`
//                     )}`}
//                     className="font-semibold text-[#607E6A] underline underline-offset-2 hover:text-[#394740]"
//                   >
//                     sign in
//                   </Link>{" "}
//                   before purchasing.
//                 </p>
//               )}

//               <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#8A988D]">
//                 <CheckCircle2
//                   size={15}
//                   className="text-[#607E6A]"
//                 />
//                 Secure checkout through Stripe
//               </div>
//             </div>

//             {/* SELLER INFORMATION */}

//             <div className="mt-6 rounded-2xl border border-[#E1E9E2] bg-white p-5">
//               <h2 className="mb-4 text-sm font-bold text-[#394740]">
//                 Created by
//               </h2>

//               <div className="flex items-center gap-3">
//                 <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9]">
//                   {sellerImage ? (
//                     <Image
//                       src={sellerImage}
//                       alt={sellerName}
//                       fill
//                       unoptimized
//                       sizes="48px"
//                       className="object-cover"
//                     />
//                   ) : (
//                     <UserRound
//                       size={23}
//                       className="text-[#607E6A]"
//                     />
//                   )}
//                 </div>

//                 <div>
//                   <p className="font-semibold text-[#394740]">
//                     {sellerName}
//                   </p>

//                   <p className="mt-1 text-xs text-[#8A988D]">
//                     PixelMart Creator
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* FILE INFORMATION */}

//             <div className="mt-6 grid grid-cols-2 gap-3">
//               <div className="rounded-xl border border-[#E1E9E2] bg-white p-4">
//                 <div className="flex items-center gap-2 text-[#607E6A]">
//                   <FileText size={17} />

//                   <span className="text-xs font-semibold">
//                     File Type
//                   </span>
//                 </div>

//                 <p className="mt-2 break-words text-sm font-bold text-[#394740]">
//                   {fileType}
//                 </p>
//               </div>

//               <div className="rounded-xl border border-[#E1E9E2] bg-white p-4">
//                 <div className="flex items-center gap-2 text-[#607E6A]">
//                   <PackageOpen size={17} />

//                   <span className="text-xs font-semibold">
//                     File Size
//                   </span>
//                 </div>

//                 <p className="mt-2 break-words text-sm font-bold text-[#394740]">
//                   {fileSize}
//                 </p>
//               </div>
//             </div>

//             {/* LAST UPDATED */}

//             <div className="mt-4 flex items-center gap-2 text-xs text-[#8A988D]">
//               <CalendarDays size={15} />

//               <span>
//                 Last updated: {formatDate(product.updatedAt)}
//               </span>
//             </div>
//           </section>
//         </div>

//         {/* PRODUCT TAGS */}

//         {product.tags && product.tags.length > 0 && (
//           <section className="mt-14">
//             <h2 className="mb-4 text-xl font-bold text-[#394740]">
//               Product Tags
//             </h2>

//             <div className="flex flex-wrap gap-2">
//               {product.tags.map((tag, index) => (
//                 <span
//                   key={`${tag}-${index}`}
//                   className="rounded-full border border-[#DCE6DD] bg-white px-4 py-2 text-xs font-medium text-[#607E6A]"
//                 >
//                   #{tag}
//                 </span>
//               ))}
//             </div>
//           </section>
//         )}

//         {/* FULL DESCRIPTION */}

//         <section className="mt-14 rounded-3xl border border-[#E1E9E2] bg-white p-6 sm:p-9">
//           <h2 className="text-2xl font-bold text-[#394740]">
//             Product Description
//           </h2>

//           <div className="mt-5 whitespace-pre-line text-sm leading-8 text-[#77837A] sm:text-base">
//             {product.fullDescription ||
//               product.shortDescription ||
//               "No additional product description is available."}
//           </div>
//         </section>

//         {/* REVIEW SUMMARY */}

//         <section className="mt-10 rounded-3xl border border-[#E1E9E2] bg-white p-6 sm:p-9">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div>
//               <h2 className="text-2xl font-bold text-[#394740]">
//                 Customer Reviews
//               </h2>

//               <p className="mt-2 text-sm text-[#77837A]">
//                 Reviews from customers who purchased this product.
//               </p>
//             </div>

//             <div className="flex items-center gap-2 rounded-xl bg-[#F0F3F0] px-4 py-3">
//               <Star
//                 size={20}
//                 className="fill-amber-400 text-amber-400"
//               />

//               <span className="font-bold text-[#394740]">
//                 {averageRating > 0
//                   ? averageRating.toFixed(1)
//                   : "New"}
//               </span>

//               <span className="text-xs text-[#8A988D]">
//                 ({totalReviews})
//               </span>
//             </div>
//           </div>

//           <div className="mt-6 rounded-xl bg-[#F8FAF8] p-5 text-center">
//             {totalReviews > 0 ? (
//               <p className="text-sm text-[#77837A]">
//                 {totalReviews} verified customer{" "}
//                 {totalReviews === 1 ? "review" : "reviews"} have been
//                 submitted for this product.
//               </p>
//             ) : (
//               <p className="text-sm text-[#77837A]">
//                 No reviews yet. Be the first verified customer to
//                 share your experience after purchasing.
//               </p>
//             )}
//           </div>

//           <p className="mt-5 text-xs leading-6 text-[#8A988D]">
//             Only buyers with a successfully paid order can submit
//             product reviews. You can manage your review from the
//             product page after purchasing.
//           </p>
//         </section>
//       </div>
//     </main>
//   );
// }



"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  FileText,
  Info,
  PackageOpen,
  RefreshCw,
  ShoppingBag,
  Star,
  Tag,
  UserRound,
} from "lucide-react";

import type { PublicProductDetails } from "@/types/featured-product";

// ============================================
// TYPES
// ============================================

type PurchaseAccess =
  | "guest"
  | "buyer"
  | "seller"
  | "admin"
  | "blocked"
  | "ineligible";

interface ProductDetailsViewProps {
  product: PublicProductDetails;
  purchaseAccess: PurchaseAccess;
  onBuyNow: () => void;
  purchaseLoading?: boolean;
}

// ============================================
// FORMAT PRICE
// ============================================

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

// ============================================
// FORMAT DATE
// ============================================

function formatDate(date?: string | Date | null): string {
  if (!date) {
    return "Not available";
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Not available";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

// ============================================
// PURCHASE ACCESS MESSAGE
// ============================================

function PurchaseAccessMessage({
  access,
}: {
  access: Exclude<PurchaseAccess, "buyer">;
}) {
  const messages: Record<
    Exclude<PurchaseAccess, "buyer">,
    {
      title: string;
      description: string;
    }
  > = {
    guest: {
      title: "Sign in to purchase",
      description:
        "Sign in to your PixelMart buyer account to continue with a secure purchase.",
    },

    seller: {
      title: "Buyer account required",
      description:
        "Purchases are available through buyer accounts. Your seller account can continue managing your products from the Seller Dashboard.",
    },

    admin: {
      title: "Buyer account required",
      description:
        "Purchasing is available to buyer accounts. Admin accounts can manage the marketplace without starting customer checkout.",
    },

    blocked: {
      title: "Account access restricted",
      description:
        "Purchasing is currently unavailable for this account. Please contact PixelMart support if you need assistance.",
    },

    ineligible: {
      title: "Purchasing unavailable",
      description:
        "This account does not have permission to purchase products.",
    },
  };

  const message = messages[access];

  return (
    <div className="mt-6 rounded-xl border border-[#E1E9E2] bg-[#F8FAF8] p-4">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#E8F0E9]">
          <Info size={18} className="text-[#607E6A]" />
        </div>

        <div>
          <h3 className="text-sm font-bold text-[#394740]">
            {message.title}
          </h3>

          <p className="mt-1 text-xs leading-6 text-[#77837A]">
            {message.description}
          </p>

          {access === "guest" && (
            <Link
              href={`/login?callbackURL=${encodeURIComponent(
                typeof window !== "undefined"
                  ? window.location.pathname
                  : "/explore"
              )}`}
              className="mt-3 inline-flex items-center text-sm font-bold text-[#607E6A] underline underline-offset-4 transition hover:text-[#394740]"
            >
              Sign in to your account
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// PRODUCT DETAILS VIEW
// ============================================

export default function ProductDetailsView({
  product,
  purchaseAccess,
  onBuyNow,
  purchaseLoading = false,
}: ProductDetailsViewProps) {
  // ============================================
  // PRODUCT IMAGES
  // ============================================

  const images = useMemo(
    () =>
      [product.thumbnail, ...(product.previewImages || [])].filter(
        (image, index, array) =>
          Boolean(image) && array.indexOf(image) === index
      ),
    [product.thumbnail, product.previewImages]
  );

  const [selectedImage, setSelectedImage] = useState(
    images[0] || ""
  );

  useEffect(() => {
    setSelectedImage(images[0] || "");
  }, [images]);

  // ============================================
  // PRICE CALCULATION
  // ============================================

  const regularPrice = Number(product.regularPrice || 0);
  const discountPrice = Number(product.discountPrice || 0);

  const hasDiscount =
    discountPrice > 0 && discountPrice < regularPrice;

  const finalPrice = hasDiscount
    ? discountPrice
    : regularPrice;

  const discountPercentage = hasDiscount
    ? Math.round(
        ((regularPrice - discountPrice) / regularPrice) * 100
      )
    : 0;

  // ============================================
  // RATING
  // ============================================

  const averageRating = Number(product.averageRating || 0);
  const totalReviews = Number(product.totalReviews || 0);

  // ============================================
  // SELLER
  // ============================================

  const sellerName =
    product.seller?.name || "PixelMart Creator";

  const sellerImage = product.seller?.image || "";

  // ============================================
  // FILE INFORMATION
  // ============================================

  const fileType = product.fileType || "Digital Product";
  const fileSize = product.fileSize || "Not specified";

  // ============================================
  // COMPONENT
  // ============================================

  return (
    <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* BACK BUTTON */}

        <Link
          href="/explore"
          className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
        >
          <ArrowLeft size={17} />
          Back to Explore Products
        </Link>

        {/* PRODUCT CONTENT */}

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">

          {/* PRODUCT IMAGE GALLERY */}

          <section>
            <div className="relative aspect-square overflow-hidden rounded-3xl border border-[#E3EAE4] bg-white shadow-sm">
              {selectedImage ? (
                <Image
                  src={selectedImage}
                  alt={product.productName}
                  fill
                  priority
                  unoptimized
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-[#8A988D]">
                  <PackageOpen size={55} strokeWidth={1.2} />
                  <span className="text-sm">
                    No product image available
                  </span>
                </div>
              )}

              {hasDiscount && (
                <span className="absolute left-5 top-5 rounded-full bg-[#607E6A] px-4 py-2 text-xs font-bold text-white shadow">
                  {discountPercentage}% OFF
                </span>
              )}
            </div>

            {/* IMAGE THUMBNAILS */}

            {images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImage === image}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                      selectedImage === image
                        ? "border-[#607E6A] ring-2 ring-[#607E6A]/20"
                        : "border-transparent hover:border-[#C9D5CC]"
                    }`}
                  >
                    <Image
                      src={image}
                      alt={`${product.productName} preview ${index + 1}`}
                      fill
                      unoptimized
                      sizes="100px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* PRODUCT INFORMATION */}

          <section className="flex flex-col">

            {/* CATEGORY */}

            <div className="mb-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-[#E8F0E9] px-4 py-2 text-xs font-semibold text-[#607E6A]">
                <Tag size={14} />
                {product.category || "Digital Product"}
              </span>
            </div>

            {/* PRODUCT NAME */}

            <h1 className="text-3xl font-bold leading-tight text-[#394740] sm:text-4xl">
              {product.productName}
            </h1>

            {/* RATING */}

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1">
                <Star
                  size={18}
                  className="fill-amber-400 text-amber-400"
                />

                <span className="text-sm font-bold text-[#394740]">
                  {averageRating > 0
                    ? averageRating.toFixed(1)
                    : "New"}
                </span>
              </div>

              <span className="text-sm text-[#8A988D]">
                ({totalReviews}{" "}
                {totalReviews === 1 ? "review" : "reviews"})
              </span>
            </div>

            {/* SHORT DESCRIPTION */}

            <p className="mt-6 text-sm leading-7 text-[#77837A] sm:text-base">
              {product.shortDescription}
            </p>

            {/* PRICE CARD */}

            <div className="mt-7 rounded-2xl border border-[#E1E9E2] bg-white p-6">
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold text-[#394740]">
                  {formatPrice(finalPrice)}
                </span>

                {hasDiscount && (
                  <>
                    <span className="text-lg text-gray-400 line-through">
                      {formatPrice(regularPrice)}
                    </span>

                    <span className="rounded-lg bg-[#E8F0E9] px-3 py-1 text-xs font-bold text-[#607E6A]">
                      Save {discountPercentage}%
                    </span>
                  </>
                )}
              </div>

              <p className="mt-2 text-xs text-[#8A988D]">
                One-time payment · Digital download
              </p>

              {/* BUYER ONLY CHECKOUT */}

              {purchaseAccess === "buyer" ? (
                <>
                  <button
                    type="button"
                    onClick={onBuyNow}
                    disabled={purchaseLoading}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 text-sm font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {purchaseLoading ? (
                      <>
                        <RefreshCw
                          size={19}
                          className="animate-spin"
                        />
                        Redirecting to Stripe...
                      </>
                    ) : (
                      <>
                        <ShoppingBag size={19} />
                        Buy Now
                      </>
                    )}
                  </button>

                  <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#8A988D]">
                    <CheckCircle2
                      size={15}
                      className="text-[#607E6A]"
                    />
                    Secure checkout through Stripe
                  </div>
                </>
              ) : (
                <PurchaseAccessMessage
                  access={purchaseAccess}
                />
              )}
            </div>

            {/* SELLER INFORMATION */}

            <div className="mt-6 rounded-2xl border border-[#E1E9E2] bg-white p-5">
              <h2 className="mb-4 text-sm font-bold text-[#394740]">
                Created by
              </h2>

              <div className="flex items-center gap-3">
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#E8F0E9]">
                  {sellerImage ? (
                    <Image
                      src={sellerImage}
                      alt={sellerName}
                      fill
                      unoptimized
                      sizes="48px"
                      className="object-cover"
                    />
                  ) : (
                    <UserRound
                      size={23}
                      className="text-[#607E6A]"
                    />
                  )}
                </div>

                <div>
                  <p className="font-semibold text-[#394740]">
                    {sellerName}
                  </p>

                  <p className="mt-1 text-xs text-[#8A988D]">
                    PixelMart Creator
                  </p>
                </div>
              </div>
            </div>

            {/* FILE INFORMATION */}

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-[#E1E9E2] bg-white p-4">
                <div className="flex items-center gap-2 text-[#607E6A]">
                  <FileText size={17} />

                  <span className="text-xs font-semibold">
                    File Type
                  </span>
                </div>

                <p className="mt-2 break-words text-sm font-bold text-[#394740]">
                  {fileType}
                </p>
              </div>

              <div className="rounded-xl border border-[#E1E9E2] bg-white p-4">
                <div className="flex items-center gap-2 text-[#607E6A]">
                  <PackageOpen size={17} />

                  <span className="text-xs font-semibold">
                    File Size
                  </span>
                </div>

                <p className="mt-2 break-words text-sm font-bold text-[#394740]">
                  {fileSize}
                </p>
              </div>
            </div>

            {/* LAST UPDATED */}

            <div className="mt-4 flex items-center gap-2 text-xs text-[#8A988D]">
              <CalendarDays size={15} />

              <span>
                Last updated: {formatDate(product.updatedAt)}
              </span>
            </div>
          </section>
        </div>

        {/* PRODUCT TAGS */}

        {product.tags && product.tags.length > 0 && (
          <section className="mt-14">
            <h2 className="mb-4 text-xl font-bold text-[#394740]">
              Product Tags
            </h2>

            <div className="flex flex-wrap gap-2">
              {product.tags.map((tag, index) => (
                <span
                  key={`${tag}-${index}`}
                  className="rounded-full border border-[#DCE6DD] bg-white px-4 py-2 text-xs font-medium text-[#607E6A]"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* FULL DESCRIPTION */}

        <section className="mt-14 rounded-3xl border border-[#E1E9E2] bg-white p-6 sm:p-9">
          <h2 className="text-2xl font-bold text-[#394740]">
            Product Description
          </h2>

          <div className="mt-5 whitespace-pre-line text-sm leading-8 text-[#77837A] sm:text-base">
            {product.fullDescription ||
              product.shortDescription ||
              "No additional product description is available."}
          </div>
        </section>

        {/* REVIEW SUMMARY */}

        <section className="mt-10 rounded-3xl border border-[#E1E9E2] bg-white p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-[#394740]">
                Customer Reviews
              </h2>

              <p className="mt-2 text-sm text-[#77837A]">
                Reviews from customers who purchased this product.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-[#F0F3F0] px-4 py-3">
              <Star
                size={20}
                className="fill-amber-400 text-amber-400"
              />

              <span className="font-bold text-[#394740]">
                {averageRating > 0
                  ? averageRating.toFixed(1)
                  : "New"}
              </span>

              <span className="text-xs text-[#8A988D]">
                ({totalReviews})
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-[#F8FAF8] p-5 text-center">
            {totalReviews > 0 ? (
              <p className="text-sm text-[#77837A]">
                {totalReviews} verified customer{" "}
                {totalReviews === 1 ? "review" : "reviews"} have
                been submitted for this product.
              </p>
            ) : (
              <p className="text-sm text-[#77837A]">
                No reviews yet. Be the first verified customer to
                share your experience after purchasing.
              </p>
            )}
          </div>

          <p className="mt-5 text-xs leading-6 text-[#8A988D]">
            Only buyers with a successfully paid order can submit
            product reviews. You can manage your review from the
            product page after purchasing.
          </p>
        </section>
      </div>
    </main>
  );
}
