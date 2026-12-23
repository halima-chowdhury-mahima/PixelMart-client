
"use client";

import { useCallback, useEffect, useState, type FormEvent, type ElementType } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  AlertCircle,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  CreditCard,
  ExternalLink,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Package,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  X,
  Inbox,
  Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

type SupportStatus = "new" | "in_progress" | "resolved";

interface SupportMessage {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: SupportStatus;
  createdAt: string;
  updatedAt?: string;
}

interface SupportResponse {
  success: boolean;
  message?: string;
  data: SupportMessage[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  stats?: {
    total: number;
    new: number;
    inProgress: number;
    resolved: number;
  };
}

const managementLinks = [
  {
    label: "Users",
    description: "Manage marketplace accounts",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    label: "Products",
    description: "Review and manage listings",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    label: "Orders",
    description: "Track customer purchases",
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    label: "Seller Applications",
    description: "Review seller requests",
    href: "/dashboard/admin/applications",
    icon: Store,
  },
  {
    label: "Reviews",
    description: "Monitor customer feedback",
    href: "/dashboard/admin/reviews",
    icon: MessageSquare,
  },
  {
    label: "Payments",
    description: "View payment transactions",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },
];

const statusStyles: Record<SupportStatus, string> = {
  new: "border-orange-200 bg-orange-50 text-orange-700",
  in_progress: "border-amber-200 bg-amber-50 text-amber-700",
  resolved: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const statusLabels: Record<SupportStatus, string> = {
  new: "New",
  in_progress: "In progress",
  resolved: "Resolved",
};

const emptyStats = {
  total: 0,
  new: 0,
  inProgress: 0,
  resolved: 0,
};

function formatDate(value: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(value: string) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#A58B65]">
        {eyebrow}
      </p>
      <h2 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-[#292820] sm:text-[27px]">
        {title}
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-[#898378]">
        {description}
      </p>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon: Icon,
  accent,
  iconColor,
}: {
  title: string;
  value: number;
  description: string;
  icon: ElementType;
  accent: string;
  iconColor: string;
}) {
  return (
    <div className="group relative overflow-hidden rounded-[22px] border border-[#EAE4D9] bg-white p-5 shadow-[0_5px_25px_rgba(40,37,29,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D8C8AC] hover:shadow-[0_16px_35px_rgba(40,37,29,0.07)] sm:p-6">
      <div className="absolute -right-8 -top-8 h-28 w-28 rounded-full bg-[#F8F5EF] transition-transform duration-500 group-hover:scale-150" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#918A7E]">
            {title}
          </p>
          <p className="mt-4 font-serif text-4xl font-semibold tracking-tight text-[#292820]">
            {value.toLocaleString()}
          </p>
          <p className="mt-2 text-xs text-[#969084]">{description}</p>
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${accent}`}>
          <Icon size={21} strokeWidth={1.7} className={iconColor} />
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: SupportStatus }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold ${statusStyles[status]}`}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statusLabels[status]}
    </span>
  );
}

export default function AdminDashboardPage() {
  const router = useRouter();

  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [stats, setStats] = useState(emptyStats);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [selectedMessage, setSelectedMessage] =
    useState<SupportMessage | null>(null);

  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getHeaders = useCallback(async () => {
    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Authentication token not found. Please sign in again.");
    }

    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  }, []);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const headers = await getHeaders();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        search,
        ...(statusFilter !== "all" ? { status: statusFilter } : {}),
      });

      const response = await fetch(
        `${API_URL}/api/admin/support?${params.toString()}`,
        {
          headers,
          cache: "no-store",
        }
      );

      const result: SupportResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load support messages.");
      }

      setMessages(result.data || []);
      setStats(result.stats || emptyStats);
      setTotalPages(Math.max(1, result.pagination?.totalPages || 1));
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

  const timer = window.setTimeout(() => {
    if (!cancelled) {
      void loadMessages();
    }
  }, 0);

  return () => {
    cancelled = true;
    window.clearTimeout(timer);
  };
}, [loadMessages]);

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
      setLoggingOut(false);
    }
  };

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleOpenMessage = async (id: string) => {
    setSelectedMessage(null);
    setDetailLoading(true);
    setError("");

    try {
      const headers = await getHeaders();
      const response = await fetch(`${API_URL}/api/admin/support/${id}`, {
        headers,
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load message details.");
      }

      setSelectedMessage(result.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to load message details."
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
        throw new Error(result.message || "Unable to update message status.");
      }

      setSelectedMessage((current) =>
        current?._id === id
          ? result.data || { ...current, status }
          : current
      );

      await loadMessages();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update message status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const closeModal = () => {
    setSelectedMessage(null);
    setDetailLoading(false);
  };

  const statCards = [
    {
      title: "Total messages",
      value: stats.total,
      description: "All customer enquiries",
      icon: MessageSquare,
      accent: "bg-[#F4EFE6]",
      iconColor: "text-[#927B58]",
    },
    {
      title: "New messages",
      value: stats.new,
      description: "Waiting for attention",
      icon: Bell,
      accent: "bg-[#FBF0E7]",
      iconColor: "text-[#B87949]",
    },
    {
      title: "In progress",
      value: stats.inProgress,
      description: "Currently being handled",
      icon: Clock3,
      accent: "bg-[#F5F0E4]",
      iconColor: "text-[#9A7C43]",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      description: "Successfully completed",
      icon: CheckCircle2,
      accent: "bg-[#EAF2EB]",
      iconColor: "text-[#5D8062]",
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#292820]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-[270px] shrink-0 flex-col border-r border-[#E9E3D9] bg-[#FCFBF8] lg:flex">
          <div className="border-b border-[#EAE4D9] px-7 py-7">
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#292820] text-[#E5D3B0] shadow-lg shadow-black/10">
                <Package size={21} />
              </div>
              <div>
                <p className="font-serif text-[23px] font-semibold tracking-tight text-[#292820]">
                  PixelMart
                </p>
                <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.23em] text-[#A58B65]">
                  Admin workspace
                </p>
              </div>
            </Link>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-7">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AAA294]">
              Main menu
            </p>

            <Link
              href="/dashboard/admin"
              className="flex items-center gap-3 rounded-xl bg-[#292820] px-4 py-3.5 text-[13px] font-semibold text-white shadow-lg shadow-[#292820]/10"
            >
              <LayoutDashboard size={17} />
              Dashboard
              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#D8BD91]" />
            </Link>

            <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AAA294]">
              Marketplace
            </p>

            <nav className="space-y-1">
              {managementLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-[#777166] transition-all duration-200 hover:bg-[#F1EDE5] hover:text-[#292820]"
                  >
                    <Icon size={17} className="text-[#A39A8C] transition-colors group-hover:text-[#A58B65]" />
                    {item.label}
                    <ArrowUpRight size={13} className="ml-auto opacity-0 transition-opacity group-hover:opacity-60" />
                  </Link>
                );
              })}
            </nav>

            <p className="mb-3 mt-9 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#AAA294]">
              Account
            </p>

            <Link
              href="/dashboard/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-medium text-[#777166] transition hover:bg-[#F1EDE5] hover:text-[#292820]"
            >
              <Settings size={17} className="text-[#A39A8C]" />
              Settings
            </Link>
          </div>

          <div className="border-t border-[#EAE4D9] p-5">
            <div className="rounded-2xl border border-[#E8E0D3] bg-[#F5F1E9] p-4">
              <div className="flex items-center gap-2">
                <ShieldCheck size={16} className="text-[#A58B65]" />
                <span className="text-xs font-bold text-[#66583F]">
                  Secure admin access
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-5 text-[#898173]">
                Your central workspace for managing the PixelMart marketplace.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="mt-4 flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold text-[#8B6256] transition hover:bg-[#F8EDE9] disabled:opacity-50"
            >
              {loggingOut ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
              {loggingOut ? "Signing out..." : "Sign out"}
            </button>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">

          {/* Topbar */}
          <header className="sticky top-0 z-30 border-b border-[#E9E3D9] bg-[#F7F5F0]/90 backdrop-blur-xl">
            <div className="flex h-[76px] items-center justify-between px-4 sm:px-7 lg:px-10">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((value) => !value)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E1D6] bg-white text-[#5F594F] lg:hidden"
                  aria-label="Toggle navigation"
                >
                  {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
                </button>

                <div>
                  <p className="text-[11px] text-[#9A9387]">
                    Workspace / Admin
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-[#302E28]">
                    Dashboard overview
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-[13px] font-bold text-[#302E28]">
                    Administrator
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#989184]">
                    Marketplace control
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCCEB8] bg-[#EDE4D5] text-xs font-bold text-[#725D3E]">
                  AD
                </div>
              </div>
            </div>

            {/* Mobile navigation */}
            {mobileMenuOpen && (
              <div className="border-t border-[#E9E3D9] bg-[#FCFBF8] px-4 py-4 lg:hidden">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Link
                    href="/dashboard/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-[#292820] px-3 py-3 text-xs font-semibold text-white"
                  >
                    <LayoutDashboard size={15} />
                    Dashboard
                  </Link>

                  {managementLinks.map((item) => {
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2 rounded-xl border border-[#E9E3D9] bg-white px-3 py-3 text-xs font-medium text-[#625D53]"
                      >
                        <Icon size={15} />
                        {item.label}
                      </Link>
                    );
                  })}

                  <Link
                    href="/dashboard/profile"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-2 rounded-xl border border-[#E9E3D9] bg-white px-3 py-3 text-xs font-medium text-[#625D53]"
                  >
                    <Settings size={15} />
                    Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex items-center gap-2 rounded-xl border border-[#F0DCD5] bg-[#FCF3EF] px-3 py-3 text-left text-xs font-semibold text-[#A45D49] disabled:opacity-50"
                  >
                    <LogOut size={15} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </header>

          <div className="mx-auto max-w-[1500px] px-4 py-7 sm:px-7 sm:py-9 lg:px-10">

            {/* Welcome banner */}
            <section className="relative overflow-hidden rounded-[28px] bg-[#292820] px-6 py-8 text-white shadow-[0_18px_50px_rgba(41,40,32,0.13)] sm:px-9 sm:py-10 lg:px-11">
              <div className="pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full border border-[#D6BD94]/15" />
              <div className="pointer-events-none absolute -right-4 -top-20 h-60 w-60 rounded-full border border-[#D6BD94]/15" />
              <div className="pointer-events-none absolute -bottom-28 right-[24%] h-64 w-64 rounded-full bg-[#A58B65]/15 blur-3xl" />
              <div className="pointer-events-none absolute bottom-0 left-1/2 h-px w-2/3 bg-gradient-to-r from-transparent via-[#D6BD94]/30 to-transparent" />

              <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-end">
                <div className="max-w-2xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#C5AA7D]/30 bg-[#C5AA7D]/10 px-3.5 py-2 text-[9px] font-bold uppercase tracking-[0.2em] text-[#D8C29D]">
                    <Sparkles size={12} />
                    PixelMart administration
                  </div>

                  <h1 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl lg:text-[46px]">
                    Welcome back,
                    <span className="block mt-1 text-[#D5BD94]">
                      Administrator.
                    </span>
                  </h1>

                  <p className="mt-4 max-w-lg text-[13px] leading-7 text-[#C4BFB3] sm:text-sm">
                    Your marketplace at a glance. Monitor activity, manage
                    operations, and keep PixelMart running smoothly.
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <div className="min-w-[125px] rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 backdrop-blur-sm">
                    <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-[#BEB7A8]">
                      New enquiries
                    </p>
                    <p className="mt-2 font-serif text-3xl font-semibold text-[#F5EAD7]">
                      {stats.new.toLocaleString()}
                    </p>
                    <p className="mt-1 text-[10px] text-[#C4BFB3]">
                      Awaiting attention
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={loadMessages}
                    disabled={loading}
                    className="flex h-[54px] w-[54px] items-center justify-center rounded-2xl border border-white/15 bg-white/[0.07] text-[#E7D9C1] transition hover:bg-white/[0.15] disabled:opacity-50"
                    title="Refresh dashboard"
                  >
                    <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
                  </button>
                </div>
              </div>
            </section>

            {/* Statistics */}
            <section className="mt-10">
              <div className="mb-5 flex items-end justify-between gap-4">
                <SectionHeading
                  eyebrow="Overview"
                  title="Support activity"
                  description="A quick look at customer enquiries and their progress."
                />

                <span className="hidden items-center gap-2 rounded-full border border-[#E6DFD3] bg-white px-3 py-2 text-[10px] font-semibold text-[#777166] sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Live data
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4">
                {statCards.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </div>
            </section>

            {/* Management center */}
            <section className="mt-11">
              <SectionHeading
                eyebrow="Marketplace operations"
                title="Management center"
                description="Everything you need to operate your digital marketplace."
              />

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {managementLinks.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className="group relative overflow-hidden rounded-[20px] border border-[#EAE4D9] bg-white p-5 shadow-[0_4px_20px_rgba(37,36,31,0.02)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D5C4A6] hover:shadow-[0_15px_35px_rgba(37,36,31,0.065)] sm:p-6"
                    >
                      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#F8F5EF] transition-transform duration-500 group-hover:scale-[1.8]" />

                      <div className="relative flex items-center gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#F4EFE6] text-[#927B58] transition-all duration-300 group-hover:bg-[#292820] group-hover:text-[#E8D7B8]">
                          <Icon size={21} strokeWidth={1.7} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-[13px] font-bold text-[#302E28]">
                            {item.label}
                          </p>
                          <p className="mt-1.5 text-[11px] leading-5 text-[#928B7F]">
                            {item.description}
                          </p>
                        </div>

                        <ArrowUpRight
                          size={17}
                          className="relative shrink-0 text-[#B0A797] transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#927B58]"
                        />
                      </div>

                      <div className="relative mt-5 flex items-center justify-between border-t border-[#F0EBE3] pt-4">
                        <span className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#A59D90]">
                          Management module
                        </span>
                        <span className="text-[10px] font-semibold text-[#A58B65]">
                          Open workspace
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Support inbox */}
            <section className="mt-12">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <SectionHeading
                  eyebrow="Customer care"
                  title="Support inbox"
                  description="Review customer enquiries and keep track of every conversation."
                />

                <button
                  type="button"
                  onClick={loadMessages}
                  disabled={loading}
                  className="inline-flex h-10 items-center justify-center gap-2 self-start rounded-xl border border-[#E4DCCE] bg-white px-4 text-[11px] font-bold text-[#625D53] shadow-sm transition hover:border-[#CDBB9D] hover:bg-[#FCFBF8] disabled:opacity-50 sm:self-auto"
                >
                  <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                  Refresh inbox
                </button>
              </div>

              <div className="mt-5 overflow-hidden rounded-[22px] border border-[#EAE4D9] bg-white shadow-[0_8px_30px_rgba(37,36,31,0.035)]">

                {/* Inbox header */}
                <div className="flex flex-col gap-4 border-b border-[#EEE8DE] bg-[#FEFDFB] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3EEE5] text-[#927B58]">
                      <Inbox size={18} />
                    </div>
                    <div>
                      <p className="text-[13px] font-bold text-[#302E28]">
                        Customer messages
                      </p>
                      <p className="mt-1 text-[10px] text-[#9A9387]">
                        Manage incoming support requests
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full border border-[#EAE4D9] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#777166]">
                      {stats.total.toLocaleString()} total
                    </span>
                    <span className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-[10px] font-semibold text-orange-700">
                      {stats.new.toLocaleString()} new
                    </span>
                  </div>
                </div>

                {/* Search and filters */}
                <div className="flex flex-col gap-3 border-b border-[#EEE8DE] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                  <form onSubmit={handleSearch} className="flex min-w-0 flex-1 gap-2">
                    <div className="relative min-w-0 flex-1 sm:max-w-md">
                      <Search
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#A49B8D]"
                      />
                      <input
                        type="search"
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Search name, email or subject..."
                        className="h-11 w-full rounded-xl border border-[#E9E2D7] bg-[#FCFBF8] pl-10 pr-3 text-xs text-[#302E28] outline-none transition placeholder:text-[#AAA396] focus:border-[#B9A17A] focus:ring-4 focus:ring-[#B9A17A]/10"
                      />
                    </div>

                    <button
                      type="submit"
                      className="h-11 shrink-0 rounded-xl bg-[#292820] px-5 text-[11px] font-bold text-white transition hover:bg-[#454236]"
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
                    className="h-11 rounded-xl border border-[#E9E2D7] bg-[#FCFBF8] px-3 text-xs text-[#625D53] outline-none transition focus:border-[#B9A17A] sm:min-w-[160px]"
                  >
                    <option value="all">All statuses</option>
                    <option value="new">New</option>
                    <option value="in_progress">In progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>

                {/* Error */}
                {error && (
                  <div className="m-4 flex items-start gap-3 rounded-xl border border-[#EBD7CF] bg-[#FCF3EF] p-4 text-sm text-[#A45D49]">
                    <AlertCircle size={17} className="mt-0.5 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold">Something needs attention</p>
                      <p className="mt-1 text-[11px] leading-5">{error}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setError("")}
                      className="shrink-0"
                      aria-label="Dismiss error"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}

                {/* Table */}
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#EEE8DE] bg-[#FCFBF8]">
                        {["Customer", "Subject", "Received", "Status", "Action"].map((heading) => (
                          <th
                            key={heading}
                            className={`px-5 py-4 text-[9px] font-bold uppercase tracking-[0.16em] text-[#999183] ${heading === "Action" ? "text-right" : ""}`}
                          >
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-[#F0EBE3]">
                      {loading ? (
                        Array.from({ length: 5 }).map((_, index) => (
                          <tr key={index}>
                            <td colSpan={5} className="px-5 py-5">
                              <div className="h-11 animate-pulse rounded-xl bg-[#F5F1E9]" />
                            </td>
                          </tr>
                        ))
                      ) : messages.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="px-5 py-16 text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F4EFE6] text-[#A58B65]">
                              <Mail size={22} />
                            </div>
                            <p className="mt-4 text-[13px] font-bold text-[#403D35]">
                              No support messages found
                            </p>
                            <p className="mt-1 text-[11px] text-[#948D81]">
                              Try changing your search or status filter.
                            </p>
                          </td>
                        </tr>
                      ) : (
                        messages.map((message) => (
                          <tr
                            key={message._id}
                            className="group transition-colors hover:bg-[#FCFBF8]"
                          >
                            <td className="px-5 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E8DDCB] bg-[#F0E9DC] text-[11px] font-bold text-[#806B4B]">
                                  {getInitials(message.name || "Customer")}
                                </div>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-[#37352E]">
                                    {message.name}
                                  </p>
                                  <p className="mt-1 truncate text-[10px] text-[#999183]">
                                    {message.email}
                                  </p>
                                </div>
                              </div>
                            </td>

                            <td className="max-w-[230px] px-5 py-4">
                              <p className="truncate text-xs font-semibold text-[#514D44]">
                                {message.subject}
                              </p>
                              <p className="mt-1 truncate text-[10px] text-[#A19A8E]">
                                {message.message}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4 text-[11px] text-[#817A6F]">
                              {formatDate(message.createdAt)}
                            </td>

                            <td className="px-5 py-4">
                              <StatusBadge status={message.status} />
                            </td>

                            <td className="px-5 py-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleOpenMessage(message._id)}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E8E0D4] bg-white px-3.5 py-2 text-[10px] font-bold text-[#6E6659] transition hover:border-[#BCA782] hover:bg-[#F7F3EA] hover:text-[#3C382F]"
                              >
                                View details
                                <ArrowUpRight size={13} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col gap-3 border-t border-[#EEE8DE] bg-[#FEFDFB] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] text-[#928B7F]">
                    Page{" "}
                    <span className="font-bold text-[#49453D]">{page}</span>
                    {" "}of{" "}
                    <span className="font-bold text-[#49453D]">{totalPages}</span>
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={page <= 1 || loading}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E0D4] bg-white px-3 text-[10px] font-semibold text-[#716A5F] transition hover:bg-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={14} />
                      Previous
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setPage((current) => Math.min(totalPages, current + 1))
                      }
                      disabled={page >= totalPages || loading}
                      className="flex h-9 items-center gap-1.5 rounded-lg border border-[#E8E0D4] bg-white px-3 text-[10px] font-semibold text-[#716A5F] transition hover:bg-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Footer */}
            <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-[#E7DFD3] pt-6 pb-4 text-[10px] text-[#9A9285] sm:flex-row sm:items-center">
              <p>© 2026 PixelMart. All rights reserved.</p>
              <p className="flex items-center gap-2">
                <ShieldCheck size={13} className="text-[#A58B65]" />
                Secure admin workspace
              </p>
            </footer>
          </div>
        </main>
      </div>

      {/* Support message modal */}
      {(selectedMessage || detailLoading) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#211F1A]/60 p-3 backdrop-blur-md sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-[26px] border border-[#E9E2D7] bg-[#FBF9F4] shadow-[0_30px_100px_rgba(0,0,0,0.28)]">

            {/* Modal header */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E8E0D4] bg-[#FBF9F4]/95 px-5 py-5 backdrop-blur sm:px-7">
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#A58B65]">
                  Customer care
                </p>
                <h3 className="mt-1.5 font-serif text-xl font-semibold text-[#302E28]">
                  Message details
                </h3>
              </div>

              <button
                type="button"
                onClick={closeModal}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7DFD3] bg-white text-[#777167] transition hover:bg-[#F0EBE1]"
                aria-label="Close message details"
              >
                <X size={17} />
              </button>
            </div>

            {detailLoading || !selectedMessage ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 text-[#928B7F]">
                <Loader2 size={27} className="animate-spin text-[#A58B65]" />
                <p className="text-xs">Loading message details...</p>
              </div>
            ) : (
              <div className="space-y-6 p-5 sm:p-7">

                {/* Customer information */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[#E5D8C4] bg-[#EDE4D5] text-sm font-bold text-[#806B4B]">
                      {getInitials(selectedMessage.name || "Customer")}
                    </div>
                    <div>
                      <p className="text-sm font-bold text-[#302E28]">
                        {selectedMessage.name}
                      </p>
                      <a
                        href={`mailto:${selectedMessage.email}`}
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#9A815C] hover:underline"
                      >
                        {selectedMessage.email}
                        <ExternalLink size={11} />
                      </a>
                    </div>
                  </div>

                  <StatusBadge status={selectedMessage.status} />
                </div>

                {/* Message content */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-white p-5 sm:p-6">
                  <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#A58B65]">
                    Subject
                  </p>
                  <h4 className="mt-2 text-[15px] font-bold text-[#302E28]">
                    {selectedMessage.subject}
                  </h4>

                  <div className="mt-5 border-t border-[#F0EBE3] pt-5">
                    <p className="mb-3 text-[9px] font-bold uppercase tracking-[0.18em] text-[#A58B65]">
                      Message
                    </p>
                    <p className="whitespace-pre-wrap text-[13px] leading-7 text-[#6F695E]">
                      {selectedMessage.message}
                    </p>
                  </div>
                </div>

                {/* Dates */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#EAE3D8] bg-white p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A29A8D]">
                      Received
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#514D44]">
                      {formatDateTime(selectedMessage.createdAt)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EAE3D8] bg-white p-4">
                    <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-[#A29A8D]">
                      Last updated
                    </p>
                    <p className="mt-2 text-xs font-semibold text-[#514D44]">
                      {selectedMessage.updatedAt
                        ? formatDateTime(selectedMessage.updatedAt)
                        : "Not updated yet"}
                    </p>
                  </div>
                </div>

                {/* Status update */}
                <div className="rounded-2xl border border-[#EAE3D8] bg-white p-5">
                  <label
                    htmlFor="support-status"
                    className="mb-3 block text-xs font-bold text-[#514D44]"
                  >
                    Update message status
                  </label>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <select
                      id="support-status"
                      value={selectedMessage.status}
                      disabled={updatingId === selectedMessage._id}
                      onChange={(event) =>
                        handleStatusUpdate(
                          selectedMessage._id,
                          event.target.value as SupportStatus
                        )
                      }
                      className="h-11 flex-1 rounded-xl border border-[#E4DCCE] bg-[#FCFBF8] px-3 text-xs text-[#514D44] outline-none transition focus:border-[#B9A17A] disabled:opacity-50"
                    >
                      <option value="new">New</option>
                      <option value="in_progress">In progress</option>
                      <option value="resolved">Resolved</option>
                    </select>

                    <a
                      href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(
                        `Re: ${selectedMessage.subject}`
                      )}`}
                      className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#292820] px-5 text-xs font-bold text-white transition hover:bg-[#454236]"
                    >
                      <Mail size={15} />
                      Reply by email
                    </a>
                  </div>

                  {updatingId === selectedMessage._id && (
                    <p className="mt-3 flex items-center gap-2 text-[10px] font-medium text-[#8D7756]">
                      <Loader2 size={13} className="animate-spin" />
                      Updating status...
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
