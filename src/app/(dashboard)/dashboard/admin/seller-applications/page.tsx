
// "use client";

// import { useCallback, useEffect, useState } from "react";
// import {
//   CheckCircle2,
//   Clock3,
//   Loader2,
//   Search,
//   Store,
//   XCircle,
// } from "lucide-react";
// import { toast } from "sonner";

// import {
//   sellerApplicationApi,
//   type SellerApplication,
// } from "@/lib/seller-application-api";

// type StatusFilter = "" | "pending" | "approved" | "rejected";

// export default function AdminSellerApplicationsPage() {
//   const [applications, setApplications] = useState<
//     SellerApplication[]
//   >([]);

//   const [loading, setLoading] = useState(true);
//   const [actionId, setActionId] = useState<string | null>(null);

//   const [status, setStatus] = useState<StatusFilter>("pending");
//   const [search, setSearch] = useState("");
//   const [searchInput, setSearchInput] = useState("");

//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [totalResults, setTotalResults] = useState(0);

//   const [rejectingId, setRejectingId] = useState<string | null>(null);
//   const [rejectionReason, setRejectionReason] = useState("");

//   const loadApplications = useCallback(async () => {
//     try {
//       setLoading(true);

//       const result = await sellerApplicationApi.getApplications({
//         page,
//         limit: 10,
//         status,
//         search,
//       });

//       setApplications(result.applications);
//       setTotalPages(Math.max(1, result.pagination.totalPages));
//       setTotalResults(result.pagination.totalResults);
//     } catch (error) {
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Unable to load seller applications."
//       );
//     } finally {
//       setLoading(false);
//     }
//   }, [page, status, search]);

//   useEffect(() => {
//     void loadApplications();
//   }, [loadApplications]);

//   async function handleApprove(application: SellerApplication) {
//     if (actionId) return;

//     const confirmed = window.confirm(
//       `Approve "${application.storeName}" and change this user's role to Seller?`
//     );

//     if (!confirmed) return;

//     try {
//       setActionId(application._id);

//       const result =
//         await sellerApplicationApi.approveApplication(
//           application._id
//         );

//       toast.success(
//         result.message || "Seller application approved."
//       );

//       await loadApplications();
//     } catch (error) {
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Unable to approve application."
//       );
//     } finally {
//       setActionId(null);
//     }
//   }

//   async function handleReject() {
//     if (!rejectingId || actionId) return;

//     if (!rejectionReason.trim()) {
//       toast.error("Please provide a rejection reason.");
//       return;
//     }

//     try {
//       setActionId(rejectingId);

//       const result =
//         await sellerApplicationApi.rejectApplication(
//           rejectingId,
//           rejectionReason.trim()
//         );

//       toast.success(result.message || "Application rejected.");

//       setRejectingId(null);
//       setRejectionReason("");

//       await loadApplications();
//     } catch (error) {
//       toast.error(
//         error instanceof Error
//           ? error.message
//           : "Unable to reject application."
//       );
//     } finally {
//       setActionId(null);
//     }
//   }

//   function handleSearch(event: React.FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setPage(1);
//     setSearch(searchInput.trim());
//   }

//   function handleStatusChange(value: StatusFilter) {
//     setStatus(value);
//     setPage(1);
//   }

//   return (
//     <main className="space-y-7 p-4 sm:p-6 lg:p-8">
//       <div>
//         <div className="flex items-center gap-3">
//           <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
//             <Store size={25} />
//           </div>

//           <div>
//             <h1 className="text-2xl font-bold text-[#394740]">
//               Seller Applications
//             </h1>
//             <p className="text-sm text-gray-500">
//               Review and manage buyer applications to become sellers.
//             </p>
//           </div>
//         </div>
//       </div>

//       <div className="grid gap-4 sm:grid-cols-3">
//         <div className="rounded-2xl border bg-white p-5">
//           <p className="text-sm text-gray-500">Total Results</p>
//           <p className="mt-2 text-2xl font-bold text-[#394740]">
//             {totalResults}
//           </p>
//         </div>

//         <div className="rounded-2xl border bg-white p-5">
//           <p className="text-sm text-gray-500">Current Page</p>
//           <p className="mt-2 text-2xl font-bold text-[#394740]">
//             {page} / {totalPages}
//           </p>
//         </div>

//         <div className="rounded-2xl border bg-white p-5">
//           <p className="text-sm text-gray-500">Page Size</p>
//           <p className="mt-2 text-2xl font-bold text-[#394740]">
//             10
//           </p>
//         </div>
//       </div>

//       <div className="rounded-2xl border bg-white p-5">
//         <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
//           <form
//             onSubmit={handleSearch}
//             className="flex w-full gap-2 lg:max-w-md"
//           >
//             <div className="relative flex-1">
//               <Search
//                 size={18}
//                 className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//               />
//               <input
//                 value={searchInput}
//                 onChange={(event) =>
//                   setSearchInput(event.target.value)
//                 }
//                 placeholder="Search store, email or user ID"
//                 className="w-full rounded-xl border py-3 pl-10 pr-3 outline-none focus:border-[#607E6A]"
//               />
//             </div>

//             <button
//               type="submit"
//               className="rounded-xl bg-[#394740] px-5 font-semibold text-white hover:bg-[#607E6A]"
//             >
//               Search
//             </button>
//           </form>

//           <select
//             value={status}
//             onChange={(event) =>
//               handleStatusChange(event.target.value as StatusFilter)
//             }
//             className="rounded-xl border px-4 py-3 outline-none focus:border-[#607E6A]"
//           >
//             <option value="">All Applications</option>
//             <option value="pending">Pending</option>
//             <option value="approved">Approved</option>
//             <option value="rejected">Rejected</option>
//           </select>
//         </div>
//       </div>

//       <div className="overflow-hidden rounded-2xl border bg-white">
//         {loading ? (
//           <div className="flex min-h-64 items-center justify-center">
//             <Loader2 className="h-8 w-8 animate-spin text-[#607E6A]" />
//           </div>
//         ) : applications.length === 0 ? (
//           <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
//             <Store className="h-10 w-10 text-gray-300" />
//             <h2 className="mt-3 font-semibold text-[#394740]">
//               No applications found
//             </h2>
//             <p className="mt-1 text-sm text-gray-500">
//               Try another search or status filter.
//             </p>
//           </div>
//         ) : (
//           <div className="divide-y">
//             {applications.map((application) => (
//               <article
//                 key={application._id}
//                 className="p-5 sm:p-6"
//               >
//                 <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
//                   <div className="min-w-0 flex-1">
//                     <div className="flex flex-wrap items-center gap-3">
//                       <h2 className="text-lg font-bold text-[#394740]">
//                         {application.storeName}
//                       </h2>

//                       <span
//                         className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
//                           application.status === "pending"
//                             ? "bg-amber-50 text-amber-700"
//                             : application.status === "approved"
//                               ? "bg-green-50 text-green-700"
//                               : "bg-red-50 text-red-700"
//                         }`}
//                       >
//                         {application.status}
//                       </span>
//                     </div>

//                     <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
//                       {application.storeDescription}
//                     </p>

//                     <div className="mt-4 space-y-1 text-sm text-gray-500">
//                       <p>
//                         <strong>Applicant ID:</strong>{" "}
//                         {application.userId}
//                       </p>

//                       {application.businessEmail && (
//                         <p>
//                           <strong>Business email:</strong>{" "}
//                           {application.businessEmail}
//                         </p>
//                       )}

//                       {application.website && (
//                         <p>
//                           <strong>Website:</strong>{" "}
//                           <a
//                             href={application.website}
//                             target="_blank"
//                             rel="noreferrer"
//                             className="break-all text-[#607E6A] underline"
//                           >
//                             {application.website}
//                           </a>
//                         </p>
//                       )}

//                       <p>
//                         <strong>Submitted:</strong>{" "}
//                         {new Date(
//                           application.createdAt
//                         ).toLocaleDateString()}
//                       </p>
//                     </div>

//                     {application.status === "rejected" &&
//                       application.rejectionReason && (
//                         <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
//                           <strong>Rejection reason:</strong>{" "}
//                           {application.rejectionReason}
//                         </div>
//                       )}
//                   </div>

//                   {application.status === "pending" && (
//                     <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
//                       <button
//                         onClick={() =>
//                           void handleApprove(application)
//                         }
//                         disabled={actionId !== null}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#394740] px-4 py-3 text-sm font-semibold text-white hover:bg-[#607E6A] disabled:opacity-50"
//                       >
//                         {actionId === application._id ? (
//                           <Loader2 className="h-4 w-4 animate-spin" />
//                         ) : (
//                           <CheckCircle2 size={17} />
//                         )}
//                         Approve
//                       </button>

//                       <button
//                         onClick={() => {
//                           setRejectingId(application._id);
//                           setRejectionReason("");
//                         }}
//                         disabled={actionId !== null}
//                         className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
//                       >
//                         <XCircle size={17} />
//                         Reject
//                       </button>
//                     </div>
//                   )}
//                 </div>

//                 {rejectingId === application._id && (
//                   <div className="mt-5 rounded-xl border border-red-200 bg-red-50/50 p-4">
//                     <label className="mb-2 block text-sm font-semibold text-[#394740]">
//                       Rejection reason
//                     </label>

//                     <textarea
//                       rows={3}
//                       maxLength={1000}
//                       value={rejectionReason}
//                       onChange={(event) =>
//                         setRejectionReason(event.target.value)
//                       }
//                       placeholder="Explain why this application is being rejected."
//                       className="w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-red-400"
//                     />

//                     <div className="mt-3 flex flex-wrap gap-2">
//                       <button
//                         onClick={() => void handleReject()}
//                         disabled={
//                           !rejectionReason.trim() ||
//                           actionId !== null
//                         }
//                         className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
//                       >
//                         {actionId === application._id
//                           ? "Rejecting..."
//                           : "Confirm Rejection"}
//                       </button>

//                       <button
//                         onClick={() => {
//                           setRejectingId(null);
//                           setRejectionReason("");
//                         }}
//                         disabled={actionId !== null}
//                         className="rounded-xl border px-4 py-2.5 text-sm font-semibold text-gray-600"
//                       >
//                         Cancel
//                       </button>
//                     </div>
//                   </div>
//                 )}
//               </article>
//             ))}
//           </div>
//         )}

//         <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
//           <p className="text-sm text-gray-500">
//             Page {page} of {totalPages} · {totalResults} applications
//           </p>

//           <div className="flex gap-2">
//             <button
//               onClick={() => setPage((previous) => previous - 1)}
//               disabled={page <= 1 || loading}
//               className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Previous
//             </button>

//             <button
//               onClick={() => setPage((previous) => previous + 1)}
//               disabled={page >= totalPages || loading}
//               className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               Next
//             </button>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }



"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Search,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";

import {
  sellerApplicationApi,
  type SellerApplication,
} from "@/lib/seller-application-api";

type StatusFilter = "" | "pending" | "approved" | "rejected";

export default function AdminSellerApplicationsPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);

  const [status, setStatus] = useState<StatusFilter>("pending");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const loadApplications = useCallback(async () => {
    try {
      setLoading(true);

      const result = await sellerApplicationApi.getApplications({
        page,
        limit: 10,
        ...(status ? { status } : {}),
        search,
      });

      setApplications(result.applications);
      setTotalPages(Math.max(1, result.pagination.totalPages));
      setTotalResults(result.pagination.totalResults);
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to load seller applications."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  async function handleApprove(application: SellerApplication) {
    if (actionId) return;

    const confirmed = window.confirm(
      `Approve "${application.storeName}" and change this user's role to Seller?`
    );

    if (!confirmed) return;

    try {
      setActionId(application._id);

      const result = await sellerApplicationApi.approveApplication(
        application._id
      );

      toast.success(result.message || "Seller application approved.");

      await loadApplications();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to approve application."
      );
    } finally {
      setActionId(null);
    }
  }

  async function handleReject() {
    if (!rejectingId || actionId) return;

    if (!rejectionReason.trim()) {
      toast.error("Please provide a rejection reason.");
      return;
    }

    try {
      setActionId(rejectingId);

      const result = await sellerApplicationApi.rejectApplication(
        rejectingId,
        rejectionReason.trim()
      );

      toast.success(result.message || "Application rejected.");

      setRejectingId(null);
      setRejectionReason("");

      await loadApplications();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to reject application."
      );
    } finally {
      setActionId(null);
    }
  }

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleStatusChange(value: StatusFilter) {
    setStatus(value);
    setPage(1);
  }

  return (
    <main className="space-y-7 p-4 sm:p-6 lg:p-8">
      <div>
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E6EBE7] text-[#394740]">
            <Store size={25} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-[#394740]">
              Seller Applications
            </h1>
            <p className="text-sm text-gray-500">
              Review and manage buyer applications to become sellers.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Results</p>
          <p className="mt-2 text-2xl font-bold text-[#394740]">
            {totalResults}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Current Page</p>
          <p className="mt-2 text-2xl font-bold text-[#394740]">
            {page} / {totalPages}
          </p>
        </div>

        <div className="rounded-2xl border bg-white p-5">
          <p className="text-sm text-gray-500">Page Size</p>
          <p className="mt-2 text-2xl font-bold text-[#394740]">
            10
          </p>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <form
            onSubmit={handleSearch}
            className="flex w-full gap-2 lg:max-w-md"
          >
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search store, email or user ID"
                className="w-full rounded-xl border py-3 pl-10 pr-3 outline-none focus:border-[#607E6A]"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#394740] px-5 font-semibold text-white hover:bg-[#607E6A]"
            >
              Search
            </button>
          </form>

          <select
            value={status}
            onChange={(event) =>
              handleStatusChange(event.target.value as StatusFilter)
            }
            className="rounded-xl border px-4 py-3 outline-none focus:border-[#607E6A]"
          >
            <option value="">All Applications</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border bg-white">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#607E6A]" />
          </div>
        ) : applications.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <Store className="h-10 w-10 text-gray-300" />
            <h2 className="mt-3 font-semibold text-[#394740]">
              No applications found
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Try another search or status filter.
            </p>
          </div>
        ) : (
          <div className="divide-y">
            {applications.map((application) => (
              <article
                key={application._id}
                className="p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <h2 className="text-lg font-bold text-[#394740]">
                        {application.storeName}
                      </h2>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          application.status === "pending"
                            ? "bg-amber-50 text-amber-700"
                            : application.status === "approved"
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                        }`}
                      >
                        {application.status}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600">
                      {application.storeDescription}
                    </p>

                    <div className="mt-4 space-y-1 text-sm text-gray-500">
                      <p>
                        <strong>Applicant ID:</strong>{" "}
                        {application.userId}
                      </p>

                      {application.businessEmail && (
                        <p>
                          <strong>Business email:</strong>{" "}
                          {application.businessEmail}
                        </p>
                      )}

                      {application.website && (
                        <p>
                          <strong>Website:</strong>{" "}
                          <a
                            href={application.website}
                            target="_blank"
                            rel="noreferrer"
                            className="break-all text-[#607E6A] underline"
                          >
                            {application.website}
                          </a>
                        </p>
                      )}

                      <p>
                        <strong>Submitted:</strong>{" "}
                        {application.createdAt
                          ? new Date(
                              application.createdAt
                            ).toLocaleDateString()
                          : "Not available"}
                      </p>
                    </div>

                    {application.status === "rejected" &&
                      application.rejectionReason && (
                        <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                          <strong>Rejection reason:</strong>{" "}
                          {application.rejectionReason}
                        </div>
                      )}
                  </div>

                  {application.status === "pending" && (
                    <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                      <button
                        onClick={() => void handleApprove(application)}
                        disabled={actionId !== null}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#394740] px-4 py-3 text-sm font-semibold text-white hover:bg-[#607E6A] disabled:opacity-50"
                      >
                        {actionId === application._id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckCircle2 size={17} />
                        )}
                        Approve
                      </button>

                      <button
                        onClick={() => {
                          setRejectingId(application._id);
                          setRejectionReason("");
                        }}
                        disabled={actionId !== null}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={17} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {rejectingId === application._id && (
                  <div className="mt-5 rounded-xl border border-red-200 bg-red-50/50 p-4">
                    <label className="mb-2 block text-sm font-semibold text-[#394740]">
                      Rejection reason
                    </label>

                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={rejectionReason}
                      onChange={(event) =>
                        setRejectionReason(event.target.value)
                      }
                      placeholder="Explain why this application is being rejected."
                      className="w-full rounded-xl border border-gray-300 bg-white p-3 outline-none focus:border-red-400"
                    />

                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        onClick={() => void handleReject()}
                        disabled={
                          !rejectionReason.trim() || actionId !== null
                        }
                        className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {actionId === application._id
                          ? "Rejecting..."
                          : "Confirm Rejection"}
                      </button>

                      <button
                        onClick={() => {
                          setRejectingId(null);
                          setRejectionReason("");
                        }}
                        disabled={actionId !== null}
                        className="rounded-xl border px-4 py-2.5 text-sm font-semibold text-gray-600"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        <div className="flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Page {page} of {totalPages} · {totalResults} applications
          </p>

          <div className="flex gap-2">
            <button
              onClick={() => setPage((previous) => previous - 1)}
              disabled={page <= 1 || loading}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>

            <button
              onClick={() => setPage((previous) => previous + 1)}
              disabled={page >= totalPages || loading}
              className="rounded-lg border px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
