// // "use client";

// // import { useMemo, useState } from "react";
// // import Image from "next/image";
// // import Link from "next/link";
// // import {
// //   ArrowLeft,
// //   CheckCircle2,
// //   FileText,
// //   PackageOpen,
// //   ShoppingBag,
// //   Star,
// //   Tag,
// //   CalendarDays,
// //   UserRound,
// // } from "lucide-react";

// // import type { PublicProductDetails } from "@/types/featured-product";

// // interface ProductDetailsViewProps {
// //   product: PublicProductDetails;
// //   isAuthenticated: boolean;
// //   onBuyNow: () => void;
// //   purchaseLoading?: boolean;
// // }

// // function formatPrice(price: number): string {
// //   return new Intl.NumberFormat("en-US", {
// //     style: "currency",
// //     currency: "USD",
// //     maximumFractionDigits: 2,
// //   }).format(price);
// // }

// // function formatDate(date: string | null): string {
// //   if (!date) return "Not available";

// //   const parsedDate = new Date(date);

// //   if (Number.isNaN(parsedDate.getTime())) {
// //     return "Not available";
// //   }

// //   return new Intl.DateTimeFormat("en-US", {
// //     year: "numeric",
// //     month: "long",
// //     day: "numeric",
// //   }).format(parsedDate);
// // }

// // export default function ProductDetailsView({
// //   product,
// //   isAuthenticated,
// //   onBuyNow,
// //   purchaseLoading = false,
// // }: ProductDetailsViewProps) {
// //   const images = useMemo(() => {
// //     return [
// //       product.thumbnail,
// //       ...product.previewImages,
// //     ].filter(
// //       (image, index, array) =>
// //         Boolean(image) && array.indexOf(image) === index
// //     );
// //   }, [product.thumbnail, product.previewImages]);

// //   const [selectedImage, setSelectedImage] = useState(
// //     images[0] || ""
// //   );

// //   const hasDiscount =
// //     product.discountPrice !== null &&
// //     product.discountPrice >= 0 &&
// //     product.discountPrice < product.regularPrice;

// //   const currentPrice = hasDiscount
// //     ? product.discountPrice!
// //     : product.regularPrice;

// //   const discountPercentage =
// //     hasDiscount && product.regularPrice > 0
// //       ? Math.round(
// //           ((product.regularPrice - currentPrice) /
// //             product.regularPrice) *
// //             100
// //         )
// //       : 0;

// //   const lastUpdated = product.updatedAt || product.createdAt;

// //   return (
// //     <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
// //       <div className="mx-auto max-w-7xl">
// //         {/* Back navigation */}
// //         <Link
// //           href="/explore"
// //           className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
// //         >
// //           <ArrowLeft size={17} />
// //           Back to Explore
// //         </Link>

// //         <div className="grid gap-10 lg:grid-cols-2">
// //           {/* Product gallery */}
// //           <section aria-label="Product image gallery">
// //             <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white">
// //               {selectedImage ? (
// //                 <Image
// //                   src={selectedImage}
// //                   alt={product.productName}
// //                   fill
// //                   priority
// //                   sizes="(max-width: 1024px) 100vw, 50vw"
// //                   className="object-cover"
// //                   unoptimized
// //                 />
// //               ) : (
// //                 <div className="flex h-full items-center justify-center">
// //                   <PackageOpen
// //                     size={60}
// //                     className="text-[#9AA99E]"
// //                   />
// //                 </div>
// //               )}

// //               {hasDiscount && (
// //                 <span className="absolute left-4 top-4 rounded-full bg-[#394740] px-4 py-2 text-xs font-bold text-white shadow-sm">
// //                   Save {discountPercentage}%
// //                 </span>
// //               )}
// //             </div>

// //             {images.length > 1 && (
// //               <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
// //                 {images.map((image, index) => (
// //                   <button
// //                     key={`${image}-${index}`}
// //                     type="button"
// //                     onClick={() => setSelectedImage(image)}
// //                     aria-label={`View product image ${index + 1}`}
// //                     aria-pressed={selectedImage === image}
// //                     className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
// //                       selectedImage === image
// //                         ? "border-[#607E6A]"
// //                         : "border-transparent hover:border-[#C9D5CC]"
// //                     }`}
// //                   >
// //                     <Image
// //                       src={image}
// //                       alt={`${product.productName} preview ${index + 1}`}
// //                       fill
// //                       sizes="120px"
// //                       className="object-cover"
// //                       unoptimized
// //                     />
// //                   </button>
// //                 ))}
// //               </div>
// //             )}
// //           </section>

// //           {/* Product information */}
// //           <section>
// //             <span className="inline-flex rounded-full bg-[#E8EEE9] px-3 py-1.5 text-xs font-bold text-[#607E6A]">
// //               {product.category}
// //             </span>

// //             <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#394740] sm:text-4xl">
// //               {product.productName}
// //             </h1>

// //             {/* Rating */}
// //             <div className="mt-4 flex flex-wrap items-center gap-3">
// //               <div className="flex items-center gap-1.5">
// //                 <Star
// //                   size={18}
// //                   className="fill-[#E6AD43] text-[#E6AD43]"
// //                 />

// //                 <span className="font-bold text-[#394740]">
// //                   {product.averageRating > 0
// //                     ? product.averageRating.toFixed(1)
// //                     : "New"}
// //                 </span>

// //                 <span className="text-sm text-[#89938C]">
// //                   ({product.totalReviews} reviews)
// //                 </span>
// //               </div>
// //             </div>

// //             {/* Short description */}
// //             <p className="mt-6 text-base leading-7 text-[#77837A]">
// //               {product.shortDescription ||
// //                 "Explore this digital product from PixelMart."}
// //             </p>

// //             {/* Pricing and purchase */}
// //             <div className="mt-7 rounded-2xl border border-[#E6EBE7] bg-white p-5 sm:p-6">
// //               <div className="flex flex-wrap items-end gap-3">
// //                 <span className="text-3xl font-extrabold text-[#394740]">
// //                   {formatPrice(currentPrice)}
// //                 </span>

// //                 {hasDiscount && (
// //                   <>
// //                     <span className="pb-1 text-base text-[#89938C] line-through">
// //                       {formatPrice(product.regularPrice)}
// //                     </span>

// //                     <span className="mb-1 rounded-full bg-[#E8EEE9] px-2.5 py-1 text-xs font-bold text-[#607E6A]">
// //                       {discountPercentage}% OFF
// //                     </span>
// //                   </>
// //                 )}
// //               </div>

// //               <button
// //                 type="button"
// //                 onClick={onBuyNow}
// //                 disabled={purchaseLoading}
// //                 className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
// //               >
// //                 <ShoppingBag size={19} />

// //                 {purchaseLoading
// //                   ? "Please wait..."
// //                   : isAuthenticated
// //                     ? "Buy Now"
// //                     : "Sign in to Purchase"}
// //               </button>

// //               <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-[#89938C]">
// //                 <CheckCircle2 size={14} />

// //                 {isAuthenticated
// //                   ? "Continue securely to checkout."
// //                   : "Sign in is required before purchasing."}
// //               </p>
// //             </div>

// //             {/* Seller information */}
// //             <div className="mt-6 rounded-2xl border border-[#E6EBE7] bg-white p-5">
// //               <p className="text-xs font-bold uppercase tracking-wider text-[#89938C]">
// //                 Created by
// //               </p>

// //               <div className="mt-3 flex items-center gap-3">
// //                 {product.seller.image ? (
// //                   <Image
// //                     src={product.seller.image}
// //                     alt={product.seller.name}
// //                     width={48}
// //                     height={48}
// //                     className="h-12 w-12 rounded-full object-cover"
// //                     unoptimized
// //                   />
// //                 ) : (
// //                   <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8EEE9] text-[#607E6A]">
// //                     <UserRound size={22} />
// //                   </div>
// //                 )}

// //                 <div className="min-w-0">
// //                   <p className="truncate font-bold text-[#394740]">
// //                     {product.seller.name}
// //                   </p>

// //                   <p className="text-xs text-[#89938C]">
// //                     PixelMart Creator
// //                   </p>
// //                 </div>
// //               </div>
// //             </div>

// //             {/* File information */}
// //             <div className="mt-6 grid grid-cols-2 gap-3">
// //               <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
// //                 <FileText
// //                   size={19}
// //                   className="text-[#607E6A]"
// //                 />

// //                 <p className="mt-2 text-xs text-[#89938C]">
// //                   File type
// //                 </p>

// //                 <p className="mt-1 break-words font-semibold text-[#394740]">
// //                   {product.fileType || "Digital"}
// //                 </p>
// //               </div>

// //               <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
// //                 <PackageOpen
// //                   size={19}
// //                   className="text-[#607E6A]"
// //                 />

// //                 <p className="mt-2 text-xs text-[#89938C]">
// //                   File size
// //                 </p>

// //                 <p className="mt-1 font-semibold text-[#394740]">
// //                   {product.fileSize > 0
// //                     ? `${product.fileSize} MB`
// //                     : "Not specified"}
// //                 </p>
// //               </div>
// //             </div>

// //             {/* Last updated */}
// //             <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E6EBE7] bg-white p-4 text-sm text-[#77837A]">
// //               <CalendarDays
// //                 size={17}
// //                 className="shrink-0 text-[#607E6A]"
// //               />

// //               <span>
// //                 Last updated:{" "}
// //                 <span className="font-semibold text-[#394740]">
// //                   {formatDate(lastUpdated)}
// //                 </span>
// //               </span>
// //             </div>

// //             {/* Tags */}
// //             {product.tags.length > 0 && (
// //               <div className="mt-6">
// //                 <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#394740]">
// //                   <Tag size={16} />
// //                   Product tags
// //                 </h2>

// //                 <div className="flex flex-wrap gap-2">
// //                   {product.tags.map((tag, index) => (
// //                     <span
// //                       key={`${tag}-${index}`}
// //                       className="rounded-full border border-[#DCE5DE] bg-white px-3 py-1.5 text-xs text-[#607E6A]"
// //                     >
// //                       {tag}
// //                     </span>
// //                   ))}
// //                 </div>
// //               </div>
// //             )}
// //           </section>
// //         </div>

// //         {/* Full description */}
// //         <section className="mt-14 rounded-2xl border border-[#E6EBE7] bg-white p-6 sm:p-8">
// //           <h2 className="text-2xl font-extrabold text-[#394740]">
// //             Product Description
// //           </h2>

// //           <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#77837A]">
// //             {product.fullDescription ||
// //               product.shortDescription ||
// //               "No additional description is available."}
// //           </div>
// //         </section>
// //       </div>
// //     </main>
// //   );
// // }



// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import Image from "next/image";
// import Link from "next/link";

// import {
//   ArrowLeft,
//   CheckCircle2,
//   FileText,
//   PackageOpen,
//   ShoppingBag,
//   Star,
//   Tag,
//   CalendarDays,
//   UserRound,
//   Pencil,
//   Trash2,
//   MessageSquare,
//   Send,
//   X,
//   ShieldCheck,
// } from "lucide-react";

// import type { PublicProductDetails } from "@/types/featured-product";

// import {
//   productReviewsApi,
//   type ProductReview,
//   type BuyerReview,
// } from "@/lib/product-reviews-api";

// interface ProductDetailsViewProps {
//   product: PublicProductDetails;
//   isAuthenticated: boolean;
//   onBuyNow: () => void;
//   purchaseLoading?: boolean;
// }

// function formatPrice(price: number): string {
//   return new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: "USD",
//     maximumFractionDigits: 2,
//   }).format(price);
// }

// function formatDate(date: string | null): string {
//   if (!date) return "Not available";

//   const parsedDate = new Date(date);

//   if (Number.isNaN(parsedDate.getTime())) {
//     return "Not available";
//   }

//   return new Intl.DateTimeFormat("en-US", {
//     year: "numeric",
//     month: "long",
//     day: "numeric",
//   }).format(parsedDate);
// }

// function ReviewStars({
//   rating,
//   interactive = false,
//   onChange,
// }: {
//   rating: number;
//   interactive?: boolean;
//   onChange?: (rating: number) => void;
// }) {
//   return (
//     <div className="flex items-center gap-1">
//       {[1, 2, 3, 4, 5].map((value) =>
//         interactive ? (
//           <button
//             key={value}
//             type="button"
//             onClick={() => onChange?.(value)}
//             aria-label={`Rate ${value} out of 5`}
//             aria-pressed={rating === value}
//             className="rounded p-0.5 transition hover:scale-110"
//           >
//             <Star
//               size={23}
//               className={
//                 value <= rating
//                   ? "fill-[#E6AD43] text-[#E6AD43]"
//                   : "text-[#CBD5CD]"
//               }
//             />
//           </button>
//         ) : (
//           <Star
//             key={value}
//             size={15}
//             className={
//               value <= rating
//                 ? "fill-[#E6AD43] text-[#E6AD43]"
//                 : "text-[#CBD5CD]"
//             }
//           />
//         )
//       )}
//     </div>
//   );
// }

// function ReviewCard({
//   review,
//   ownReview,
//   onEdit,
//   onDelete,
// }: {
//   review: ProductReview;
//   ownReview: boolean;
//   onEdit?: () => void;
//   onDelete?: () => void;
// }) {
//   return (
//     <article className="rounded-xl border border-[#E6EBE7] bg-white p-5">
//       <div className="flex flex-wrap items-start justify-between gap-3">
//         <div className="flex min-w-0 items-center gap-3">
//           {review.buyerImage ? (
//             <Image
//               src={review.buyerImage}
//               alt={review.buyerName}
//               width={42}
//               height={42}
//               className="h-10 w-10 rounded-full object-cover"
//               unoptimized
//             />
//           ) : (
//             <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#E8EEE9] text-[#607E6A]">
//               <UserRound size={19} />
//             </div>
//           )}

//           <div className="min-w-0">
//             <p className="truncate text-sm font-bold text-[#394740]">
//               {review.buyerName}
//             </p>

//             <div className="mt-1 flex flex-wrap items-center gap-2">
//               <ReviewStars rating={review.rating} />

//               <span className="flex items-center gap-1 text-[10px] font-semibold text-[#607E6A]">
//                 <ShieldCheck size={12} />
//                 Verified purchase
//               </span>
//             </div>
//           </div>
//         </div>

//         <span className="text-xs text-[#89938C]">
//           {formatDate(review.createdAt)}
//         </span>
//       </div>

//       {review.title && (
//         <h3 className="mt-4 text-sm font-bold text-[#394740]">
//           {review.title}
//         </h3>
//       )}

//       <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#77837A]">
//         {review.comment}
//       </p>

//       {review.updatedAt &&
//         review.updatedAt !== review.createdAt && (
//           <p className="mt-2 text-[10px] text-[#89938C]">
//             Edited on {formatDate(review.updatedAt)}
//           </p>
//         )}

//       {ownReview && (
//         <div className="mt-4 flex gap-3 border-t border-[#EDF0ED] pt-3">
//           <button
//             type="button"
//             onClick={onEdit}
//             className="inline-flex items-center gap-1.5 text-xs font-bold text-[#607E6A] hover:text-[#394740]"
//           >
//             <Pencil size={13} />
//             Edit
//           </button>

//           <button
//             type="button"
//             onClick={onDelete}
//             className="inline-flex items-center gap-1.5 text-xs font-bold text-red-500 hover:text-red-700"
//           >
//             <Trash2 size={13} />
//             Delete
//           </button>
//         </div>
//       )}
//     </article>
//   );
// }

// export default function ProductDetailsView({
//   product,
//   isAuthenticated,
//   onBuyNow,
//   purchaseLoading = false,
// }: ProductDetailsViewProps) {
//   const images = useMemo(
//     () =>
//       [product.thumbnail, ...product.previewImages].filter(
//         (image, index, array) =>
//           Boolean(image) && array.indexOf(image) === index
//       ),
//     [product.thumbnail, product.previewImages]
//   );

//   const [selectedImage, setSelectedImage] = useState(
//     images[0] || ""
//   );

//   const [reviews, setReviews] = useState<ProductReview[]>([]);
//   const [averageRating, setAverageRating] = useState(
//     product.averageRating
//   );
//   const [totalReviews, setTotalReviews] = useState(
//     product.totalReviews
//   );

//   const [myReview, setMyReview] = useState<BuyerReview | null>(
//     null
//   );

//   const [canReview, setCanReview] = useState(false);

//   const [reviewsLoading, setReviewsLoading] = useState(true);
//   const [reviewError, setReviewError] = useState("");

//   const [reviewFormOpen, setReviewFormOpen] = useState(false);
//   const [editingReview, setEditingReview] = useState(false);

//   const [rating, setRating] = useState(5);
//   const [title, setTitle] = useState("");
//   const [comment, setComment] = useState("");

//   const [submitting, setSubmitting] = useState(false);
//   const [deleting, setDeleting] = useState(false);
//   const [formError, setFormError] = useState("");
//   const [formMessage, setFormMessage] = useState("");

//   const hasDiscount =
//     product.discountPrice !== null &&
//     product.discountPrice >= 0 &&
//     product.discountPrice < product.regularPrice;

//   const currentPrice = hasDiscount
//     ? product.discountPrice!
//     : product.regularPrice;

//   const discountPercentage =
//     hasDiscount && product.regularPrice > 0
//       ? Math.round(
//           ((product.regularPrice - currentPrice) /
//             product.regularPrice) *
//             100
//         )
//       : 0;

//   const lastUpdated = product.updatedAt || product.createdAt;

//   // ============================================
//   // LOAD PUBLIC REVIEWS AND BUYER'S OWN REVIEW
//   // ============================================

//   const loadReviews = useCallback(async () => {
//     try {
//       setReviewsLoading(true);
//       setReviewError("");

//       const publicResult =
//         await productReviewsApi.getPublicReviews(product.id);

//       setReviews(publicResult.reviews);
//       setAverageRating(publicResult.averageRating);
//       setTotalReviews(publicResult.totalReviews);

//       if (isAuthenticated) {
//         try {
//           const buyerResult =
//             await productReviewsApi.getBuyerReviews();

//           const existingReview = buyerResult.reviews.find(
//             (review) => review.productId === product.id
//           );

//           const eligible = buyerResult.eligibleProducts.some(
//             (item) => item.productId === product.id
//           );

//           setMyReview(existingReview || null);
//           setCanReview(eligible || Boolean(existingReview));
//         } catch {
//           setMyReview(null);
//           setCanReview(false);
//         }
//       } else {
//         setMyReview(null);
//         setCanReview(false);
//       }
//     } catch (error) {
//       setReviewError(
//         error instanceof Error
//           ? error.message
//           : "Unable to load reviews."
//       );
//     } finally {
//       setReviewsLoading(false);
//     }
//   }, [product.id, isAuthenticated]);

//   useEffect(() => {
//     void loadReviews();
//   }, [loadReviews]);

//   // ============================================
//   // OPEN REVIEW FORM
//   // ============================================

//   function openReviewForm() {
//     if (myReview) {
//       setRating(myReview.rating);
//       setTitle(myReview.title || "");
//       setComment(myReview.comment);
//       setEditingReview(true);
//     } else {
//       setRating(5);
//       setTitle("");
//       setComment("");
//       setEditingReview(false);
//     }

//     setFormError("");
//     setFormMessage("");
//     setReviewFormOpen(true);
//   }

//   // ============================================
//   // SUBMIT OR UPDATE REVIEW
//   // ============================================

//   async function handleSubmitReview(
//     event: React.FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     setFormError("");
//     setFormMessage("");

//     const cleanTitle = title.trim();
//     const cleanComment = comment.trim();

//     if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
//       setFormError("Please select a rating.");
//       return;
//     }

//     if (cleanComment.length < 5) {
//       setFormError(
//         "Your review must contain at least 5 characters."
//       );
//       return;
//     }

//     if (cleanComment.length > 2000 || cleanTitle.length > 100) {
//       setFormError("Your review is too long.");
//       return;
//     }

//     try {
//       setSubmitting(true);

//       if (editingReview && myReview) {
//         await productReviewsApi.updateReview(myReview._id, {
//           rating,
//           title: cleanTitle,
//           comment: cleanComment,
//         });

//         setFormMessage("Your review has been updated.");
//       } else {
//         await productReviewsApi.createReview({
//           productId: product.id,
//           rating,
//           title: cleanTitle,
//           comment: cleanComment,
//         });

//         setFormMessage("Your review has been submitted.");
//       }

//       setReviewFormOpen(false);

//       await loadReviews();
//     } catch (error) {
//       setFormError(
//         error instanceof Error
//           ? error.message
//           : "Unable to submit your review."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   // ============================================
//   // DELETE REVIEW
//   // ============================================

//   async function handleDeleteReview() {
//     if (!myReview) return;

//     const confirmed = window.confirm(
//       "Are you sure you want to delete your review?"
//     );

//     if (!confirmed) return;

//     try {
//       setDeleting(true);
//       setFormError("");

//       await productReviewsApi.deleteReview(myReview._id);

//       setMyReview(null);
//       setCanReview(false);
//       setReviewFormOpen(false);

//       await loadReviews();

//       setFormMessage("Your review has been deleted.");
//     } catch (error) {
//       setFormError(
//         error instanceof Error
//           ? error.message
//           : "Unable to delete your review."
//       );
//     } finally {
//       setDeleting(false);
//     }
//   }

//   return (
//     <main className="min-h-screen bg-[#F8FAF8] px-4 py-10 sm:px-6 lg:px-8">
//       <div className="mx-auto max-w-7xl">
//         <Link
//           href="/explore"
//           className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
//         >
//           <ArrowLeft size={17} />
//           Back to Explore
//         </Link>

//         <div className="grid gap-10 lg:grid-cols-2">
//           {/* PRODUCT GALLERY */}

//           <section aria-label="Product image gallery">
//             <div className="relative aspect-square overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white">
//               {selectedImage ? (
//                 <Image
//                   src={selectedImage}
//                   alt={product.productName}
//                   fill
//                   priority
//                   sizes="(max-width: 1024px) 100vw, 50vw"
//                   className="object-cover"
//                   unoptimized
//                 />
//               ) : (
//                 <div className="flex h-full items-center justify-center">
//                   <PackageOpen
//                     size={60}
//                     className="text-[#9AA99E]"
//                   />
//                 </div>
//               )}

//               {hasDiscount && (
//                 <span className="absolute left-4 top-4 rounded-full bg-[#394740] px-4 py-2 text-xs font-bold text-white shadow-sm">
//                   Save {discountPercentage}%
//                 </span>
//               )}
//             </div>

//             {images.length > 1 && (
//               <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
//                 {images.map((image, index) => (
//                   <button
//                     key={`${image}-${index}`}
//                     type="button"
//                     onClick={() => setSelectedImage(image)}
//                     aria-label={`View product image ${index + 1}`}
//                     aria-pressed={selectedImage === image}
//                     className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
//                       selectedImage === image
//                         ? "border-[#607E6A]"
//                         : "border-transparent hover:border-[#C9D5CC]"
//                     }`}
//                   >
//                     <Image
//                       src={image}
//                       alt={`${product.productName} preview ${index + 1}`}
//                       fill
//                       sizes="120px"
//                       className="object-cover"
//                       unoptimized
//                     />
//                   </button>
//                 ))}
//               </div>
//             )}
//           </section>

//           {/* PRODUCT INFORMATION */}

//           <section>
//             <span className="inline-flex rounded-full bg-[#E8EEE9] px-3 py-1.5 text-xs font-bold text-[#607E6A]">
//               {product.category}
//             </span>

//             <h1 className="mt-4 text-3xl font-extrabold leading-tight text-[#394740] sm:text-4xl">
//               {product.productName}
//             </h1>

//             <div className="mt-4 flex flex-wrap items-center gap-3">
//               <div className="flex items-center gap-1.5">
//                 <Star className="fill-[#E6AD43] text-[#E6AD43]" size={18} />

//                 <span className="font-bold text-[#394740]">
//                   {averageRating > 0
//                     ? averageRating.toFixed(1)
//                     : "New"}
//                 </span>

//                 <span className="text-sm text-[#89938C]">
//                   ({totalReviews} verified reviews)
//                 </span>
//               </div>
//             </div>

//             <p className="mt-6 text-base leading-7 text-[#77837A]">
//               {product.shortDescription ||
//                 "Explore this digital product from PixelMart."}
//             </p>

//             {/* PRICE AND PURCHASE */}

//             <div className="mt-7 rounded-2xl border border-[#E6EBE7] bg-white p-5 sm:p-6">
//               <div className="flex flex-wrap items-end gap-3">
//                 <span className="text-3xl font-extrabold text-[#394740]">
//                   {formatPrice(currentPrice)}
//                 </span>

//                 {hasDiscount && (
//                   <>
//                     <span className="pb-1 text-base text-[#89938C] line-through">
//                       {formatPrice(product.regularPrice)}
//                     </span>

//                     <span className="mb-1 rounded-full bg-[#E8EEE9] px-2.5 py-1 text-xs font-bold text-[#607E6A]">
//                       {discountPercentage}% OFF
//                     </span>
//                   </>
//                 )}
//               </div>

//               <button
//                 type="button"
//                 onClick={onBuyNow}
//                 disabled={purchaseLoading}
//                 className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-4 font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
//               >
//                 <ShoppingBag size={19} />

//                 {purchaseLoading
//                   ? "Please wait..."
//                   : isAuthenticated
//                     ? "Buy Now"
//                     : "Sign in to Purchase"}
//               </button>

//               <p className="mt-3 flex items-center justify-center gap-2 text-center text-xs text-[#89938C]">
//                 <CheckCircle2 size={14} />

//                 {isAuthenticated
//                   ? "Continue securely to checkout."
//                   : "Sign in is required before purchasing."}
//               </p>
//             </div>

//             {/* SELLER */}

//             <div className="mt-6 rounded-2xl border border-[#E6EBE7] bg-white p-5">
//               <p className="text-xs font-bold uppercase tracking-wider text-[#89938C]">
//                 Created by
//               </p>

//               <div className="mt-3 flex items-center gap-3">
//                 {product.seller.image ? (
//                   <Image
//                     src={product.seller.image}
//                     alt={product.seller.name}
//                     width={48}
//                     height={48}
//                     className="h-12 w-12 rounded-full object-cover"
//                     unoptimized
//                   />
//                 ) : (
//                   <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E8EEE9] text-[#607E6A]">
//                     <UserRound size={22} />
//                   </div>
//                 )}

//                 <div className="min-w-0">
//                   <p className="truncate font-bold text-[#394740]">
//                     {product.seller.name}
//                   </p>

//                   <p className="text-xs text-[#89938C]">
//                     PixelMart Creator
//                   </p>
//                 </div>
//               </div>
//             </div>

//             {/* FILE INFORMATION */}

//             <div className="mt-6 grid grid-cols-2 gap-3">
//               <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
//                 <FileText size={19} className="text-[#607E6A]" />

//                 <p className="mt-2 text-xs text-[#89938C]">
//                   File type
//                 </p>

//                 <p className="mt-1 break-words font-semibold text-[#394740]">
//                   {product.fileType || "Digital"}
//                 </p>
//               </div>

//               <div className="rounded-xl border border-[#E6EBE7] bg-white p-4">
//                 <PackageOpen size={19} className="text-[#607E6A]" />

//                 <p className="mt-2 text-xs text-[#89938C]">
//                   File size
//                 </p>

//                 <p className="mt-1 font-semibold text-[#394740]">
//                   {product.fileSize > 0
//                     ? `${product.fileSize} MB`
//                     : "Not specified"}
//                 </p>
//               </div>
//             </div>

//             {/* LAST UPDATED */}

//             <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#E6EBE7] bg-white p-4 text-sm text-[#77837A]">
//               <CalendarDays
//                 size={17}
//                 className="shrink-0 text-[#607E6A]"
//               />

//               <span>
//                 Last updated:{" "}
//                 <span className="font-semibold text-[#394740]">
//                   {formatDate(lastUpdated)}
//                 </span>
//               </span>
//             </div>

//             {/* TAGS */}

//             {product.tags.length > 0 && (
//               <div className="mt-6">
//                 <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[#394740]">
//                   <Tag size={16} />
//                   Product tags
//                 </h2>

//                 <div className="flex flex-wrap gap-2">
//                   {product.tags.map((tag, index) => (
//                     <span
//                       key={`${tag}-${index}`}
//                       className="rounded-full border border-[#DCE5DE] bg-white px-3 py-1.5 text-xs text-[#607E6A]"
//                     >
//                       {tag}
//                     </span>
//                   ))}
//                 </div>
//               </div>
//             )}
//           </section>
//         </div>

//         {/* FULL DESCRIPTION */}

//         <section className="mt-14 rounded-2xl border border-[#E6EBE7] bg-white p-6 sm:p-8">
//           <h2 className="text-2xl font-extrabold text-[#394740]">
//             Product Description
//           </h2>

//           <div className="mt-4 whitespace-pre-wrap text-sm leading-7 text-[#77837A]">
//             {product.fullDescription ||
//               product.shortDescription ||
//               "No additional description is available."}
//           </div>
//         </section>

//         {/* ========================================
//             CUSTOMER REVIEWS
//         ======================================== */}

//         <section
//           id="customer-reviews"
//           className="mt-10 rounded-2xl border border-[#E6EBE7] bg-white p-6 sm:p-8"
//         >
//           <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
//             <div>
//               <div className="flex items-center gap-2">
//                 <MessageSquare
//                   size={21}
//                   className="text-[#607E6A]"
//                 />

//                 <h2 className="text-2xl font-extrabold text-[#394740]">
//                   Customer Reviews
//                 </h2>
//               </div>

//               <p className="mt-2 text-sm text-[#89938C]">
//                 Reviews from customers who purchased this product.
//               </p>
//             </div>

//             <div className="rounded-xl bg-[#F1F5F1] px-5 py-3">
//               <div className="flex items-center gap-2">
//                 <Star
//                   size={21}
//                   className="fill-[#E6AD43] text-[#E6AD43]"
//                 />

//                 <span className="text-2xl font-extrabold text-[#394740]">
//                   {averageRating > 0
//                     ? averageRating.toFixed(1)
//                     : "N/A"}
//                 </span>
//               </div>

//               <p className="mt-1 text-xs text-[#89938C]">
//                 {totalReviews} verified reviews
//               </p>
//             </div>
//           </div>

//           {/* Review feedback */}

//           {formMessage && (
//             <div className="mt-5 rounded-xl border border-[#C9DCCB] bg-[#F1F7F1] p-3 text-sm text-[#496C50]">
//               {formMessage}
//             </div>
//           )}

//           {formError && !reviewFormOpen && (
//             <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-600">
//               {formError}
//             </div>
//           )}

//           {/* Review action */}

//           <div className="mt-6">
//             {!isAuthenticated ? (
//               <div className="rounded-xl border border-[#E6EBE7] bg-[#F8FAF8] p-5">
//                 <p className="text-sm font-semibold text-[#394740]">
//                   Purchased this product?
//                 </p>

//                 <p className="mt-1 text-xs leading-5 text-[#89938C]">
//                   Sign in to your buyer account to submit a verified review.
//                 </p>

//                 <Link
//                   href={`/login?callbackURL=${encodeURIComponent(
//                     `/products/${product.id}`
//                   )}`}
//                   className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#607E6A]"
//                 >
//                   Sign in to Review
//                 </Link>
//               </div>
//             ) : canReview ? (
//               <div className="rounded-xl border border-[#DCE5DD] bg-[#F8FAF8] p-5">
//                 <p className="text-sm font-bold text-[#394740]">
//                   {myReview
//                     ? "You have reviewed this product."
//                     : "Share your experience"}
//                 </p>

//                 <p className="mt-1 text-xs text-[#89938C]">
//                   {myReview
//                     ? "You can update or delete your review."
//                     : "Your review will be marked as a verified purchase."}
//                 </p>

//                 {!reviewFormOpen && (
//                   <button
//                     type="button"
//                     onClick={openReviewForm}
//                     className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#607E6A]"
//                   >
//                     <Pencil size={14} />
//                     {myReview ? "Edit My Review" : "Write a Review"}
//                   </button>
//                 )}
//               </div>
//             ) : (
//               <div className="rounded-xl border border-[#E6EBE7] bg-[#F8FAF8] p-5">
//                 <p className="text-sm font-semibold text-[#394740]">
//                   Reviews are for verified buyers
//                 </p>

//                 <p className="mt-1 text-xs leading-5 text-[#89938C]">
//                   You can submit a review after successfully purchasing this product.
//                 </p>
//               </div>
//             )}
//           </div>

//           {/* Review form */}

//           {reviewFormOpen && (
//             <form
//               onSubmit={handleSubmitReview}
//               className="mt-5 rounded-xl border border-[#DCE5DD] bg-white p-5"
//             >
//               <div className="flex items-center justify-between gap-3">
//                 <h3 className="font-bold text-[#394740]">
//                   {editingReview
//                     ? "Edit Your Review"
//                     : "Write Your Review"}
//                 </h3>

//                 <button
//                   type="button"
//                   onClick={() => {
//                     setReviewFormOpen(false);
//                     setFormError("");
//                   }}
//                   className="rounded-lg p-2 text-[#89938C] hover:bg-[#F1F5F1]"
//                   aria-label="Close review form"
//                 >
//                   <X size={18} />
//                 </button>
//               </div>

//               <div className="mt-5">
//                 <label className="text-xs font-bold text-[#394740]">
//                   Your rating
//                 </label>

//                 <div className="mt-2">
//                   <ReviewStars
//                     rating={rating}
//                     interactive
//                     onChange={setRating}
//                   />
//                 </div>
//               </div>

//               <div className="mt-5">
//                 <label
//                   htmlFor="review-title"
//                   className="text-xs font-bold text-[#394740]"
//                 >
//                   Review title (optional)
//                 </label>

//                 <input
//                   id="review-title"
//                   type="text"
//                   maxLength={100}
//                   value={title}
//                   onChange={(event) => setTitle(event.target.value)}
//                   placeholder="Summarize your experience"
//                   className="mt-2 w-full rounded-xl border border-[#DCE5DD] px-4 py-3 text-sm text-[#394740] outline-none transition placeholder:text-[#A2ACA4] focus:border-[#607E6A]"
//                 />
//               </div>

//               <div className="mt-4">
//                 <label
//                   htmlFor="review-comment"
//                   className="text-xs font-bold text-[#394740]"
//                 >
//                   Your review
//                 </label>

//                 <textarea
//                   id="review-comment"
//                   required
//                   minLength={5}
//                   maxLength={2000}
//                   rows={5}
//                   value={comment}
//                   onChange={(event) => setComment(event.target.value)}
//                   placeholder="Share your experience with this product..."
//                   className="mt-2 w-full resize-y rounded-xl border border-[#DCE5DD] px-4 py-3 text-sm leading-6 text-[#394740] outline-none transition placeholder:text-[#A2ACA4] focus:border-[#607E6A]"
//                 />

//                 <p className="mt-1 text-right text-[10px] text-[#89938C]">
//                   {comment.length}/2000
//                 </p>
//               </div>

//               {formError && (
//                 <p className="mt-3 text-xs font-medium text-red-500">
//                   {formError}
//                 </p>
//               )}

//               <div className="mt-5 flex flex-wrap gap-3">
//                 <button
//                   type="submit"
//                   disabled={submitting}
//                   className="inline-flex items-center gap-2 rounded-xl bg-[#394740] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
//                 >
//                   <Send size={14} />

//                   {submitting
//                     ? "Submitting..."
//                     : editingReview
//                       ? "Update Review"
//                       : "Submit Review"}
//                 </button>

//                 <button
//                   type="button"
//                   disabled={submitting}
//                   onClick={() => setReviewFormOpen(false)}
//                   className="rounded-xl border border-[#DCE5DD] px-5 py-3 text-xs font-bold text-[#607E6A] transition hover:bg-[#F1F5F1]"
//                 >
//                   Cancel
//                 </button>
//               </div>
//             </form>
//           )}

//           {/* Existing buyer review deletion */}

//           {myReview && !reviewFormOpen && (
//             <div className="mt-4">
//               <button
//                 type="button"
//                 disabled={deleting}
//                 onClick={handleDeleteReview}
//                 className="inline-flex items-center gap-2 text-xs font-semibold text-red-500 transition hover:text-red-700 disabled:opacity-50"
//               >
//                 <Trash2 size={14} />
//                 {deleting ? "Deleting..." : "Delete My Review"}
//               </button>
//             </div>
//           )}

//           {/* Reviews list */}

//           <div className="mt-8 border-t border-[#EDF0ED] pt-7">
//             <h3 className="mb-5 text-lg font-bold text-[#394740]">
//               All Reviews ({totalReviews})
//             </h3>

//             {reviewsLoading ? (
//               <div className="space-y-4">
//                 {[1, 2].map((item) => (
//                   <div
//                     key={item}
//                     className="animate-pulse rounded-xl border border-[#E6EBE7] p-5"
//                   >
//                     <div className="h-10 w-40 rounded bg-[#E8EEE9]" />
//                     <div className="mt-4 h-4 w-3/4 rounded bg-[#E8EEE9]" />
//                     <div className="mt-3 h-12 rounded bg-[#E8EEE9]" />
//                   </div>
//                 ))}
//               </div>
//             ) : reviewError ? (
//               <div className="rounded-xl border border-red-100 bg-red-50 p-5">
//                 <p className="text-sm text-red-600">
//                   {reviewError}
//                 </p>

//                 <button
//                   type="button"
//                   onClick={() => void loadReviews()}
//                   className="mt-3 text-xs font-bold text-[#394740] underline"
//                 >
//                   Try again
//                 </button>
//               </div>
//             ) : reviews.length === 0 ? (
//               <div className="rounded-xl border border-dashed border-[#CBD8CD] bg-[#F8FAF8] px-5 py-12 text-center">
//                 <MessageSquare
//                   size={34}
//                   className="mx-auto text-[#A8BFAE]"
//                 />

//                 <h4 className="mt-4 font-bold text-[#394740]">
//                   No reviews yet
//                 </h4>

//                 <p className="mt-2 text-xs text-[#89938C]">
//                   Be among the first verified buyers to share an experience.
//                 </p>
//               </div>
//             ) : (
//               <div className="space-y-4">
//                 {reviews.map((review) => (
//                   <ReviewCard
//                     key={review._id}
//                     review={review}
//                     ownReview={myReview?._id === review._id}
//                     onEdit={openReviewForm}
//                     onDelete={handleDeleteReview}
//                   />
//                 ))}
//               </div>
//             )}
//           </div>
//         </section>
//       </div>
//     </main>
//   );
// }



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

// import type {
//   PublicProductDetails,
// } from "@/types/featured-product";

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
// // ============================================

// function formatDate(date?: string | Date): string {
//   if (!date) return "Not available";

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
//       [
//         product.thumbnail,
//         ...(product.previewImages || []),
//       ].filter(
//         (image, index, array) =>
//           Boolean(image) && array.indexOf(image) === index
//       ),
//     [product.thumbnail, product.previewImages]
//   );

//   const [selectedImage, setSelectedImage] = useState(
//     images[0] || ""
//   );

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

//   const finalPrice = hasDiscount
//     ? discountPrice
//     : regularPrice;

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

//         {/* ========================================
//             BACK BUTTON
//         ======================================== */}

//         <Link
//           href="/explore"
//           className="mb-8 inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition hover:text-[#394740]"
//         >
//           <ArrowLeft size={17} />
//           Back to Explore Products
//         </Link>

//         {/* ========================================
//             PRODUCT CONTENT
//         ======================================== */}

//         <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">

//           {/* ======================================
//               PRODUCT IMAGE GALLERY
//           ====================================== */}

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

//           {/* ======================================
//               PRODUCT INFORMATION
//           ====================================== */}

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

//             {/* ==================================
//                 SELLER INFORMATION
//             ================================== */}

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

//             {/* ==================================
//                 FILE INFORMATION
//             ================================== */}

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

//         {/* ========================================
//             PRODUCT TAGS
//         ======================================== */}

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

//         {/* ========================================
//             FULL DESCRIPTION
//         ======================================== */}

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

//         {/* ========================================
//             REVIEW SUMMARY
//         ======================================== */}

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
  PackageOpen,
  RefreshCw,
  ShoppingBag,
  Star,
  Tag,
  UserRound,
} from "lucide-react";

import type { PublicProductDetails } from "@/types/featured-product";

interface ProductDetailsViewProps {
  product: PublicProductDetails;
  isAuthenticated: boolean;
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
// FIXED: ACCEPTS NULL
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
// PRODUCT DETAILS VIEW
// ============================================

export default function ProductDetailsView({
  product,
  isAuthenticated,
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

  const [selectedImage, setSelectedImage] = useState(images[0] || "");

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

  const finalPrice = hasDiscount ? discountPrice : regularPrice;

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

  const sellerName = product.seller?.name || "PixelMart Creator";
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

              {/* BUY NOW */}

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

              {!isAuthenticated && (
                <p className="mt-4 text-center text-xs text-[#8A988D]">
                  Please{" "}
                  <Link
                    href={`/login?callbackURL=${encodeURIComponent(
                      `/products/${product.id}`
                    )}`}
                    className="font-semibold text-[#607E6A] underline underline-offset-2 hover:text-[#394740]"
                  >
                    sign in
                  </Link>{" "}
                  before purchasing.
                </p>
              )}

              <div className="mt-5 flex items-center justify-center gap-2 text-xs text-[#8A988D]">
                <CheckCircle2
                  size={15}
                  className="text-[#607E6A]"
                />
                Secure checkout through Stripe
              </div>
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
                {totalReviews === 1 ? "review" : "reviews"} have been
                submitted for this product.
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
