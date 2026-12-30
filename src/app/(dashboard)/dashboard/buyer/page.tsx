
// "use client";

// import { useCallback, useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   ShoppingBag,
//   Wallet,
//   Download,
//   Star,
//   ArrowRight,
//   Package,
//   Clock,
//   RefreshCw,
//   AlertCircle,
// } from "lucide-react";

// import { authClient } from "@/lib/auth-client";

// import type {
//   BuyerOverview,
//   BuyerOverviewApiResponse,
//   BuyerRecentPurchase,
// } from "@/types/buyer";

// const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

// const initialStats = {
//   totalPurchases: 0,
//   totalAmountSpent: 0,
//   totalDownloadedProducts: 0,
//   totalReviews: 0,
// };

// function formatAmount(amount?: number) {
//   return new Intl.NumberFormat("en-US", {
//     minimumFractionDigits: 0,
//     maximumFractionDigits: 2,
//   }).format(amount || 0);
// }

// function formatDate(date?: string | null) {
//   if (!date) return "Date unavailable";

//   const parsedDate = new Date(date);

//   if (Number.isNaN(parsedDate.getTime())) {
//     return "Date unavailable";
//   }

//   return parsedDate.toLocaleDateString("en-US", {
//     year: "numeric",
//     month: "short",
//     day: "numeric",
//   });
// }

// function getStatusClass(status?: string) {
//   const normalized = status?.toLowerCase() || "";

//   if (["paid", "completed", "success"].includes(normalized)) {
//     return "bg-emerald-50 text-emerald-700";
//   }

//   if (["pending", "processing"].includes(normalized)) {
//     return "bg-amber-50 text-amber-700";
//   }

//   if (["failed", "cancelled", "canceled"].includes(normalized)) {
//     return "bg-red-50 text-red-700";
//   }

//   return "bg-slate-100 text-slate-600";
// }

// function StatCard({
//   title,
//   value,
//   description,
//   icon: Icon,
// }: {
//   title: string;
//   value: string;
//   description: string;
//   icon: typeof ShoppingBag;
// }) {
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//       <div className="flex items-start justify-between">
//         <div>
//           <p className="text-sm font-medium text-slate-500">
//             {title}
//           </p>

//           <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#17233D]">
//             {value}
//           </h2>
//         </div>

//         <div className="rounded-xl bg-blue-50 p-3 text-[#315BDB]">
//           <Icon size={21} />
//         </div>
//       </div>

//       <p className="mt-3 text-xs text-slate-500">
//         {description}
//       </p>
//     </div>
//   );
// }

// function PurchaseStatus({ status }: { status?: string }) {
//   return (
//     <span
//       className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
//         status
//       )}`}
//     >
//       {status || "Unknown"}
//     </span>
//   );
// }

// function RecentPurchaseRow({
//   purchase,
// }: {
//   purchase: BuyerRecentPurchase;
// }) {
//   return (
//     <tr className="border-b border-slate-100 last:border-0">
//       <td className="px-5 py-4">
//         <p className="font-semibold text-[#17233D]">
//           {purchase.orderNumber || purchase._id}
//         </p>
//       </td>

//       <td className="px-5 py-4 text-sm text-slate-600">
//         {formatDate(purchase.createdAt)}
//       </td>

//       <td className="max-w-[260px] px-5 py-4">
//         <p className="truncate text-sm text-slate-600">
//           {purchase.productName || "Product information unavailable"}
//         </p>
//       </td>

//       <td className="px-5 py-4 text-sm font-semibold text-[#17233D]">
//         {formatAmount(purchase.totalAmount)}
//       </td>

//       <td className="px-5 py-4">
//         <PurchaseStatus status={purchase.paymentStatus} />
//       </td>
//     </tr>
//   );
// }

// export default function BuyerDashboardPage() {
//   const { data: session, isPending: sessionPending } =
//     authClient.useSession();

//   const [overview, setOverview] = useState<BuyerOverview | null>(null);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const fetchOverview = useCallback(async (signal?: AbortSignal) => {
//     try {
//       if (!API_URL) {
//         throw new Error(
//           "NEXT_PUBLIC_API_URL is not configured."
//         );
//       }

//       setLoading(true);
//       setError("");

//       const response = await fetch(
//         `${API_URL}/api/buyer/overview`,
//         {
//           method: "GET",
//           credentials: "include",
//           cache: "no-store",
//           headers: {
//             Accept: "application/json",
//           },
//           signal,
//         }
//       );

//       const result: BuyerOverviewApiResponse =
//         await response.json();

//       if (!response.ok || !result.success || !result.data) {
//         throw new Error(
//           result.message || `Request failed (${response.status}).`
//         );
//       }

//       setOverview(result.data);
//     } catch (err) {
//       if (err instanceof Error && err.name === "AbortError") {
//         return;
//       }

//       setError(
//         err instanceof Error
//           ? err.message
//           : "Unable to load buyer dashboard."
//       );
//     } finally {
//       if (!signal?.aborted) {
//         setLoading(false);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     if (sessionPending) return;

//     if (!session?.user?.id) {
//       setLoading(false);
//       setOverview(null);
//       return;
//     }

//     const controller = new AbortController();

//     fetchOverview(controller.signal);

//     return () => controller.abort();
//   }, [sessionPending, session?.user?.id, fetchOverview]);

//   const stats = overview?.stats || initialStats;

//   if (sessionPending || loading) {
//     return (
//       <div className="space-y-6 p-4 sm:p-6">
//         <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />

//         <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//           {Array.from({ length: 4 }).map((_, index) => (
//             <div
//               key={index}
//               className="h-36 animate-pulse rounded-2xl bg-slate-100"
//             />
//           ))}
//         </div>

//         <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
//       </div>
//     );
//   }

//   if (!session?.user?.id) {
//     return (
//       <div className="flex min-h-[400px] items-center justify-center p-6">
//         <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
//           <ShoppingBag className="mx-auto h-10 w-10 text-[#315BDB]" />

//           <h2 className="mt-4 text-xl font-bold text-[#17233D]">
//             Sign in required
//           </h2>

//           <p className="mt-2 text-sm text-slate-500">
//             Please sign in to access your buyer dashboard.
//           </p>

//           <Link
//             href="/sign-in"
//             className="mt-6 inline-flex rounded-xl bg-[#315BDB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
//           >
//             Sign in
//           </Link>
//         </div>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:m-6">
//         <div className="flex items-start gap-3">
//           <AlertCircle className="mt-0.5 text-red-600" />

//           <div className="flex-1">
//             <h2 className="font-semibold text-red-800">
//               Unable to load dashboard
//             </h2>

//             <p className="mt-1 text-sm text-red-700">
//               {error}
//             </p>

//             <button
//               onClick={() => fetchOverview()}
//               className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
//             >
//               <RefreshCw size={15} />
//               Try again
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-8 p-4 sm:p-6">
//       {/* Page heading */}
//       <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//         <div>
//           <p className="text-sm font-medium text-[#315BDB]">
//             Buyer Dashboard
//           </p>

//           <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#17233D] sm:text-3xl">
//             Dashboard Overview
//           </h1>

//           <p className="mt-2 text-sm text-slate-500">
//             Track your purchases, spending, downloads, and reviews.
//           </p>
//         </div>

//         <button
//           onClick={() => fetchOverview()}
//           className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
//         >
//           <RefreshCw size={16} />
//           Refresh
//         </button>
//       </div>

//       {/* Statistics */}
//       <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//         <StatCard
//           title="Total Purchases"
//           value={stats.totalPurchases.toLocaleString()}
//           description="Successfully paid orders"
//           icon={ShoppingBag}
//         />

//         <StatCard
//           title="Total Amount Spent"
//           value={formatAmount(stats.totalAmountSpent)}
//           description="Total value of paid purchases"
//           icon={Wallet}
//         />

//         <StatCard
//           title="Downloaded Products"
//           value={stats.totalDownloadedProducts.toLocaleString()}
//           description="Unique products accessed"
//           icon={Download}
//         />

//         <StatCard
//           title="Total Reviews"
//           value={stats.totalReviews.toLocaleString()}
//           description="Reviews submitted"
//           icon={Star}
//         />
//       </section>

//       {/* Recent purchases */}
//       <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//         <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
//           <div>
//             <h2 className="text-lg font-bold text-[#17233D]">
//               Recent Purchases
//             </h2>

//             <p className="mt-1 text-sm text-slate-500">
//               Your latest successfully paid orders.
//             </p>
//           </div>

//           <Link
//             href="/dashboard/buyer/purchases"
//             className="inline-flex items-center gap-2 text-sm font-semibold text-[#315BDB] hover:text-blue-700"
//           >
//             View all purchases
//             <ArrowRight size={16} />
//           </Link>
//         </div>

//         {overview?.recentPurchases.length ? (
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[760px] text-left">
//               <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
//                 <tr>
//                   <th className="px-5 py-4">Order ID</th>
//                   <th className="px-5 py-4">Purchase Date</th>
//                   <th className="px-5 py-4">Product</th>
//                   <th className="px-5 py-4">Amount</th>
//                   <th className="px-5 py-4">Payment</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {overview.recentPurchases.map((purchase) => (
//                   <RecentPurchaseRow
//                     key={purchase._id}
//                     purchase={purchase}
//                   />
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         ) : (
//           <div className="px-5 py-12 text-center">
//             <Package className="mx-auto h-9 w-9 text-slate-300" />

//             <h3 className="mt-3 font-semibold text-[#17233D]">
//               No purchases yet
//             </h3>

//             <p className="mt-1 text-sm text-slate-500">
//               Your completed purchases will appear here.
//             </p>
//           </div>
//         )}
//       </section>

//       {/* Recent downloads */}
//       <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//         <div className="border-b border-slate-100 p-5">
//           <h2 className="text-lg font-bold text-[#17233D]">
//             Recently Accessed Downloads
//           </h2>

//           <p className="mt-1 text-sm text-slate-500">
//             Your most recently accessed products.
//           </p>
//         </div>

//         {overview?.recentDownloads.length ? (
//           <div className="divide-y divide-slate-100">
//             {overview.recentDownloads.map((download) => (
//               <div
//                 key={download._id}
//                 className="flex items-center gap-4 p-5"
//               >
//                 <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
//                   {download.productImage ? (
//                     // eslint-disable-next-line @next/next/no-img-element
//                     <img
//                       src={download.productImage}
//                       alt={download.productName || "Product"}
//                       className="h-full w-full object-cover"
//                     />
//                   ) : (
//                     <Package className="h-5 w-5 text-slate-400" />
//                   )}
//                 </div>

//                 <div className="min-w-0 flex-1">
//                   <h3 className="truncate text-sm font-semibold text-[#17233D]">
//                     {download.productName || "Unnamed product"}
//                   </h3>

//                   <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
//                     <Clock size={13} />
//                     Last accessed:{" "}
//                     {formatDate(download.lastAccessedAt)}
//                   </p>
//                 </div>

//                 <span className="hidden rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#315BDB] sm:inline-flex">
//                   Accessed
//                 </span>
//               </div>
//             ))}
//           </div>
//         ) : (
//           <div className="px-5 py-12 text-center">
//             <Download className="mx-auto h-9 w-9 text-slate-300" />

//             <h3 className="mt-3 font-semibold text-[#17233D]">
//               No downloads yet
//             </h3>

//             <p className="mt-1 text-sm text-slate-500">
//               Your accessed products will appear here.
//             </p>
//           </div>
//         )}
//       </section>
//     </div>
//   );
// }



"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Wallet,
  Download,
  Star,
  ArrowRight,
  Package,
  Clock,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

import type {
  BuyerOverview,
  BuyerOverviewApiResponse,
  BuyerRecentPurchase,
} from "@/types/buyer";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const initialStats = {
  totalPurchases: 0,
  totalAmountSpent: 0,
  totalDownloadedProducts: 0,
  totalReviews: 0,
};

function formatAmount(amount?: number) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount || 0);
}

function formatDate(date?: string | null) {
  if (!date) return "Date unavailable";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getStatusClass(status?: string) {
  const normalized = status?.toLowerCase() || "";

  if (["paid", "completed", "success"].includes(normalized)) {
    return "bg-emerald-50 text-emerald-700";
  }

  if (["pending", "processing"].includes(normalized)) {
    return "bg-amber-50 text-amber-700";
  }

  if (["failed", "cancelled", "canceled"].includes(normalized)) {
    return "bg-red-50 text-red-700";
  }

  return "bg-slate-100 text-slate-600";
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
}: {
  title: string;
  value: string;
  description: string;
  icon: typeof ShoppingBag;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#17233D]">
            {value}
          </h2>
        </div>

        <div className="rounded-xl bg-blue-50 p-3 text-[#315BDB]">
          <Icon size={21} />
        </div>
      </div>

      <p className="mt-3 text-xs text-slate-500">
        {description}
      </p>
    </div>
  );
}

function PurchaseStatus({ status }: { status?: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClass(
        status
      )}`}
    >
      {status || "Unknown"}
    </span>
  );
}

function RecentPurchaseRow({
  purchase,
}: {
  purchase: BuyerRecentPurchase;
}) {
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-5 py-4">
        <p className="font-semibold text-[#17233D]">
          {purchase._id}
        </p>
      </td>

      <td className="px-5 py-4 text-sm text-slate-600">
        {formatDate(purchase.createdAt)}
      </td>

      <td className="max-w-[260px] px-5 py-4">
        <p className="truncate text-sm text-slate-600">
          Purchase details
        </p>
      </td>

      <td className="px-5 py-4 text-sm font-semibold text-[#17233D]">
        {formatAmount(purchase.totalAmount)}
      </td>

      <td className="px-5 py-4">
        <PurchaseStatus status={purchase.paymentStatus} />
      </td>
    </tr>
  );
}

export default function BuyerDashboardPage() {
  const { data: session, isPending: sessionPending } =
    authClient.useSession();

  const [overview, setOverview] = useState<BuyerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOverview = useCallback(async (signal?: AbortSignal) => {
    try {
      if (!API_URL) {
        throw new Error(
          "NEXT_PUBLIC_API_URL is not configured."
        );
      }

      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/api/buyer/overview`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
          signal,
        }
      );

      const result: BuyerOverviewApiResponse =
        await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || `Request failed (${response.status}).`
        );
      }

      setOverview(result.data);
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") {
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load buyer dashboard."
      );
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    if (sessionPending) return;

    if (!session?.user?.id) {
      setLoading(false);
      setOverview(null);
      return;
    }

    const controller = new AbortController();

    void fetchOverview(controller.signal);

    return () => controller.abort();
  }, [sessionPending, session?.user?.id, fetchOverview]);

  const stats = overview?.stats || initialStats;

  if (sessionPending || loading) {
    return (
      <div className="space-y-6 p-4 sm:p-6">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl bg-slate-100"
            />
          ))}
        </div>

        <div className="h-64 animate-pulse rounded-2xl bg-slate-100" />
      </div>
    );
  }

  if (!session?.user?.id) {
    return (
      <div className="flex min-h-[400px] items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <ShoppingBag className="mx-auto h-10 w-10 text-[#315BDB]" />

          <h2 className="mt-4 text-xl font-bold text-[#17233D]">
            Sign in required
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Please sign in to access your buyer dashboard.
          </p>

          <Link
            href="/sign-in"
            className="mt-6 inline-flex rounded-xl bg-[#315BDB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Sign in
          </Link>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="m-4 rounded-2xl border border-red-200 bg-red-50 p-6 sm:m-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 text-red-600" />

          <div className="flex-1">
            <h2 className="font-semibold text-red-800">
              Unable to load dashboard
            </h2>

            <p className="mt-1 text-sm text-red-700">
              {error}
            </p>

            <button
              onClick={() => void fetchOverview()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#315BDB]">
            Buyer Dashboard
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#17233D] sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Track your purchases, spending, downloads, and reviews.
          </p>
        </div>

        <button
          onClick={() => void fetchOverview()}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Purchases"
          value={stats.totalPurchases.toLocaleString()}
          description="Successfully paid orders"
          icon={ShoppingBag}
        />

        <StatCard
          title="Total Amount Spent"
          value={formatAmount(stats.totalAmountSpent)}
          description="Total value of paid purchases"
          icon={Wallet}
        />

        <StatCard
          title="Downloaded Products"
          value={stats.totalDownloadedProducts.toLocaleString()}
          description="Unique products accessed"
          icon={Download}
        />

        <StatCard
          title="Total Reviews"
          value={stats.totalReviews.toLocaleString()}
          description="Reviews submitted"
          icon={Star}
        />
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-[#17233D]">
              Recent Purchases
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Your latest successfully paid orders.
            </p>
          </div>

          <Link
            href="/dashboard/buyer/purchases"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#315BDB] hover:text-blue-700"
          >
            View all purchases
            <ArrowRight size={16} />
          </Link>
        </div>

        {overview?.recentPurchases.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Purchase Date</th>
                  <th className="px-5 py-4">Product</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Payment</th>
                </tr>
              </thead>

              <tbody>
                {overview.recentPurchases.map((purchase) => (
                  <RecentPurchaseRow
                    key={purchase._id}
                    purchase={purchase}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Package className="mx-auto h-9 w-9 text-slate-300" />

            <h3 className="mt-3 font-semibold text-[#17233D]">
              No purchases yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Your completed purchases will appear here.
            </p>
          </div>
        )}
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5">
          <h2 className="text-lg font-bold text-[#17233D]">
            Recently Accessed Downloads
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Your most recently accessed products.
          </p>
        </div>

        {overview?.recentDownloads.length ? (
          <div className="divide-y divide-slate-100">
            {overview.recentDownloads.map((download) => (
              <div
                key={download._id}
                className="flex items-center gap-4 p-5"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                  {download.productImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={download.productImage}
                      alt={download.productName || "Product"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Package className="h-5 w-5 text-slate-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-[#17233D]">
                    {download.productName || "Unnamed product"}
                  </h3>

                  <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock size={13} />
                    Last accessed:{" "}
                    {formatDate(download.lastAccessedAt)}
                  </p>
                </div>

                <span className="hidden rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-[#315BDB] sm:inline-flex">
                  Accessed
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="px-5 py-12 text-center">
            <Download className="mx-auto h-9 w-9 text-slate-300" />

            <h3 className="mt-3 font-semibold text-[#17233D]">
              No downloads yet
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Your accessed products will appear here.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
