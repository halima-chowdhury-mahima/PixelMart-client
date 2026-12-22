
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import {
  Search,
  RefreshCw,
  Eye,
  X,
  CreditCard,
  CheckCircle,
  Clock,
  XCircle,
  Ban,
  ChevronLeft,
  ChevronRight,
  Copy,
  DollarSign,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

type Payment = {
  _id: string;
  orderId: string;
  buyerId: string;
  buyer?: {
    name: string;
    email: string;
  };
  amount: number;
  currency: string;
  status: PaymentStatus;
  stripeSessionId: string;
  stripePaymentIntentId?: string;
  createdAt: string;
  updatedAt: string;
};

type PaymentStats = {
  total: number;
  pending: number;
  paid: number;
  failed: number;
  cancelled: number;
  totalPaidAmount: number;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

// StatCard component is declared outside AdminPaymentsPage
function StatCard({
  title,
  value,
  icon,
  description,
}: {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>
        {icon}
      </div>

      <p className="mt-3 text-2xl font-bold text-slate-900">
        {value}
      </p>

      {description && (
        <p className="mt-1 text-xs text-slate-500">
          {description}
        </p>
      )}
    </div>
  );
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const statusStyles: Record<PaymentStatus, string> = {
  pending: "bg-amber-100 text-amber-700",
  paid: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  cancelled: "bg-slate-100 text-slate-600",
};

const initialStats: PaymentStats = {
  total: 0,
  pending: 0,
  paid: 0,
  failed: 0,
  cancelled: 0,
  totalPaidAmount: 0,
};

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<PaymentStats>(initialStats);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [selectedPayment, setSelectedPayment] =
    useState<Payment | null>(null);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [copiedField, setCopiedField] = useState("");

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const session = await authClient.getSession();
      const token = session.data?.session?.token;

      if (!token) {
        throw new Error(
          "Authentication token পাওয়া যায়নি। আবার login করো.",
        );
      }

      if (!API_URL) {
        throw new Error("API URL configuration পাওয়া যায়নি.");
      }

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        search,
        status,
      });

      const response = await fetch(
        `${API_URL}/api/admin/payments?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Payments load করা যায়নি.",
        );
      }

      setPayments(result.data || []);
      setStats(result.stats || initialStats);

      setPagination(
        result.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 1,
        },
      );
    } catch (err) {
      setPayments([]);
      setStats(initialStats);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchPayments();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchPayments]);

  const formatMoney = (
    amount: number,
    currency: string,
  ) => {
    try {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.toUpperCase(),
      }).format(amount);
    } catch {
      return `${amount} ${currency.toUpperCase()}`;
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const copyValue = async (
    value: string,
    field: string,
  ) => {
    try {
      await navigator.clipboard.writeText(value);

      setCopiedField(field);
      setMessage(`${field} copied successfully.`);
      setError("");

      setTimeout(() => {
        setCopiedField("");
        setMessage("");
      }, 2000);
    } catch {
      setError("Unable to copy this value.");
    }
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            ADMIN PANEL
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Payment Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor Stripe transactions and payment records.
          </p>
        </div>

        <button
          onClick={() => void fetchPayments()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Payments"
          value={stats.total}
          icon={
            <CreditCard
              size={20}
              className="text-blue-600"
            />
          }
          description="All payment records"
        />

        <StatCard
          title="Successful Payments"
          value={stats.paid}
          icon={
            <CheckCircle
              size={20}
              className="text-emerald-600"
            />
          }
          description="Confirmed by Stripe webhook"
        />

        <StatCard
          title="Total Paid Amount"
          value={formatMoney(stats.totalPaidAmount, "USD")}
          icon={
            <DollarSign
              size={20}
              className="text-emerald-600"
            />
          }
          description="Paid transactions, stored in USD"
        />

        <StatCard
          title="Pending Payments"
          value={stats.pending}
          icon={
            <Clock
              size={20}
              className="text-amber-600"
            />
          }
        />

        <StatCard
          title="Failed Payments"
          value={stats.failed}
          icon={
            <XCircle
              size={20}
              className="text-red-600"
            />
          }
        />

        <StatCard
          title="Cancelled Payments"
          value={stats.cancelled}
          icon={
            <Ban
              size={20}
              className="text-slate-500"
            />
          }
        />
      </div>

      {/* Alerts */}
      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Search and Filter */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search order ID, buyer ID, Stripe ID..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Payments Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw
              className="animate-spin text-blue-600"
              size={28}
            />
          </div>
        ) : payments.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <CreditCard
              size={40}
              className="text-slate-300"
            />

            <h3 className="mt-3 font-semibold text-slate-800">
              No payments found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[950px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Transaction</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Amount</th>
                    <th className="px-5 py-4">Gateway</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {payments.map((payment) => (
                    <tr
                      key={payment._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-800">
                          {payment.stripePaymentIntentId ||
                            payment.stripeSessionId.slice(-12)}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Order: {payment.orderId.slice(-10)}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {payment.buyer?.name || "Unknown Buyer"}
                        </p>

                        <p className="text-xs text-slate-500">
                          {payment.buyer?.email || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatMoney(
                          payment.amount,
                          payment.currency,
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          Stripe
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[payment.status]}`}
                        >
                          {payment.status}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(payment.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() =>
                            setSelectedPayment(payment)
                          }
                          title="View payment details"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Showing {payments.length} of {pagination.total} payments
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() =>
                    setPage((current) => current - 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="text-sm text-slate-600">
                  Page {pagination.page} of{" "}
                  {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() =>
                    setPage((current) => current + 1)
                  }
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Payment Details Modal */}
      {selectedPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Payment Details
                </h2>

                <p className="text-xs text-slate-500">
                  Transaction information
                </p>
              </div>

              <button
                onClick={() => setSelectedPayment(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              {/* Amount */}
              <div className="rounded-2xl bg-slate-50 p-5 text-center">
                <p className="text-sm text-slate-500">
                  Payment Amount
                </p>

                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {formatMoney(
                    selectedPayment.amount,
                    selectedPayment.currency,
                  )}
                </p>

                <span
                  className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[selectedPayment.status]}`}
                >
                  {selectedPayment.status}
                </span>
              </div>

              {/* Buyer */}
              <div className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-3 font-semibold text-slate-800">
                  Buyer Information
                </h3>

                <p className="text-sm font-medium text-slate-800">
                  {selectedPayment.buyer?.name || "Unknown Buyer"}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedPayment.buyer?.email || "N/A"}
                </p>

                <p className="mt-2 break-all text-xs text-slate-500">
                  Buyer ID: {selectedPayment.buyerId}
                </p>
              </div>

              {/* Transaction IDs */}
              <div className="space-y-3">
                <h3 className="font-semibold text-slate-800">
                  Transaction Information
                </h3>

                {[
                  {
                    label: "Payment Record ID",
                    value: selectedPayment._id,
                  },
                  {
                    label: "Order ID",
                    value: selectedPayment.orderId,
                  },
                  {
                    label: "Stripe Session ID",
                    value: selectedPayment.stripeSessionId,
                  },
                  {
                    label: "Stripe Payment Intent ID",
                    value:
                      selectedPayment.stripePaymentIntentId ||
                      "Not available",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-slate-200 p-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold text-slate-500">
                        {item.label}
                      </p>

                      {item.value !== "Not available" && (
                        <button
                          onClick={() =>
                            void copyValue(
                              item.value,
                              item.label,
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-800"
                        >
                          <Copy size={13} />

                          {copiedField === item.label
                            ? "Copied"
                            : "Copy"}
                        </button>
                      )}
                    </div>

                    <p className="mt-2 break-all text-sm text-slate-800">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Dates */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">
                    Created At
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(selectedPayment.createdAt)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">
                    Last Updated
                  </p>

                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(selectedPayment.updatedAt)}
                  </p>
                </div>
              </div>

              <p className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-700">
                Payment status is synchronized through Stripe
                webhooks. This admin panel is read-only to protect
                transaction integrity.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
