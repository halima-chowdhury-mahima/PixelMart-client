
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import { authClient } from "@/lib/auth-client";
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogOut,
  Mail,
  MessageSquare,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  X,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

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
  updatedAt?: string;
};

type SupportResponse = {
  success: boolean;
  message?: string;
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

const managementLinks = [
  {
    title: "Manage Users",
    description: "View and manage buyer and seller accounts.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Manage Products",
    description: "Review, approve, or reject submitted products.",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    title: "Manage Orders",
    description: "Monitor marketplace orders and transactions.",
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    title: "Seller Applications",
    description: "Review applications from new creators.",
    href: "/dashboard/admin/applications",
    icon: Store,
  },
  {
    title: "Manage Reviews",
    description: "Monitor customer reviews and feedback.",
    href: "/dashboard/admin/reviews",
    icon: MessageSquare,
  },
  {
    title: "Payment Management",
    description: "Review payment records and platform revenue.",
    href: "/dashboard/admin/payments",
    icon: ShoppingBag,
  },
];

const statusStyles: Record<SupportStatus, string> = {
  new: "bg-blue-50 text-blue-700",
  in_progress: "bg-amber-50 text-amber-700",
  resolved: "bg-green-50 text-green-700",
};

const statusLabels: Record<SupportStatus, string> = {
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
};

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export default function AdminDashboardPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    new: 0,
    inProgress: 0,
    resolved: 0,
  });

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [selectedMessage, setSelectedMessage] =
    useState<SupportMessage | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState("");

  const getHeaders = useCallback(async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Authentication token not found. Please log in again.");
    }

    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    };
  }, []);

  const loadMessages = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const headers = await getHeaders();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);

      const response = await fetch(
        `${API_URL}/api/admin/support?${params.toString()}`,
        {
          method: "GET",
          headers,
          cache: "no-store",
        }
      );

      const result = (await response.json()) as SupportResponse;

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load support messages."
        );
      }

      setMessages(result.data || []);
      setStats(
        result.stats || {
          total: 0,
          new: 0,
          inProgress: 0,
          resolved: 0,
        }
      );
      setTotalPages(result.pagination?.totalPages || 1);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getHeaders, page, search, statusFilter]);

  useEffect(() => {
  let cancelled = false;

  const fetchMessages = async () => {
    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search) params.set("search", search);
      if (statusFilter) params.set("status", statusFilter);

      const response = await fetch(
        `${API_URL}/api/admin/support?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result = (await response.json()) as SupportResponse;

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load support messages.");
      }

      if (!cancelled) {
        setMessages(result.data || []);
        setStats(result.stats || {
          total: 0,
          new: 0,
          inProgress: 0,
          resolved: 0,
        });
        setTotalPages(result.pagination?.totalPages || 1);
        setError("");
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  void fetchMessages();

  return () => {
    cancelled = true;
  };
}, [page, search, statusFilter]);

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleOpenMessage = async (id: string) => {
    try {
      setDetailLoading(true);
      setSelectedMessage(null);

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/support/${id}`,
        {
          method: "GET",
          headers,
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load message.");
      }

      setSelectedMessage(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load message."
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const handleStatusUpdate = async (
    id: string,
    status: SupportStatus
  ) => {
    try {
      setUpdatingId(id);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const headers = await getHeaders();

      const response = await fetch(
        `${API_URL}/api/admin/support/${id}/status`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to update status.");
      }

      setSelectedMessage(result.data);
      await loadMessages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Status update failed."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const statCards = [
    {
      label: "Total Support Messages",
      value: stats.total,
      icon: MessageSquare,
    },
    {
      label: "New Messages",
      value: stats.new,
      icon: Mail,
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      icon: Clock,
    },
    {
      label: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
    },
  ];

  return (
    <main className="min-h-screen bg-cream">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface px-5 py-7 lg:flex">
          <Link
            href="/"
            className="mb-8 font-serif text-2xl font-bold text-charcoal"
          >
            PixelMart<span className="text-gold">.</span>
          </Link>

          <div className="mb-8 rounded-2xl bg-charcoal p-4 text-white">
            <ProfileAvatar
              size={44}
              className="border border-white/20 bg-white/10 text-white"
            />
            <p className="mt-3 text-sm font-semibold">Administrator</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-white/50">
              Platform control
            </p>
          </div>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Administration
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/admin"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            {managementLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
                >
                  <Icon size={18} />
                  {item.title}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto border-t border-border pt-5">
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Settings size={18} />
              Settings
            </Link>

            <Link
              href="/login"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <LogOut size={18} />
              Sign Out
            </Link>
          </div>
        </aside>

        {/* Main */}
        <div className="min-w-0 flex-1">
          <header className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-8">
            <div>
              <p className="text-xs text-muted">Platform Management</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                Admin Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/dashboard/admin"
                aria-label="Dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal hover:bg-cream"
              >
                <Bell size={17} />
              </Link>
              <ProfileAvatar size={40} className="border border-border" />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
            {/* Welcome */}
            <section className="rounded-3xl bg-charcoal p-7 text-white sm:p-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                    <ShieldCheck size={13} />
                    Administration center
                  </div>

                  <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                    Platform Overview.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-white/65">
                    Manage marketplace operations and respond to customer
                    support requests from one place.
                  </p>
                </div>

                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3 text-xs font-bold text-charcoal transition hover:bg-white"
                >
                  Visit Marketplace
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* Support Statistics */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Support Performance
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Live statistics from your support database.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-gold">
                        <Icon size={20} />
                      </div>

                      <p className="mt-5 text-xs text-muted">
                        {stat.label}
                      </p>
                      <p className="mt-1 font-serif text-3xl font-bold text-charcoal">
                        {stat.value.toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Management Links */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Platform Management
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Quick access to marketplace management sections.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {managementLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="group rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-gold">
                          <Icon size={20} />
                        </div>

                        <ArrowUpRight
                          size={17}
                          className="text-muted transition group-hover:text-gold"
                        />
                      </div>

                      <h3 className="mt-5 text-sm font-semibold text-charcoal">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-muted">
                        {item.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Support Messages */}
            <section>
              <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Customer Support Messages
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Review messages submitted through the contact form.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => void loadMessages()}
                  disabled={loading}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-cream disabled:opacity-50"
                >
                  <RefreshCw
                    size={14}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              {/* Search and filter */}
              <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4 sm:flex-row">
                <form
                  onSubmit={handleSearch}
                  className="flex min-w-0 flex-1 gap-2"
                >
                  <div className="relative min-w-0 flex-1">
                    <Search
                      size={16}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-muted"
                    />
                    <input
                      value={searchInput}
                      onChange={(event) =>
                        setSearchInput(event.target.value)
                      }
                      placeholder="Search name, email, subject..."
                      className="w-full rounded-xl border border-border bg-cream py-3 pl-9 pr-3 text-xs text-charcoal outline-none focus:border-gold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="rounded-xl bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
                  >
                    Search
                  </button>
                </form>

                <select
                  value={statusFilter}
                  onChange={(event) => {
                    setStatusFilter(event.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-border bg-cream px-4 py-3 text-xs text-charcoal outline-none focus:border-gold"
                >
                  <option value="">All statuses</option>
                  <option value="new">New</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              {error && (
                <div className="mb-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <p className="flex-1">{error}</p>
                  <button
                    type="button"
                    onClick={() => setError("")}
                    aria-label="Dismiss error"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {loading ? (
                  <div className="flex min-h-52 flex-col items-center justify-center gap-3 text-muted">
                    <Loader2 size={28} className="animate-spin text-gold" />
                    <p className="text-xs">Loading support messages...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex min-h-52 flex-col items-center justify-center px-5 text-center">
                    <MessageSquare size={34} className="text-muted" />
                    <h3 className="mt-4 text-sm font-semibold text-charcoal">
                      No support messages found
                    </h3>
                    <p className="mt-2 text-xs text-muted">
                      New customer messages will appear here.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="divide-y divide-border">
                      {messages.map((message) => (
                        <div
                          key={message._id}
                          className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5"
                        >
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                            <Mail size={19} />
                          </div>

                          <div className="min-w-0 flex-1">
                            <h3 className="truncate text-sm font-semibold text-charcoal">
                              {message.subject}
                            </h3>
                            <p className="mt-1 text-xs text-muted">
                              {message.name} · {message.email}
                            </p>
                            <p className="mt-1 text-[10px] text-muted">
                              {formatDate(message.createdAt)}
                            </p>
                          </div>

                          <span
                            className={`w-fit rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusStyles[message.status]}`}
                          >
                            {statusLabels[message.status]}
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              void handleOpenMessage(message._id)
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-cream"
                          >
                            View message
                            <ArrowRight size={13} />
                          </button>
                        </div>
                      ))}
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col gap-3 border-t border-border bg-cream/50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-muted">
                        Page {page} of {totalPages}
                      </p>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={page <= 1 || loading}
                          onClick={() => setPage((current) => current - 1)}
                          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Previous
                        </button>

                        <button
                          type="button"
                          disabled={page >= totalPages || loading}
                          onClick={() => setPage((current) => current + 1)}
                          className="rounded-full border border-border bg-surface px-4 py-2 text-xs font-semibold text-charcoal disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Next
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </section>

            {/* Admin Notice */}
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                <ShieldCheck size={21} />
              </div>

              <div className="flex-1">
                <h3 className="text-sm font-semibold text-charcoal">
                  Keep your marketplace secure
                </h3>
                <p className="mt-1 text-xs leading-6 text-muted">
                  Only authorized administrators can access support
                  messages and update their status.
                </p>
              </div>

              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
              >
                Contact Page
                <ArrowRight size={14} />
              </Link>
            </section>

            <footer className="border-t border-border py-5 text-center text-[11px] text-muted">
              © 2026 PixelMart. All rights reserved.
            </footer>
          </div>
        </div>
      </div>

      {/* Message Details Modal */}
      {(detailLoading || selectedMessage) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-surface p-6 shadow-2xl sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-gold">
                  Customer Support
                </p>
                <h2 className="mt-2 font-serif text-xl font-bold text-charcoal">
                  Message Details
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedMessage(null)}
                aria-label="Close message details"
                className="rounded-full border border-border p-2 text-muted hover:bg-cream"
              >
                <X size={18} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-48 items-center justify-center">
                <Loader2 size={28} className="animate-spin text-gold" />
              </div>
            ) : selectedMessage ? (
              <div className="space-y-5">
                <div className="grid gap-4 rounded-2xl bg-cream p-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      Sender
                    </p>
                    <p className="mt-1 text-sm font-semibold text-charcoal">
                      {selectedMessage.name}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      Email
                    </p>
                    <a
                      href={`mailto:${selectedMessage.email}`}
                      className="mt-1 block break-all text-sm font-semibold text-charcoal hover:text-gold"
                    >
                      {selectedMessage.email}
                    </a>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      Received
                    </p>
                    <p className="mt-1 text-sm text-charcoal">
                      {formatDate(selectedMessage.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-muted">
                      Current Status
                    </p>
                    <span
                      className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedMessage.status]}`}
                    >
                      {statusLabels[selectedMessage.status]}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-muted">Subject</p>
                  <h3 className="mt-2 text-base font-bold text-charcoal">
                    {selectedMessage.subject}
                  </h3>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-muted">
                    Customer Message
                  </p>
                  <div className="whitespace-pre-wrap rounded-2xl border border-border bg-cream p-5 text-sm leading-7 text-charcoal">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="border-t border-border pt-5">
                  <label
                    htmlFor="support-status"
                    className="mb-2 block text-xs font-semibold text-charcoal"
                  >
                    Update Support Status
                  </label>

                  <select
                    id="support-status"
                    value={selectedMessage.status}
                    disabled={updatingId === selectedMessage._id}
                    onChange={(event) =>
                      void handleStatusUpdate(
                        selectedMessage._id,
                        event.target.value as SupportStatus
                      )
                    }
                    className="w-full rounded-xl border border-border bg-cream px-4 py-3 text-sm text-charcoal outline-none focus:border-gold disabled:opacity-50"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>

                  {updatingId === selectedMessage._id && (
                    <p className="mt-2 flex items-center gap-2 text-xs text-muted">
                      <Loader2 size={14} className="animate-spin" />
                      Updating status...
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <a
                    href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
                  >
                    <Mail size={15} />
                    Reply by Email
                  </a>

                  <button
                    type="button"
                    onClick={() => setSelectedMessage(null)}
                    className="rounded-full border border-border px-5 py-3 text-xs font-semibold text-charcoal hover:bg-cream"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </main>
  );
}
