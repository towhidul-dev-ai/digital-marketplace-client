
// "use client";

// import { useCallback, useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   AlertCircle,
//   ArrowRight,
//   CheckCircle2,
//   Clock3,
//   Loader2,
//   Store,
//   XCircle,
// } from "lucide-react";
// import { toast } from "sonner";

// import { sellerApplicationApi } from "@/lib/seller-application-api";
// import type {
//   SellerApplication,
//   SubmitSellerApplicationInput,
// } from "@/lib/seller-application-api";

// import { authClient } from "@/lib/auth-client";

// const initialForm: SubmitSellerApplicationInput = {
//   storeName: "",
//   storeDescription: "",
//   businessEmail: "",
//   website: "",
// };

// export default function BecomeSellerPage() {
//   const { data: session, isPending: sessionLoading } =
//     authClient.useSession();

//   const [application, setApplication] =
//     useState<SellerApplication | null>(null);

//   const [form, setForm] = useState(initialForm);
//   const [loading, setLoading] = useState(true);
//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState("");

//   const userRole = session?.user
//     ? (session.user as typeof session.user & {
//         role?: string;
//       }).role
//     : undefined;

//   const loadApplication = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const result = await sellerApplicationApi.getMyApplication();

//       if (result.success && result.application) {
//         setApplication(result.application);

//         setForm({
//           storeName: result.application.storeName,
//           storeDescription: result.application.storeDescription,
//           businessEmail: result.application.businessEmail || "",
//           website: result.application.website || "",
//         });
//       } else {
//         setApplication(null);
//       }
//     } catch (err) {
//       const message =
//         err instanceof Error
//           ? err.message
//           : "Unable to load your application.";

//       setError(message);
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (!sessionLoading && session?.user && userRole === "buyer") {
//       void loadApplication();
//     } else if (!sessionLoading) {
//       setLoading(false);
//     }
//   }, [sessionLoading, session, userRole, loadApplication]);

//   function updateField(
//     field: keyof SubmitSellerApplicationInput,
//     value: string
//   ) {
//     setForm((previous) => ({
//       ...previous,
//       [field]: value,
//     }));
//   }

//   async function handleSubmit(
//     event: React.FormEvent<HTMLFormElement>
//   ) {
//     event.preventDefault();

//     if (submitting) return;

//     if (!form.storeName.trim() || !form.storeDescription.trim()) {
//       toast.error("Store name and description are required.");
//       return;
//     }

//     try {
//       setSubmitting(true);

//       const result =
//         await sellerApplicationApi.submitApplication({
//           storeName: form.storeName.trim(),
//           storeDescription: form.storeDescription.trim(),
//           businessEmail: form.businessEmail.trim(),
//           website: form.website.trim(),
//         });

//       if (result.success) {
//         toast.success(result.message || "Application submitted.");
//         await loadApplication();
//       }
//     } catch (err) {
//       toast.error(
//         err instanceof Error
//           ? err.message
//           : "Unable to submit application."
//       );
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   if (sessionLoading || loading) {
//     return (
//       <div className="flex min-h-[60vh] items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-[#607E6A]" />
//       </div>
//     );
//   }

//   if (!session?.user) {
//     return (
//       <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
//         <Store className="mb-4 h-12 w-12 text-[#607E6A]" />
//         <h1 className="text-2xl font-bold text-[#394740]">
//           Become a PixelMart Seller
//         </h1>
//         <p className="mt-2 text-gray-600">
//           Please sign in with your buyer account to apply.
//         </p>
//         <Link
//           href="/login?callbackURL=%2Fbecome-seller"
//           className="mt-6 rounded-xl bg-[#394740] px-6 py-3 font-semibold text-white hover:bg-[#607E6A]"
//         >
//           Sign In
//         </Link>
//       </main>
//     );
//   }

//   if (userRole === "seller") {
//     return (
//       <main className="mx-auto max-w-3xl px-4 py-20 text-center">
//         <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
//         <h1 className="mt-4 text-2xl font-bold text-[#394740]">
//           You are already a seller!
//         </h1>
//         <p className="mt-2 text-gray-600">
//           Your seller account is active.
//         </p>
//         <Link
//           href="/dashboard/seller"
//           className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-6 py-3 text-white"
//         >
//           Go to Seller Dashboard <ArrowRight size={18} />
//         </Link>
//       </main>
//     );
//   }

//   if (userRole !== "buyer") {
//     return (
//       <main className="mx-auto max-w-3xl px-4 py-20 text-center">
//         <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
//         <h1 className="mt-4 text-xl font-bold text-[#394740]">
//           This page is only available to buyer accounts.
//         </h1>
//       </main>
//     );
//   }

//   if (error && !application) {
//     return (
//       <main className="mx-auto max-w-3xl px-4 py-20 text-center">
//         <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
//         <p className="mt-4 text-gray-700">{error}</p>
//         <button
//           onClick={() => void loadApplication()}
//           className="mt-5 rounded-xl bg-[#394740] px-5 py-3 text-white"
//         >
//           Try Again
//         </button>
//       </main>
//     );
//   }

//   const isPending = application?.status === "pending";
//   const isRejected = application?.status === "rejected";

//   return (
//     <main className="min-h-screen bg-[#F8FAF8] px-4 py-12">
//       <div className="mx-auto max-w-3xl">
//         <div className="mb-8">
//           <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
//             <Store size={25} />
//           </div>

//           <h1 className="text-3xl font-bold text-[#394740]">
//             Become a PixelMart Seller
//           </h1>

//           <p className="mt-2 text-gray-600">
//             Tell us about your store and the digital products you
//             want to offer on PixelMart.
//           </p>
//         </div>

//         {application && (
//           <div className="mb-7 rounded-2xl border border-gray-200 bg-white p-5">
//             <div className="flex items-center gap-3">
//               {isPending ? (
//                 <Clock3 className="h-6 w-6 text-amber-600" />
//               ) : isRejected ? (
//                 <XCircle className="h-6 w-6 text-red-600" />
//               ) : (
//                 <CheckCircle2 className="h-6 w-6 text-green-600" />
//               )}

//               <div>
//                 <p className="font-semibold text-[#394740]">
//                   Application status
//                 </p>
//                 <p className="mt-0.5 text-sm capitalize text-gray-600">
//                   {application.status}
//                 </p>
//               </div>
//             </div>

//             {isPending && (
//               <p className="mt-3 text-sm text-gray-600">
//                 Your application is awaiting administrator review.
//                 You cannot access seller features until it is approved.
//               </p>
//             )}

//             {isRejected && (
//               <div className="mt-4 rounded-xl bg-red-50 p-4">
//                 <p className="font-semibold text-red-800">
//                   Administrator feedback
//                 </p>
//                 <p className="mt-1 text-sm text-red-700">
//                   {application.rejectionReason ||
//                     "Please review your application and resubmit it."}
//                 </p>
//               </div>
//             )}

//             {application.status === "approved" && (
//               <Link
//                 href="/dashboard/seller"
//                 className="mt-4 inline-flex items-center gap-2 font-semibold text-[#607E6A]"
//               >
//                 Open Seller Dashboard <ArrowRight size={17} />
//               </Link>
//             )}
//           </div>
//         )}

//         {!isPending && application?.status !== "approved" && (
//           <form
//             onSubmit={handleSubmit}
//             className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
//           >
//             <div>
//               <label
//                 htmlFor="storeName"
//                 className="mb-2 block text-sm font-semibold text-[#394740]"
//               >
//                 Store Name *
//               </label>
//               <input
//                 id="storeName"
//                 type="text"
//                 required
//                 maxLength={100}
//                 value={form.storeName}
//                 onChange={(event) =>
//                   updateField("storeName", event.target.value)
//                 }
//                 placeholder="Enter your store name"
//                 className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
//               />
//             </div>

//             <div>
//               <label
//                 htmlFor="storeDescription"
//                 className="mb-2 block text-sm font-semibold text-[#394740]"
//               >
//                 Store Description *
//               </label>
//               <textarea
//                 id="storeDescription"
//                 required
//                 rows={5}
//                 maxLength={2000}
//                 value={form.storeDescription}
//                 onChange={(event) =>
//                   updateField(
//                     "storeDescription",
//                     event.target.value
//                   )
//                 }
//                 placeholder="Describe your store and the digital products you plan to sell."
//                 className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
//               />
//               <p className="mt-1 text-right text-xs text-gray-500">
//                 {form.storeDescription.length}/2000
//               </p>
//             </div>

//             <div>
//               <label
//                 htmlFor="businessEmail"
//                 className="mb-2 block text-sm font-semibold text-[#394740]"
//               >
//                 Business Email
//               </label>
//               <input
//                 id="businessEmail"
//                 type="email"
//                 value={form.businessEmail}
//                 onChange={(event) =>
//                   updateField("businessEmail", event.target.value)
//                 }
//                 placeholder="yourstore@example.com"
//                 className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
//               />
//             </div>

//             <div>
//               <label
//                 htmlFor="website"
//                 className="mb-2 block text-sm font-semibold text-[#394740]"
//               >
//                 Website or Portfolio
//               </label>
//               <input
//                 id="website"
//                 type="url"
//                 value={form.website}
//                 onChange={(event) =>
//                   updateField("website", event.target.value)
//                 }
//                 placeholder="https://example.com"
//                 className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
//               />
//             </div>

//             <button
//               type="submit"
//               disabled={submitting}
//               className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-3.5 font-semibold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
//             >
//               {submitting ? (
//                 <>
//                   <Loader2 className="h-5 w-5 animate-spin" />
//                   Submitting...
//                 </>
//               ) : isRejected ? (
//                 "Resubmit Application"
//               ) : (
//                 "Submit Seller Application"
//               )}
//             </button>
//           </form>
//         )}
//       </div>
//     </main>
//   );
// }



"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Loader2,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import { sellerApplicationApi } from "@/lib/seller-application-api";
import type {
  SellerApplication,
  SubmitSellerApplicationInput,
} from "@/lib/seller-application-api";

import { authClient } from "@/lib/auth-client";

const initialForm: SubmitSellerApplicationInput = {
  storeName: "",
  storeDescription: "",
  businessEmail: "",
  website: "",
};

export default function BecomeSellerPage() {
  const { data: session, isPending: sessionLoading } =
    authClient.useSession();

  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const userRole = session?.user
    ? (
        session.user as typeof session.user & {
          role?: string;
        }
      ).role
    : undefined;

  const loadApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result =
        await sellerApplicationApi.getMyApplication();

      if (result.success && result.application) {
        setApplication(result.application);

        setForm({
          storeName: result.application.storeName,
          storeDescription: result.application.storeDescription,
          businessEmail: result.application.businessEmail || "",
          website: result.application.website || "",
        });
      } else {
        setApplication(null);
        setForm(initialForm);
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load your application.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionLoading && session?.user && userRole === "buyer") {
      void loadApplication();
    } else if (!sessionLoading) {
      setLoading(false);
    }
  }, [sessionLoading, session, userRole, loadApplication]);

  function updateField(
    field: keyof SubmitSellerApplicationInput,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (submitting) return;

    if (!form.storeName.trim() || !form.storeDescription.trim()) {
      toast.error("Store name and description are required.");
      return;
    }

    try {
      setSubmitting(true);

      const result =
        await sellerApplicationApi.submitApplication({
          storeName: form.storeName.trim(),
          storeDescription: form.storeDescription.trim(),
          businessEmail: form.businessEmail.trim(),
          website: form.website.trim(),
        });

      if (result.success) {
        toast.success(result.message || "Application submitted.");
        await loadApplication();
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Unable to submit application."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (sessionLoading || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#607E6A]" />
      </div>
    );
  }

  // Guest users.
  if (!session?.user) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <Store className="mb-4 h-12 w-12 text-[#607E6A]" />

        <h1 className="text-2xl font-bold text-[#394740]">
          Become a PixelMart Seller
        </h1>

        <p className="mt-2 text-gray-600">
          Please sign in with your buyer account to apply.
        </p>

        <Link
          href="/signin?callbackURL=%2Fbecome-seller"
          className="mt-6 rounded-xl bg-[#394740] px-6 py-3 font-semibold text-white transition hover:bg-[#607E6A]"
        >
          Sign In
        </Link>
      </main>
    );
  }

  // Existing sellers.
  if (userRole === "seller") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />

        <h1 className="mt-4 text-2xl font-bold text-[#394740]">
          You are already a seller!
        </h1>

        <p className="mt-2 text-gray-600">
          Your seller account is active.
        </p>

        <Link
          href="/dashboard/seller"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-6 py-3 text-white transition hover:bg-[#607E6A]"
        >
          Go to Seller Dashboard
          <ArrowRight size={18} />
        </Link>
      </main>
    );
  }

  // Only buyers can apply.
  if (userRole !== "buyer") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />

        <h1 className="mt-4 text-xl font-bold text-[#394740]">
          This page is only available to buyer accounts.
        </h1>
      </main>
    );
  }

  // Application loading error.
  if (error && !application) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-20 text-center">
        <AlertCircle className="mx-auto h-10 w-10 text-red-500" />

        <p className="mt-4 text-gray-700">{error}</p>

        <button
          type="button"
          onClick={() => void loadApplication()}
          className="mt-5 rounded-xl bg-[#394740] px-5 py-3 text-white transition hover:bg-[#607E6A]"
        >
          Try Again
        </button>
      </main>
    );
  }

  const isPending = application?.status === "pending";
  const isRejected = application?.status === "rejected";

  return (
    <main className="min-h-screen bg-[#F8FAF8] px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
            <Store size={25} />
          </div>

          <h1 className="text-3xl font-bold text-[#394740]">
            Become a PixelMart Seller
          </h1>

          <p className="mt-2 text-gray-600">
            Tell us about your store and the digital products you
            want to offer on PixelMart.
          </p>
        </div>

        {application && (
          <div className="mb-7 rounded-2xl border border-gray-200 bg-white p-5">
            <div className="flex items-center gap-3">
              {isPending ? (
                <Clock3 className="h-6 w-6 text-amber-600" />
              ) : isRejected ? (
                <XCircle className="h-6 w-6 text-red-600" />
              ) : (
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              )}

              <div>
                <p className="font-semibold text-[#394740]">
                  Application status
                </p>

                <p className="mt-0.5 text-sm capitalize text-gray-600">
                  {application.status}
                </p>
              </div>
            </div>

            {isPending && (
              <p className="mt-3 text-sm text-gray-600">
                Your application is awaiting administrator review.
                You cannot access seller features until it is approved.
              </p>
            )}

            {isRejected && (
              <div className="mt-4 rounded-xl bg-red-50 p-4">
                <p className="font-semibold text-red-800">
                  Administrator feedback
                </p>

                <p className="mt-1 text-sm text-red-700">
                  {application.rejectionReason ||
                    "Please review your application and resubmit it."}
                </p>
              </div>
            )}

            {application.status === "approved" && (
              <Link
                href="/dashboard/seller"
                className="mt-4 inline-flex items-center gap-2 font-semibold text-[#607E6A]"
              >
                Open Seller Dashboard
                <ArrowRight size={17} />
              </Link>
            )}
          </div>
        )}

        {!isPending && application?.status !== "approved" && (
          <form
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div>
              <label
                htmlFor="storeName"
                className="mb-2 block text-sm font-semibold text-[#394740]"
              >
                Store Name *
              </label>

              <input
                id="storeName"
                type="text"
                required
                maxLength={100}
                value={form.storeName}
                onChange={(event) =>
                  updateField("storeName", event.target.value)
                }
                placeholder="Enter your store name"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
              />
            </div>

            <div>
              <label
                htmlFor="storeDescription"
                className="mb-2 block text-sm font-semibold text-[#394740]"
              >
                Store Description *
              </label>

              <textarea
                id="storeDescription"
                required
                rows={5}
                maxLength={2000}
                value={form.storeDescription}
                onChange={(event) =>
                  updateField(
                    "storeDescription",
                    event.target.value
                  )
                }
                placeholder="Describe your store and the digital products you plan to sell."
                className="w-full resize-y rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
              />

              <p className="mt-1 text-right text-xs text-gray-500">
                {form.storeDescription.length}/2000
              </p>
            </div>

            <div>
              <label
                htmlFor="businessEmail"
                className="mb-2 block text-sm font-semibold text-[#394740]"
              >
                Business Email
              </label>

              <input
                id="businessEmail"
                type="email"
                value={form.businessEmail}
                onChange={(event) =>
                  updateField("businessEmail", event.target.value)
                }
                placeholder="yourstore@example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
              />
            </div>

            <div>
              <label
                htmlFor="website"
                className="mb-2 block text-sm font-semibold text-[#394740]"
              >
                Website or Portfolio
              </label>

              <input
                id="website"
                type="url"
                value={form.website}
                onChange={(event) =>
                  updateField("website", event.target.value)
                }
                placeholder="https://example.com"
                className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-[#607E6A] focus:ring-2 focus:ring-[#607E6A]/20"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-3.5 font-semibold text-white transition hover:bg-[#607E6A] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : isRejected ? (
                "Resubmit Application"
              ) : (
                "Submit Seller Application"
              )}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
