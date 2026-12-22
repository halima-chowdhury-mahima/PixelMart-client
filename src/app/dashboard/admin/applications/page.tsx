
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock3,
  ExternalLink,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Store,
  X,
  XCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ApplicationStatus = "pending" | "approved" | "rejected";
type StatusFilter = "all" | ApplicationStatus;

interface SellerApplication {
  _id: string;
  userId: string;
  fullName: string;
  storeName: string;
  category: string;
  portfolioUrl?: string;
  message: string;
  status: ApplicationStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
  updatedAt?: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ApplicationsResponse {
  success: boolean;
  message?: string;
  data: SellerApplication[];
  pagination: Pagination;
}

interface ReviewResponse {
  success: boolean;
  message?: string;
  data?: SellerApplication;
}

const PAGE_SIZE = 10;

async function adminRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const tokenResult = await authClient.token();
  const token = tokenResult.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please log in again.");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
    cache: "no-store",
  });

  const result = await response.json();

  if (!response.ok || result.success === false) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result as T;
}

function formatDate(date?: string) {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-rose-50 text-rose-700 ring-rose-200",
  };

  const icons = {
    pending: <Clock3 size={13} />,
    approved: <CheckCircle2 size={13} />,
    rejected: <XCircle size={13} />,
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${styles[status]}`}
    >
      {icons[status]}
      {status}
    </span>
  );
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<SellerApplication[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] =
    useState<SellerApplication | null>(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(PAGE_SIZE),
      });

      if (statusFilter !== "all") {
        params.set("status", statusFilter);
      }

      const result = await adminRequest<ApplicationsResponse>(
        `/api/seller-applications?${params.toString()}`
      );

      setApplications(result.data || []);
      setPagination(
        result.pagination || {
          page,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load seller applications."
      );
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadApplications();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadApplications]);

  const filteredApplications = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return applications;

    return applications.filter((application) => {
      const searchableText = [
        application.fullName,
        application.storeName,
        application.category,
        application.message,
        application.portfolioUrl || "",
        application.userId,
      ]
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [applications, search]);

  const handleFilterChange = (filter: StatusFilter) => {
    setStatusFilter(filter);
    setPage(1);
    setSearch("");
  };

  const handleReview = async (
    application: SellerApplication,
    status: "approved" | "rejected"
  ) => {
    const action = status === "approved" ? "approve" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${application.fullName}'s seller application?`
    );

    if (!confirmed) return;

    setProcessingId(application._id);
    setActionError("");

    try {
      await adminRequest<ReviewResponse>(
        `/api/seller-applications/${application._id}/review`,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        }
      );

      setSelectedApplication(null);
      await loadApplications();
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : `Failed to ${action} application.`
      );
    } finally {
      setProcessingId(null);
    }
  };

  const filters: { label: string; value: StatusFilter }[] = [
    { label: "All applications", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
  ];

  return (
    <main className="min-h-screen space-y-7 bg-[#f7f9fc] p-4 text-[#101B35] sm:p-6 lg:p-8">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-[#18A999]">
            <Store size={16} />
            Admin Dashboard
          </div>

          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Seller Applications
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Review applications and manage seller account approvals.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void loadApplications()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </section>

      {/* Summary */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Applications found</p>
              <p className="mt-2 text-3xl font-bold">
                {pagination.total}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Based on the selected status filter
              </p>
            </div>
            <div className="rounded-xl bg-[#e8f8f5] p-3 text-[#18A999]">
              <Store size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Current page</p>
              <p className="mt-2 text-3xl font-bold">
                {pagination.totalPages > 0 ? page : 0}
                <span className="text-lg font-medium text-slate-400">
                  {" "}
                  / {pagination.totalPages}
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {applications.length} applications displayed
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Eye size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleFilterChange(filter.value)}
                className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                  statusFilter === filter.value
                    ? "bg-[#101B35] text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search this page by applicant, store, category..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#18A999] focus:bg-white focus:ring-2 focus:ring-[#18A999]/10"
            />
          </div>

          <p className="text-xs text-slate-400">
            Search filters the applications currently loaded on this page.
          </p>
        </div>
      </section>

      {/* Action error */}
      {actionError && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{actionError}</p>
          <button
            type="button"
            onClick={() => setActionError("")}
            className="ml-auto"
            aria-label="Dismiss error"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Main table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold">Application list</h2>
            <p className="mt-1 text-xs text-slate-500">
              Review submitted seller applications.
            </p>
          </div>

          <span className="text-xs font-medium text-slate-500">
            {filteredApplications.length} shown
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-slate-500">
            <Loader2 size={30} className="animate-spin text-[#18A999]" />
            <p className="text-sm">Loading applications...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <AlertCircle size={32} className="mb-3 text-rose-500" />
            <p className="font-semibold text-slate-800">
              Could not load applications
            </p>
            <p className="mt-2 max-w-md text-sm text-slate-500">{error}</p>
            <button
              type="button"
              onClick={() => void loadApplications()}
              className="mt-4 rounded-xl bg-[#101B35] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1b2c50]"
            >
              Try again
            </button>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 rounded-2xl bg-slate-100 p-4 text-slate-400">
              <Store size={28} />
            </div>
            <p className="font-semibold text-slate-800">
              No applications found
            </p>
            <p className="mt-1 text-sm text-slate-500">
              {search
                ? "Try another search term."
                : "There are no applications under this filter yet."}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Applicant</th>
                    <th className="px-5 py-4 font-semibold">Store</th>
                    <th className="px-5 py-4 font-semibold">Category</th>
                    <th className="px-5 py-4 font-semibold">Submitted</th>
                    <th className="px-5 py-4 font-semibold">Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredApplications.map((application) => (
                    <tr
                      key={application._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {application.fullName}
                        </p>
                        <p className="mt-1 max-w-44 truncate text-xs text-slate-400">
                          ID: {application.userId}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-700">
                          {application.storeName}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                          {application.category}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(application.createdAt)}
                      </td>

                      <td className="px-5 py-4">
                        <StatusBadge status={application.status} />
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSelectedApplication(application)
                            }
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          {application.status === "pending" && (
                            <>
                              <button
                                type="button"
                                disabled={processingId === application._id}
                                onClick={() =>
                                  void handleReview(application, "approved")
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                              >
                                {processingId === application._id ? (
                                  <Loader2 size={14} className="animate-spin" />
                                ) : (
                                  <Check size={14} />
                                )}
                                Approve
                              </button>

                              <button
                                type="button"
                                disabled={processingId === application._id}
                                onClick={() =>
                                  void handleReview(application, "rejected")
                                }
                                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50"
                              >
                                <X size={14} />
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <p className="text-xs text-slate-500">
                Showing page {page} of {pagination.totalPages || 1} ·{" "}
                {pagination.total} total applications
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={14} />
                  Previous
                </button>

                <span className="min-w-8 text-center text-sm font-semibold">
                  {page}
                </span>

                <button
                  type="button"
                  disabled={
                    page >= pagination.totalPages || loading ||
                    pagination.totalPages === 0
                  }
                  onClick={() =>
                    setPage((current) =>
                      Math.min(pagination.totalPages, current + 1)
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* Application details modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedApplication(null);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="application-modal-title"
            className="my-8 w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2
                  id="application-modal-title"
                  className="text-lg font-bold"
                >
                  Application details
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Submitted {formatDate(selectedApplication.createdAt)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close details"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[65vh] space-y-5 overflow-y-auto p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-slate-400">Current status</p>
                  <div className="mt-2">
                    <StatusBadge status={selectedApplication.status} />
                  </div>
                </div>

                <div className="rounded-xl bg-[#e8f8f5] p-3 text-[#18A999]">
                  <Store size={24} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Applicant name</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedApplication.fullName}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Store name</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedApplication.storeName}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedApplication.category}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">User ID</p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-700">
                    {selectedApplication.userId}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-semibold text-slate-700">
                  Application message
                </p>
                <div className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-white p-4 text-sm leading-7 text-slate-600">
                  {selectedApplication.message}
                </div>
              </div>

              {selectedApplication.portfolioUrl && (
                <div>
                  <p className="mb-2 text-sm font-semibold text-slate-700">
                    Portfolio / Website
                  </p>
                  <a
                    href={selectedApplication.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-2 break-all text-sm font-medium text-[#159b8d] hover:underline"
                  >
                    {selectedApplication.portfolioUrl}
                    <ExternalLink size={14} className="shrink-0" />
                  </a>
                </div>
              )}

              {selectedApplication.reviewedAt && (
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Reviewed on</p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {formatDate(selectedApplication.reviewedAt)}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={() => setSelectedApplication(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                Close
              </button>

              {selectedApplication.status === "pending" && (
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    disabled={processingId === selectedApplication._id}
                    onClick={() =>
                      void handleReview(selectedApplication, "rejected")
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                  >
                    <XCircle size={16} />
                    Reject
                  </button>

                  <button
                    type="button"
                    disabled={processingId === selectedApplication._id}
                    onClick={() =>
                      void handleReview(selectedApplication, "approved")
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                  >
                    {processingId === selectedApplication._id ? (
                      <Loader2 size={16} className="animate-spin" />
                    ) : (
                      <CheckCircle2 size={16} />
                    )}
                    Approve application
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
