
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  Loader2,
  Mail,
  MessageSquare,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  X,
} from "lucide-react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type SupportStatus = "new" | "in_progress" | "resolved";

type SupportMessage = {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: SupportStatus;
  createdAt: string;
};

type SupportResponse = {
  success: boolean;
  data: SupportMessage[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats: {
    total: number;
    new: number;
    inProgress: number;
    resolved: number;
  };
};

const statusStyles: Record<SupportStatus, string> = {
  new: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-emerald-50 text-emerald-700",
};

const statusLabels: Record<SupportStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
};

export default function AdminSupportPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
  });
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState<SupportMessage | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    return result.data?.token ?? "";
  }, []);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const currentToken = token || await getToken();

      if (!currentToken) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      if (!token) setToken(currentToken);

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) params.set("search", search.trim());
      if (status) params.set("status", status);

      const response = await fetch(
        `${API_URL}/api/admin/support?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load support messages.");
      }

      const data = result as SupportResponse;

      setMessages(data.data);
      setStats(data.stats);
      setTotalPages(Math.max(1, data.pagination.totalPages));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, page, search, status, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadMessages();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadMessages]);

  const updateStatus = async (
    id: string,
    newStatus: SupportStatus
  ) => {
    setUpdating(true);
    setError("");

    try {
      const currentToken = token || await getToken();

      const response = await fetch(
        `${API_URL}/api/admin/support/${id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not update status.");
      }

      setSelected(result.data);
      await loadMessages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed."
      );
    } finally {
      setUpdating(false);
    }
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const changeFilter = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div>
          <Link
            href="/dashboard/admin"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-amber-600">
                ADMINISTRATION
              </p>
              <h1 className="mt-1 text-3xl font-bold text-slate-900">
                Support Messages
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Manage customer questions and support requests.
              </p>
            </div>

            <button
              onClick={() => void loadMessages()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Messages", value: stats.total, icon: MessageSquare },
            { label: "New", value: stats.new, icon: Mail },
            { label: "In Progress", value: stats.inProgress, icon: Clock },
            { label: "Resolved", value: stats.resolved, icon: CheckCircle2 },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <item.icon size={19} className="text-amber-600" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder="Search name, email or subject..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={status}
              onChange={(event) => changeFilter(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="">All Statuses</option>
              <option value="new">New</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {error && (
            <div className="m-5 flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="shrink-0" />
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-amber-600" size={30} />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <MessageSquare size={35} className="text-slate-300" />
              <h3 className="mt-4 font-semibold text-slate-800">
                No messages found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Customer</th>
                    <th className="px-5 py-4">Subject</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {messages.map((message) => (
                    <tr key={message._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {message.name}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {message.email}
                        </p>
                      </td>
                      <td className="max-w-xs truncate px-5 py-4 text-slate-700">
                        {message.subject}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-slate-500">
                        {new Date(message.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[message.status]}`}>
                          {statusLabels[message.status]}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(message)}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Page {page} of {totalPages}
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
                disabled={page >= totalPages || loading}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-amber-600">
                  Support Request
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selected.subject}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            <div className="mt-5 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Customer</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selected.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Email</p>
                <p className="mt-1 break-all font-semibold text-slate-800">
                  {selected.email}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Submitted</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {new Date(selected.createdAt).toLocaleString()}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Current Status</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {statusLabels[selected.status]}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="font-semibold text-slate-900">Message</h3>
              <p className="mt-2 whitespace-pre-wrap rounded-xl border border-slate-100 p-4 text-sm leading-7 text-slate-600">
                {selected.message}
              </p>
            </div>

            <div className="mt-6">
              <label className="text-sm font-semibold text-slate-800">
                Update Status
              </label>
              <select
                value={selected.status}
                disabled={updating}
                onChange={(event) =>
                  void updateStatus(
                    selected._id,
                    event.target.value as SupportStatus
                  )
                }
                className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-amber-500 disabled:opacity-50"
              >
                <option value="new">New</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>

              {updating && (
                <p className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 size={14} className="animate-spin" />
                  Updating status...
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
