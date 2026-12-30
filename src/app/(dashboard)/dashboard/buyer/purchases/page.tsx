
// "use client";

// import { useCallback, useEffect, useState } from "react";
// import {
//   ArrowLeft,
//   ArrowRight,
//   CalendarDays,
//   CreditCard,
//   Eye,
//   Loader2,
//   Package,
//   Receipt,
//   RefreshCw,
//   ShoppingBag,
//   X,
// } from "lucide-react";

// import type {
//   BuyerOrder,
//   BuyerOrdersResponse,
//   BuyerOrderDetailsResponse,
// } from "@/types/buyer-purchases";

// const API_URL = (
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
// ).replace(/\/+$/, "");

// function formatDate(date: string | null) {
//   if (!date) return "N/A";

//   const parsedDate = new Date(date);

//   if (Number.isNaN(parsedDate.getTime())) return "N/A";

//   return parsedDate.toLocaleDateString("en-US", {
//     year: "numeric",
//     month: "short",
//     day: "numeric",
//   });
// }

// function formatAmount(amount: number | string, currency: string) {
//   const value = Number(amount);

//   if (!Number.isFinite(value)) return `${currency} 0.00`;

//   return new Intl.NumberFormat("en-US", {
//     style: "currency",
//     currency: currency || "USD",
//   }).format(value);
// }

// function getStatusClass(status: string) {
//   const normalized = status.toLowerCase();

//   if (["paid", "completed", "delivered", "success"].includes(normalized)) {
//     return "bg-green-100 text-green-700";
//   }

//   if (["pending", "processing"].includes(normalized)) {
//     return "bg-yellow-100 text-yellow-700";
//   }

//   if (["failed", "cancelled", "canceled", "rejected"].includes(normalized)) {
//     return "bg-red-100 text-red-700";
//   }

//   return "bg-gray-100 text-gray-700";
// }

// export default function BuyerPurchasesPage() {
//   const [orders, setOrders] = useState<BuyerOrder[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [error, setError] = useState("");

//   const [selectedOrder, setSelectedOrder] =
//     useState<BuyerOrder | null>(null);

//   const [detailsLoading, setDetailsLoading] = useState(false);
//   const [detailsError, setDetailsError] = useState("");

//   const fetchOrders = useCallback(async () => {
//     try {
//       setLoading(true);
//       setError("");

//       const response = await fetch(`${API_URL}/api/buyer/orders`, {
//         method: "GET",
//         credentials: "include",
//         cache: "no-store",
//         headers: {
//           Accept: "application/json",
//         },
//       });

//       const result: BuyerOrdersResponse = await response.json();

//       if (!response.ok || !result.success) {
//         throw new Error(result.message || "Failed to load purchases.");
//       }

//       setOrders(result.data ?? []);
//     } catch (err) {
//       setError(
//         err instanceof Error
//           ? err.message
//           : "Something went wrong while loading purchases."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     void fetchOrders();
//   }, [fetchOrders]);

//   const fetchOrderDetails = async (orderId: string) => {
//     try {
//       setDetailsLoading(true);
//       setDetailsError("");
//       setSelectedOrder(null);

//       const response = await fetch(
//         `${API_URL}/api/buyer/orders/${encodeURIComponent(orderId)}`,
//         {
//           method: "GET",
//           credentials: "include",
//           cache: "no-store",
//           headers: {
//             Accept: "application/json",
//           },
//         }
//       );

//       const result: BuyerOrderDetailsResponse = await response.json();

//       if (!response.ok || !result.success || !result.data) {
//         throw new Error(result.message || "Failed to load order details.");
//       }

//       setSelectedOrder(result.data);
//     } catch (err) {
//       setDetailsError(
//         err instanceof Error
//           ? err.message
//           : "Unable to load order details."
//       );
//     } finally {
//       setDetailsLoading(false);
//     }
//   };

//   if (loading) {
//     return (
//       <div className="flex min-h-[400px] items-center justify-center">
//         <Loader2 className="h-8 w-8 animate-spin text-green-700" />
//         <span className="ml-3 text-sm text-gray-500">
//           Loading your purchases...
//         </span>
//       </div>
//     );
//   }

//   if (error) {
//     return (
//       <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
//         <p className="font-semibold text-red-700">
//           Unable to load purchases
//         </p>
//         <p className="mt-2 text-sm text-red-600">{error}</p>

//         <button
//           onClick={() => void fetchOrders()}
//           className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
//         >
//           <RefreshCw size={16} />
//           Try again
//         </button>
//       </div>
//     );
//   }

//   return (
//     <div className="space-y-6">
//       {/* Page heading */}
//       <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
//         <div>
//           <h1 className="text-2xl font-bold text-gray-900">
//             My Purchases
//           </h1>
//           <p className="mt-1 text-sm text-gray-500">
//             View your orders, payments, and purchase details.
//           </p>
//         </div>

//         <button
//           onClick={() => void fetchOrders()}
//           className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
//         >
//           <RefreshCw size={16} />
//           Refresh
//         </button>
//       </div>

//       {/* Purchase summary */}
//       <div className="rounded-xl border border-gray-200 bg-white p-5">
//         <div className="flex items-center gap-3">
//           <div className="rounded-lg bg-green-100 p-3 text-green-700">
//             <ShoppingBag size={22} />
//           </div>

//           <div>
//             <p className="text-sm text-gray-500">Total orders</p>
//             <p className="text-2xl font-bold text-gray-900">
//               {orders.length}
//             </p>
//           </div>
//         </div>
//       </div>

//       {/* Orders table */}
//       <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
//         <div className="border-b border-gray-200 px-5 py-4">
//           <h2 className="font-semibold text-gray-900">
//             Order History
//           </h2>
//         </div>

//         {orders.length === 0 ? (
//           <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
//             <Package size={42} className="text-gray-300" />

//             <h3 className="mt-4 font-semibold text-gray-900">
//               No purchases yet
//             </h3>

//             <p className="mt-2 text-sm text-gray-500">
//               Your completed purchases will appear here.
//             </p>
//           </div>
//         ) : (
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[900px] text-left text-sm">
//               <thead className="bg-gray-50 text-xs uppercase text-gray-500">
//                 <tr>
//                   <th className="px-5 py-4">Order ID</th>
//                   <th className="px-5 py-4">Purchase Date</th>
//                   <th className="px-5 py-4">Products</th>
//                   <th className="px-5 py-4">Total Amount</th>
//                   <th className="px-5 py-4">Payment Status</th>
//                   <th className="px-5 py-4">Order Status</th>
//                   <th className="px-5 py-4">Details</th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-gray-100">
//                 {orders.map((order) => (
//                   <tr key={order._id} className="hover:bg-gray-50">
//                     <td className="px-5 py-4 font-medium text-gray-900">
//                       <span title={order._id}>
//                         #{order.orderNumber}
//                       </span>
//                     </td>

//                     <td className="px-5 py-4 text-gray-600">
//                       <span className="inline-flex items-center gap-2">
//                         <CalendarDays size={15} />
//                         {formatDate(order.purchaseDate)}
//                       </span>
//                     </td>

//                     <td className="px-5 py-4 text-gray-600">
//                       <div className="max-w-[220px]">
//                         {order.purchasedProducts.length > 0 ? (
//                           <>
//                             <p className="truncate font-medium text-gray-800">
//                               {order.purchasedProducts[0].productName}
//                             </p>

//                             {order.purchasedProducts.length > 1 && (
//                               <p className="mt-1 text-xs text-gray-400">
//                                 +{order.purchasedProducts.length - 1} more
//                               </p>
//                             )}
//                           </>
//                         ) : (
//                           "Product information unavailable"
//                         )}
//                       </div>
//                     </td>

//                     <td className="px-5 py-4 font-semibold text-gray-900">
//                       {formatAmount(order.totalAmount, order.currency)}
//                     </td>

//                     <td className="px-5 py-4">
//                       <span
//                         className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
//                           order.paymentStatus
//                         )}`}
//                       >
//                         {order.paymentStatus}
//                       </span>
//                     </td>

//                     <td className="px-5 py-4">
//                       <span
//                         className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
//                           order.orderStatus
//                         )}`}
//                       >
//                         {order.orderStatus}
//                       </span>
//                     </td>

//                     <td className="px-5 py-4">
//                       <button
//                         onClick={() => void fetchOrderDetails(order._id)}
//                         className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-green-600 hover:text-green-700"
//                       >
//                         <Eye size={15} />
//                         View
//                       </button>
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         )}
//       </div>

//       {/* Order details dialog */}
//       {(detailsLoading || detailsError || selectedOrder) && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
//           <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
//             <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
//               <h2 className="text-lg font-bold text-gray-900">
//                 Order Details
//               </h2>

//               <button
//                 onClick={() => {
//                   setSelectedOrder(null);
//                   setDetailsError("");
//                 }}
//                 className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
//                 aria-label="Close order details"
//               >
//                 <X size={20} />
//               </button>
//             </div>

//             <div className="p-6">
//               {detailsLoading ? (
//                 <div className="flex items-center justify-center py-12">
//                   <Loader2 className="h-7 w-7 animate-spin text-green-700" />
//                   <span className="ml-3 text-sm text-gray-500">
//                     Loading order details...
//                   </span>
//                 </div>
//               ) : detailsError ? (
//                 <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
//                   {detailsError}
//                 </div>
//               ) : selectedOrder ? (
//                 <div className="space-y-6">
//                   {/* Order information */}
//                   <div className="grid gap-4 sm:grid-cols-2">
//                     <div>
//                       <p className="text-xs text-gray-500">Order ID</p>
//                       <p className="mt-1 break-all font-semibold text-gray-900">
//                         {selectedOrder.orderNumber}
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-xs text-gray-500">Purchase Date</p>
//                       <p className="mt-1 font-semibold text-gray-900">
//                         {formatDate(selectedOrder.purchaseDate)}
//                       </p>
//                     </div>

//                     <div>
//                       <p className="text-xs text-gray-500">Payment Status</p>
//                       <span
//                         className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
//                           selectedOrder.paymentStatus
//                         )}`}
//                       >
//                         {selectedOrder.paymentStatus}
//                       </span>
//                     </div>

//                     <div>
//                       <p className="text-xs text-gray-500">Order Status</p>
//                       <span
//                         className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
//                           selectedOrder.orderStatus
//                         )}`}
//                       >
//                         {selectedOrder.orderStatus}
//                       </span>
//                     </div>
//                   </div>

//                   {/* Purchased products */}
//                   <div>
//                     <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
//                       <Package size={18} />
//                       Purchased Products
//                     </h3>

//                     <div className="space-y-3">
//                       {selectedOrder.purchasedProducts.map((product, index) => (
//                         <div
//                           key={`${product.productId || product.productName}-${index}`}
//                           className="flex items-center gap-3 rounded-lg border border-gray-100 p-3"
//                         >
//                           {product.productImage ? (
//                             <img
//                               src={product.productImage}
//                               alt={product.productName}
//                               className="h-14 w-14 rounded-lg object-cover"
//                             />
//                           ) : (
//                             <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
//                               <Package className="text-gray-400" />
//                             </div>
//                           )}

//                           <div className="min-w-0 flex-1">
//                             <p className="truncate font-medium text-gray-900">
//                               {product.productName}
//                             </p>

//                             <p className="mt-1 text-xs text-gray-500">
//                               Quantity: {product.quantity ?? 1}
//                             </p>
//                           </div>

//                           <p className="font-semibold text-gray-900">
//                             {formatAmount(
//                               product.price ?? 0,
//                               selectedOrder.currency
//                             )}
//                           </p>
//                         </div>
//                       ))}
//                     </div>
//                   </div>

//                   {/* Total */}
//                   <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
//                     <span className="font-semibold text-gray-700">
//                       Total Amount
//                     </span>

//                     <span className="text-xl font-bold text-green-700">
//                       {formatAmount(
//                         selectedOrder.totalAmount,
//                         selectedOrder.currency
//                       )}
//                     </span>
//                   </div>

//                   {/* Transaction information */}
//                   <div>
//                     <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
//                       <CreditCard size={18} />
//                       Transaction Information
//                     </h3>

//                     {selectedOrder.transactionInfo &&
//                     Object.keys(selectedOrder.transactionInfo).length > 0 ? (
//                       <div className="space-y-3 rounded-lg border border-gray-200 p-4">
//                         {Object.entries(
//                           selectedOrder.transactionInfo
//                         ).map(([key, value]) => (
//                           <div
//                             key={key}
//                             className="flex flex-col justify-between gap-1 border-b border-gray-100 pb-2 last:border-0 last:pb-0 sm:flex-row"
//                           >
//                             <span className="text-sm capitalize text-gray-500">
//                               {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
//                             </span>

//                             <span className="break-all text-sm font-medium text-gray-900">
//                               {typeof value === "object" && value !== null
//                                 ? JSON.stringify(value)
//                                 : String(value ?? "N/A")}
//                             </span>
//                           </div>
//                         ))}
//                       </div>
//                     ) : (
//                       <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
//                         No transaction information is available for this order.
//                       </div>
//                     )}
//                   </div>
//                 </div>
//               ) : null}
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Modal loading indicator when opening details */}
//       {detailsLoading && !selectedOrder && !detailsError && (
//         <div className="sr-only" aria-live="polite">
//           Loading order details
//         </div>
//       )}
//     </div>
//   );
// }



"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  CreditCard,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  X,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

// Types for buyer purchase API responses

interface BuyerPurchasedProduct {
  productId?: string;
  productName: string;
  productImage?: string | null;
  quantity?: number;
  price?: number | string;
}

interface BuyerOrder {
  _id: string;
  orderNumber: string;
  purchaseDate: string | null;
  purchasedProducts: BuyerPurchasedProduct[];
  totalAmount: number | string;
  currency: string;
  paymentStatus: string;
  orderStatus: string;
  transactionInfo?: Record<string, unknown> | null;
}

interface BuyerOrdersResponse {
  success: boolean;
  message?: string;
  data?: BuyerOrder[];
}

interface BuyerOrderDetailsResponse {
  success: boolean;
  message?: string;
  data?: BuyerOrder;
}

function formatDate(date: string | null) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function formatAmount(
  amount: number | string,
  currency: string
) {
  const value = Number(amount);

  if (!Number.isFinite(value)) {
    return `${currency} 0.00`;
  }

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(value);
  } catch {
    return `${currency || "USD"} ${value.toFixed(2)}`;
  }
}

function getStatusClass(status: string) {
  const normalized = status.toLowerCase();

  if (
    ["paid", "completed", "delivered", "success"].includes(normalized)
  ) {
    return "bg-green-100 text-green-700";
  }

  if (["pending", "processing"].includes(normalized)) {
    return "bg-yellow-100 text-yellow-700";
  }

  if (
    ["failed", "cancelled", "canceled", "rejected"].includes(normalized)
  ) {
    return "bg-red-100 text-red-700";
  }

  return "bg-gray-100 text-gray-700";
}

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedOrder, setSelectedOrder] =
    useState<BuyerOrder | null>(null);

  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/api/buyer/orders`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
        },
      });

      const result: BuyerOrdersResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load purchases."
        );
      }

      setOrders(result.data ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading purchases."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const fetchOrderDetails = async (orderId: string) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedOrder(null);

      const response = await fetch(
        `${API_URL}/api/buyer/orders/${encodeURIComponent(orderId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const result: BuyerOrderDetailsResponse =
        await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Failed to load order details."
        );
      }

      setSelectedOrder(result.data);
    } catch (err) {
      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-700" />
        <span className="ml-3 text-sm text-gray-500">
          Loading your purchases...
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="font-semibold text-red-700">
          Unable to load purchases
        </p>

        <p className="mt-2 text-sm text-red-600">{error}</p>

        <button
          onClick={() => void fetchOrders()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          <RefreshCw size={16} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            My Purchases
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            View your orders, payments, and purchase details.
          </p>
        </div>

        <button
          onClick={() => void fetchOrders()}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Purchase summary */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-green-100 p-3 text-green-700">
            <ShoppingBag size={22} />
          </div>

          <div>
            <p className="text-sm text-gray-500">Total orders</p>
            <p className="text-2xl font-bold text-gray-900">
              {orders.length}
            </p>
          </div>
        </div>
      </div>

      {/* Orders table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-5 py-4">
          <h2 className="font-semibold text-gray-900">
            Order History
          </h2>
        </div>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Package size={42} className="text-gray-300" />

            <h3 className="mt-4 font-semibold text-gray-900">
              No purchases yet
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Your completed purchases will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Order ID</th>
                  <th className="px-5 py-4">Purchase Date</th>
                  <th className="px-5 py-4">Products</th>
                  <th className="px-5 py-4">Total Amount</th>
                  <th className="px-5 py-4">Payment Status</th>
                  <th className="px-5 py-4">Order Status</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-gray-900">
                      <span title={order._id}>
                        #{order.orderNumber}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays size={15} />
                        {formatDate(order.purchaseDate)}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      <div className="max-w-[220px]">
                        {order.purchasedProducts.length > 0 ? (
                          <>
                            <p className="truncate font-medium text-gray-800">
                              {order.purchasedProducts[0].productName}
                            </p>

                            {order.purchasedProducts.length > 1 && (
                              <p className="mt-1 text-xs text-gray-400">
                                +{order.purchasedProducts.length - 1} more
                              </p>
                            )}
                          </>
                        ) : (
                          "Product information unavailable"
                        )}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-gray-900">
                      {formatAmount(order.totalAmount, order.currency)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
                          order.paymentStatus
                        )}`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
                          order.orderStatus
                        )}`}
                      >
                        {order.orderStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => void fetchOrderDetails(order._id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-green-600 hover:text-green-700"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Order details dialog */}
      {(detailsLoading || detailsError || selectedOrder) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <h2 className="text-lg font-bold text-gray-900">
                Order Details
              </h2>

              <button
                onClick={() => {
                  setSelectedOrder(null);
                  setDetailsError("");
                }}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Close order details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              {detailsLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-7 w-7 animate-spin text-green-700" />

                  <span className="ml-3 text-sm text-gray-500">
                    Loading order details...
                  </span>
                </div>
              ) : detailsError ? (
                <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
                  {detailsError}
                </div>
              ) : selectedOrder ? (
                <div className="space-y-6">
                  {/* Order information */}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs text-gray-500">Order ID</p>
                      <p className="mt-1 break-all font-semibold text-gray-900">
                        {selectedOrder.orderNumber}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Purchase Date
                      </p>

                      <p className="mt-1 font-semibold text-gray-900">
                        {formatDate(selectedOrder.purchaseDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Payment Status
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
                          selectedOrder.paymentStatus
                        )}`}
                      >
                        {selectedOrder.paymentStatus}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500">
                        Order Status
                      </p>

                      <span
                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${getStatusClass(
                          selectedOrder.orderStatus
                        )}`}
                      >
                        {selectedOrder.orderStatus}
                      </span>
                    </div>
                  </div>

                  {/* Purchased products */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                      <Package size={18} />
                      Purchased Products
                    </h3>

                    <div className="space-y-3">
                      {selectedOrder.purchasedProducts.map(
                        (product, index) => (
                          <div
                            key={`${product.productId || product.productName}-${index}`}
                            className="flex items-center gap-3 rounded-lg border border-gray-100 p-3"
                          >
                            {product.productImage ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.productImage}
                                alt={product.productName}
                                className="h-14 w-14 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100">
                                <Package className="text-gray-400" />
                              </div>
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="truncate font-medium text-gray-900">
                                {product.productName}
                              </p>

                              <p className="mt-1 text-xs text-gray-500">
                                Quantity: {product.quantity ?? 1}
                              </p>
                            </div>

                            <p className="font-semibold text-gray-900">
                              {formatAmount(
                                product.price ?? 0,
                                selectedOrder.currency
                              )}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>

                  {/* Total */}
                  <div className="flex items-center justify-between rounded-lg bg-gray-50 p-4">
                    <span className="font-semibold text-gray-700">
                      Total Amount
                    </span>

                    <span className="text-xl font-bold text-green-700">
                      {formatAmount(
                        selectedOrder.totalAmount,
                        selectedOrder.currency
                      )}
                    </span>
                  </div>

                  {/* Transaction information */}
                  <div>
                    <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-900">
                      <CreditCard size={18} />
                      Transaction Information
                    </h3>

                    {selectedOrder.transactionInfo &&
                    Object.keys(selectedOrder.transactionInfo).length > 0 ? (
                      <div className="space-y-3 rounded-lg border border-gray-200 p-4">
                        {Object.entries(
                          selectedOrder.transactionInfo
                        ).map(([key, value]) => (
                          <div
                            key={key}
                            className="flex flex-col justify-between gap-1 border-b border-gray-100 pb-2 last:border-0 last:pb-0 sm:flex-row"
                          >
                            <span className="text-sm capitalize text-gray-500">
                              {key
                                .replace(/([A-Z])/g, " $1")
                                .replace(/_/g, " ")}
                            </span>

                            <span className="break-all text-sm font-medium text-gray-900">
                              {typeof value === "object" && value !== null
                                ? JSON.stringify(value)
                                : String(value ?? "N/A")}
                            </span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="rounded-lg bg-gray-50 p-4 text-sm text-gray-500">
                        No transaction information is available for this order.
                      </div>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
