
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  ShieldCheck,
  ShieldAlert,
  Users,
  ChevronLeft,
  ChevronRight,
  X,
  AlertTriangle,
} from "lucide-react";

import { adminUsersApi } from "@/lib/admin-users-api";

import type {
  AdminUser,
  AdminUserRole,
} from "@/types/admin-users";

const ROLES: AdminUserRole[] = ["admin", "seller", "buyer"];

function formatDate(date: string | null) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function getErrorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Something went wrong.";
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const loadUsers = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const result = await adminUsersApi.getUsers({
        page,
        limit: 10,
        search,
        role: roleFilter,
        status: statusFilter,
      });

      setUsers(result.users);
      setTotalPages(Math.max(1, result.pagination.totalPages));
      setTotalUsers(result.pagination.totalUsers);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [page, search, roleFilter, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUsers();
    }, 250);

    return () => clearTimeout(timer);
  }, [loadUsers]);

  function handleSearch(value: string) {
    setSearch(value);
    setPage(1);
  }

  function handleRoleFilter(value: string) {
    setRoleFilter(value);
    setPage(1);
  }

  function handleStatusFilter(value: string) {
    setStatusFilter(value);
    setPage(1);
  }

  async function viewDetails(user: AdminUser) {
    setDetailsLoading(true);
    setSelectedUser(user);

    try {
      const result = await adminUsersApi.getUser(user.id);
      setSelectedUser(result.user);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setDetailsLoading(false);
    }
  }

  async function handleRoleChange(
    user: AdminUser,
    newRole: AdminUserRole
  ) {
    if (newRole === user.role) return;

    const confirmed = window.confirm(
      `Change ${user.name || user.email}'s role from ${user.role} to ${newRole}?`
    );

    if (!confirmed) return;

    setActionLoading(user.id);
    setError("");
    setNotice("");

    try {
      const result = await adminUsersApi.changeRole(
        user.id,
        newRole
      );

      setNotice(result.message);

      if (selectedUser?.id === user.id) {
        setSelectedUser(result.user);
      }

      await loadUsers(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  }

  async function handleStatusChange(user: AdminUser) {
    const action =
      user.accountStatus === "blocked" ? "unblock" : "block";

    const confirmed = window.confirm(
      action === "block"
        ? `Block ${user.name || user.email}? They will lose access to all protected platform activities.`
        : `Unblock ${user.name || user.email}? They will regain access according to their assigned role.`
    );

    if (!confirmed) return;

    setActionLoading(user.id);
    setError("");
    setNotice("");

    try {
      const result = await adminUsersApi.updateStatus(
        user.id,
        action
      );

      setNotice(result.message);

      if (selectedUser?.id === user.id) {
        setSelectedUser(result.user);
      }

      await loadUsers(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setActionLoading(null);
    }
  }

  return (
    <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Administration
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
            User Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Manage registered users, roles and account access.
          </p>
        </div>

        <button
          onClick={() => void loadUsers(true)}
          disabled={refreshing || loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {notice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
          {notice}
        </div>
      )}

      {/* Total users */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
            <Users size={24} />
          </div>

          <div>
            <p className="text-sm text-slate-500">
              Registered Users
            </p>
            <h2 className="text-2xl font-bold text-slate-900">
              {totalUsers.toLocaleString()}
            </h2>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-3">
        <div className="relative">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) => handleSearch(event.target.value)}
            placeholder="Search name or email..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(event) => handleRoleFilter(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Roles</option>
          <option value="admin">Admin</option>
          <option value="seller">Seller</option>
          <option value="buyer">Buyer</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => handleStatusFilter(event.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
        >
          <option value="">All Account Statuses</option>
          <option value="active">Active</option>
          <option value="blocked">Blocked</option>
        </select>
      </div>

      {/* User table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
          <h2 className="font-bold text-slate-900">
            Registered Accounts
          </h2>

          <p className="text-xs text-slate-500">
            {users.length} displayed on this page
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-60 items-center justify-center">
            <RefreshCw className="animate-spin text-indigo-600" size={26} />
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-60 flex-col items-center justify-center px-4 text-center">
            <Users size={35} className="text-slate-300" />
            <h3 className="mt-4 font-semibold text-slate-800">
              No users found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-4 font-semibold">User</th>
                  <th className="px-5 py-4 font-semibold">Role</th>
                  <th className="px-5 py-4 font-semibold">Account Status</th>
                  <th className="px-5 py-4 font-semibold">Registration Date</th>
                  <th className="px-5 py-4 font-semibold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {user.image ? (
                          <img
                            src={user.image}
                            alt=""
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 font-semibold text-indigo-600">
                            {(user.name || user.email || "U")
                              .charAt(0)
                              .toUpperCase()}
                          </div>
                        )}

                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {user.name || "Unnamed user"}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <select
                        value={user.role}
                        disabled={actionLoading === user.id}
                        onChange={(event) =>
                          void handleRoleChange(
                            user,
                            event.target.value as AdminUserRole
                          )
                        }
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 disabled:opacity-50"
                      >
                        {ROLES.map((role) => (
                          <option key={role} value={role}>
                            {role.charAt(0).toUpperCase() + role.slice(1)}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-5 py-4">
                      {user.accountStatus === "blocked" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
                          <ShieldAlert size={14} />
                          Blocked
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                          <ShieldCheck size={14} />
                          Active
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => void viewDetails(user)}
                          title="View details"
                          className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          onClick={() => void handleStatusChange(user)}
                          disabled={actionLoading === user.id}
                          className={`rounded-lg px-3 py-2 text-xs font-semibold disabled:opacity-50 ${
                            user.accountStatus === "blocked"
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-red-50 text-red-700 hover:bg-red-100"
                          }`}
                        >
                          {actionLoading === user.id
                            ? "Please wait..."
                            : user.accountStatus === "blocked"
                              ? "Unblock"
                              : "Block"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-4">
          <p className="text-xs text-slate-500">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* User details modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-slate-900">
                User Details
              </h2>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-48 items-center justify-center">
                <RefreshCw className="animate-spin text-indigo-600" />
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                <div className="flex items-center gap-4">
                  {selectedUser.image ? (
                    <img
                      src={selectedUser.image}
                      alt=""
                      className="h-16 w-16 rounded-full object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-indigo-50 text-xl font-bold text-indigo-600">
                      {(selectedUser.name || "U")
                        .charAt(0)
                        .toUpperCase()}
                    </div>
                  )}

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {selectedUser.name || "Unnamed user"}
                    </h3>
                    <p className="text-sm text-slate-500">
                      {selectedUser.email}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Role</p>
                    <p className="mt-1 font-semibold capitalize text-slate-800">
                      {selectedUser.role}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Status</p>
                    <p className="mt-1 font-semibold capitalize text-slate-800">
                      {selectedUser.accountStatus}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">
                      Registration Date
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatDate(selectedUser.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs text-slate-500">Last Updated</p>
                    <p className="mt-1 text-sm font-semibold text-slate-800">
                      {formatDate(selectedUser.updatedAt)}
                    </p>
                  </div>

                  {selectedUser.accountStatus === "blocked" && (
                    <div className="col-span-2 rounded-xl bg-red-50 p-3">
                      <p className="text-xs text-red-600">Blocked Date</p>
                      <p className="mt-1 text-sm font-semibold text-red-800">
                        {formatDate(selectedUser.blockedAt)}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
