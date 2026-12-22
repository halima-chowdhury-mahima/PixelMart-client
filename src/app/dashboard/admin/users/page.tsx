
"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  Search,
  Users,
  ShieldCheck,
  ShoppingBag,
  Store,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Eye,
  X,
  Mail,
  CalendarDays,
  UserRound,
  Shield,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type UserRole = "Buyer" | "Seller" | "Admin";

interface AdminUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
  emailVerified: boolean;
  createdAt: string | null;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const roleStyles: Record<UserRole, string> = {
  Buyer: "bg-blue-50 text-blue-700 border-blue-200",
  Seller: "bg-purple-50 text-purple-700 border-purple-200",
  Admin: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    return result.data?.token;
  }, []);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token not found. Please sign in again.");
      }

      const params = new URLSearchParams({
        page: String(pagination.page),
        limit: String(pagination.limit),
        role: roleFilter,
        ...(search.trim() ? { search: search.trim() } : {}),
      });

      const response = await fetch(
        `${API_URL}/api/admin/users?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load users.");
      }

      setUsers(result.data || []);
      setPagination((previous) => ({
        ...previous,
        ...result.pagination,
      }));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, pagination.page, pagination.limit, roleFilter, search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchUsers();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchUsers]);

  const updateRole = async (
    user: AdminUser,
    newRole: "Buyer" | "Seller"
  ) => {
    if (user.role === newRole) return;

    const confirmed = window.confirm(
      `Change ${user.name || user.email}'s role from ${user.role} to ${newRole}?`
    );

    if (!confirmed) return;

    setUpdatingId(user.id);
    setError("");
    setSuccess("");

    try {
      const token = await getToken();

      if (!token) {
        throw new Error("Authentication token not found.");
      }

      const response = await fetch(
        `${API_URL}/api/admin/users/${encodeURIComponent(user.id)}/role`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ role: newRole }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to update user role.");
      }

      setSuccess(result.message || "User role updated successfully.");

      await fetchUsers();

      if (selectedUser?.id === user.id) {
        setSelectedUser({
          ...user,
          role: newRole,
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update user role."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const buyerCount = users.filter((user) => user.role === "Buyer").length;
  const sellerCount = users.filter((user) => user.role === "Seller").length;
  const adminCount = users.filter((user) => user.role === "Admin").length;

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-gray-500">
            <ShieldCheck size={16} />
            <span>Admin Dashboard</span>
            <span>/</span>
            <span className="text-gray-800">Users</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            User Management
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Manage platform users, monitor roles and review account information.
          </p>
        </div>

        <button
          onClick={() => void fetchUsers()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-100 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{success}</p>
          <button
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={pagination.total}
          icon={<Users size={21} />}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Buyers"
          value={buyerCount}
          icon={<ShoppingBag size={21} />}
          color="bg-indigo-50 text-indigo-600"
        />
        <StatCard
          title="Sellers"
          value={sellerCount}
          icon={<Store size={21} />}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          title="Admins"
          value={adminCount}
          icon={<ShieldCheck size={21} />}
          color="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Search and filters */}
      <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPagination((previous) => ({ ...previous, page: 1 }));
              }}
              placeholder="Search by name or email..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-gray-400 focus:bg-white focus:ring-2 focus:ring-gray-100"
            />
          </div>

          <select
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value);
              setPagination((previous) => ({ ...previous, page: 1 }));
            }}
            className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-700 outline-none focus:border-gray-400"
          >
            <option value="all">All Roles</option>
            <option value="Buyer">Buyers</option>
            <option value="Seller">Sellers</option>
            <option value="Admin">Admins</option>
          </select>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-gray-500">
          <span>
            Showing {users.length} of {pagination.total} users
          </span>
          <span>Latest registered users appear first</span>
        </div>
      </div>

      {/* Users table */}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 px-5 py-4">
          <h2 className="font-semibold text-gray-900">All Platform Users</h2>
          <p className="mt-1 text-xs text-gray-500">
            View account information and manage user roles.
          </p>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 size={30} className="animate-spin text-gray-500" />
            <p className="text-sm text-gray-500">Loading users...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-full bg-gray-100 p-4">
              <Users size={26} className="text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-800">No users found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or role filter.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setRoleFilter("all");
                setPagination((previous) => ({ ...previous, page: 1 }));
              }}
              className="mt-4 text-sm font-semibold text-gray-700 underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">User</th>
                    <th className="px-5 py-4 font-semibold">Role</th>
                    <th className="px-5 py-4 font-semibold">Email Status</th>
                    <th className="px-5 py-4 font-semibold">Joined</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {users.map((user) => (
                    <tr key={user.id} className="transition hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <UserAvatar user={user} />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-gray-900">
                              {user.name || "Unnamed User"}
                            </p>
                            <p className="max-w-[230px] truncate text-xs text-gray-500">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${roleStyles[user.role] || roleStyles.Buyer}`}
                        >
                          {user.role}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {user.emailVerified ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
                            <CheckCircle2 size={15} />
                            Verified
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-gray-500">
                            Not verified
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {formatDate(user.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setSelectedUser(user)}
                            title="View user details"
                            className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100"
                          >
                            <Eye size={16} />
                          </button>

                          {user.role !== "Admin" && (
                            <select
                              aria-label={`Change role for ${user.name}`}
                              value={user.role}
                              disabled={updatingId === user.id}
                              onChange={(event) =>
                                void updateRole(
                                  user,
                                  event.target.value as "Buyer" | "Seller"
                                )
                              }
                              className="max-w-[120px] rounded-lg border border-gray-200 bg-white px-2 py-2 text-xs font-medium text-gray-700 outline-none disabled:opacity-50"
                            >
                              <option value="Buyer">Buyer</option>
                              <option value="Seller">Seller</option>
                            </select>
                          )}

                          {updatingId === user.id && (
                            <Loader2
                              size={16}
                              className="animate-spin text-gray-500"
                            />
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-gray-500">
                Page {pagination.page} of{" "}
                {Math.max(1, pagination.totalPages)}
                {" · "}
                {pagination.total} total users
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      page: Math.max(1, previous.page - 1),
                    }))
                  }
                  disabled={pagination.page <= 1 || loading}
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} />
                  Previous
                </button>

                <button
                  onClick={() =>
                    setPagination((previous) => ({
                      ...previous,
                      page: Math.min(
                        previous.totalPages,
                        previous.page + 1
                      ),
                    }))
                  }
                  disabled={
                    pagination.page >= pagination.totalPages || loading
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900">
                  User Details
                </h2>
                <p className="text-xs text-gray-500">
                  Account information
                </p>
              </div>

              <button
                onClick={() => setSelectedUser(null)}
                className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6">
              <div className="flex flex-col items-center text-center">
                <UserAvatar user={selectedUser} large />
                <h3 className="mt-3 text-lg font-bold text-gray-900">
                  {selectedUser.name || "Unnamed User"}
                </h3>
                <p className="text-sm text-gray-500">
                  {selectedUser.email}
                </p>
                <span
                  className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${roleStyles[selectedUser.role]}`}
                >
                  {selectedUser.role}
                </span>
              </div>

              <div className="mt-6 space-y-4 rounded-xl bg-gray-50 p-4">
                <DetailRow
                  icon={<Mail size={17} />}
                  label="Email Address"
                  value={selectedUser.email || "Not available"}
                />
                <DetailRow
                  icon={<Shield size={17} />}
                  label="Email Verification"
                  value={
                    selectedUser.emailVerified ? "Verified" : "Not verified"
                  }
                />
                <DetailRow
                  icon={<CalendarDays size={17} />}
                  label="Registration Date"
                  value={formatDate(selectedUser.createdAt)}
                />
                <DetailRow
                  icon={<UserRound size={17} />}
                  label="User ID"
                  value={selectedUser.id}
                />
              </div>

              {selectedUser.role !== "Admin" && (
                <div className="mt-5">
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Change User Role
                  </label>

                  <select
                    value={selectedUser.role}
                    disabled={updatingId === selectedUser.id}
                    onChange={(event) =>
                      void updateRole(
                        selectedUser,
                        event.target.value as "Buyer" | "Seller"
                      )
                    }
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none focus:border-gray-400 disabled:opacity-50"
                  >
                    <option value="Buyer">Buyer</option>
                    <option value="Seller">Seller</option>
                  </select>
                  <p className="mt-2 text-xs text-gray-500">
                    The user may need to sign in again for the new role to
                    appear in their session.
                  </p>
                </div>
              )}

              {selectedUser.role === "Admin" && (
                <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                  Admin accounts are protected and cannot be modified here.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  title,
  value,
  icon,
  color,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="mt-2 text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`rounded-xl p-3 ${color}`}>{icon}</div>
      </div>
    </div>
  );
}

function UserAvatar({
  user,
  large = false,
}: {
  user: AdminUser;
  large?: boolean;
}) {
  const size = large ? 76 : 42;

  if (user.image) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-full bg-gray-100 ${
          large ? "h-[76px] w-[76px]" : "h-[42px] w-[42px]"
        }`}
      >
        <Image
          src={user.image}
          alt={user.name || "User"}
          fill
          sizes={`${size}px`}
          className="object-cover"
          unoptimized
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-gray-100 font-bold text-gray-500 ${
        large ? "h-[76px] w-[76px] text-2xl" : "h-[42px] w-[42px] text-sm"
      }`}
    >
      {(user.name || user.email || "U").charAt(0).toUpperCase()}
    </div>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 text-gray-400">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="break-all text-sm font-medium text-gray-800">{value}</p>
      </div>
    </div>
  );
}
