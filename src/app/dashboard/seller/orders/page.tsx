
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Clock3,
  CreditCard,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const SELLER_SHARE = 0.9;
const PAGE_LIMIT = 10;

type OrderItem = {
  productId: string;
  title: string;
  sellerId: string;
  price: number;
  quantity: number;
};

type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
type OrderStatus = "pending" | "completed" | "cancelled";

type SellerOrder = {
  _id: string;
  items: OrderItem[];
  subtotal: number;
  platformFee: number;
  sellerEarnings: number;
  total: number;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  paymentMethod?: string;
  createdAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount || 0);

const formatDate = (date: string) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const paymentStyles: Record<PaymentStatus, string> = {
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  failed: "border-red-200 bg-red-50 text-red-700",
  refunded: "border-slate-200 bg-slate-100 text-slate-600",
};

const orderStyles: Record<OrderStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  completed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

function getSellerItems(order: SellerOrder, sellerId: string) {
  return (order.items || []).filter(
    (item) => item.sellerId === sellerId
  );
}

function getSellerSubtotal(items: OrderItem[]) {
  return items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function getSellerEarnings(items: OrderItem[]) {
  return Number((getSellerSubtotal(items) * SELLER_SHARE).toFixed(2));
}

function getSellerPlatformFee(items: OrderItem[]) {
  return Number((getSellerSubtotal(items) * 0.1).toFixed(2));
}

export default function SellerOrdersPage() {
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [orderFilter, setOrderFilter] = useState("all");
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const [sellerId, setSellerId] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    const token = result.data?.token;

    if (!token) {
      window.location.href = "/login";
      throw new Error("Authentication required.");
    }

    return token;
  }, []);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getToken();

      // Decode the JWT subject to identify the current seller.
      const tokenResult = await authClient.token();
      const jwt = tokenResult.data?.token;

      if (!jwt) {
        window.location.href = "/login";
        return;
      }

      const payloadPart = jwt.split(".")[1];

      if (!payloadPart) {
        throw new Error("Invalid authentication token.");
      }

      const normalizedPayload = payloadPart
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const decodedPayload = JSON.parse(
        window.atob(normalizedPayload)
      ) as {
        sub?: string;
        id?: string;
      };

      const currentSellerId = decodedPayload.sub || decodedPayload.id;

      if (!currentSellerId) {
        throw new Error("Could not identify the current seller.");
      }

      setSellerId(currentSellerId);

      const response = await fetch(
        `${API_URL}/api/orders/seller/mine?page=${currentPage}&limit=${PAGE_LIMIT}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result =
        (await response.json()) as ApiResponse<SellerOrder[]>;

      if (response.status === 401) {
        window.location.href = "/login";
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to load orders.");
      }

      setOrders(Array.isArray(result.data) ? result.data : []);
      setTotalOrders(result.pagination?.total || 0);
      setTotalPages(Math.max(1, result.pagination?.totalPages || 1));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, currentPage]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadOrders();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadOrders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const sellerItems = getSellerItems(order, sellerId);

      const matchesSearch =
        order._id.toLowerCase().includes(search.toLowerCase()) ||
        sellerItems.some((item) =>
          item.title.toLowerCase().includes(search.toLowerCase())
        );

      const matchesPayment =
        paymentFilter === "all" ||
        order.paymentStatus === paymentFilter;

      const matchesOrder =
        orderFilter === "all" || order.status === orderFilter;

      return (
        sellerItems.length > 0 &&
        matchesSearch &&
        matchesPayment &&
        matchesOrder
      );
    });
  }, [orders, sellerId, search, paymentFilter, orderFilter]);

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid"
  );

  const pendingPayments = orders.filter(
    (order) => order.paymentStatus === "pending"
  );

  const totalSellerSales = paidOrders.reduce((total, order) => {
    const items = getSellerItems(order, sellerId);
    return total + getSellerSubtotal(items);
  }, 0);

  const totalSellerEarnings = paidOrders.reduce((total, order) => {
    const items = getSellerItems(order, sellerId);
    return total + getSellerEarnings(items);
  }, 0);

  const totalItemsSold = paidOrders.reduce((total, order) => {
    const items = getSellerItems(order, sellerId);

    return (
      total +
      items.reduce((quantity, item) => quantity + item.quantity, 0)
    );
  }, 0);

  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || loading) return;

    setCurrentPage(page);
    setExpandedOrder(null);
  };

  return (
    <main className="min-h-screen bg-[#fffaf0] text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/dashboard/seller"
              className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-[#a87919]"
            >
              <ArrowLeft size={16} />
              Back to Seller Dashboard
            </Link>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              Customer Orders
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Track purchases of your products and monitor your earnings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadOrders()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#eadcb9] bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-[#fff5d5] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Orders
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={19} />
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Total Orders
              </span>
              <ShoppingBag size={21} className="text-[#b68b30]" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {totalOrders}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Orders containing your products
            </p>
          </div>

          <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Gross Sales
              </span>
              <CreditCard size={21} className="text-blue-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(totalSellerSales)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              From paid orders on this page
            </p>
          </div>

          <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Your Earnings
              </span>
              <Wallet size={21} className="text-emerald-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {formatCurrency(totalSellerEarnings)}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              After 10% platform fee
            </p>
          </div>

          <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-medium text-slate-500">
                Items Sold
              </span>
              <Package size={21} className="text-purple-600" />
            </div>
            <p className="text-3xl font-bold text-slate-900">
              {totalItemsSold}
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Quantity in paid orders on this page
            </p>
          </div>
        </section>

        <section className="mb-8 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5">
            <div className="rounded-xl bg-white p-3 text-emerald-600">
              <CheckCircle2 size={23} />
            </div>
            <div>
              <p className="text-sm font-medium text-emerald-800">
                Paid Orders
              </p>
              <p className="text-2xl font-bold text-emerald-900">
                {paidOrders.length}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-amber-100 bg-amber-50 p-5">
            <div className="rounded-xl bg-white p-3 text-amber-600">
              <Clock3 size={23} />
            </div>
            <div>
              <p className="text-sm font-medium text-amber-800">
                Pending Payments
              </p>
              <p className="text-2xl font-bold text-amber-900">
                {pendingPayments.length}
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#eee2c6] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6">
            <h2 className="text-lg font-bold text-slate-900">
              Order History
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Review your customer purchases and order details.
            </p>
          </div>

          <div className="mb-6 grid gap-3 md:grid-cols-[1fr_180px_180px]">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search order ID or product..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#c49b3c]"
              />
            </div>

            <select
              value={paymentFilter}
              onChange={(event) => setPaymentFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
            >
              <option value="all">All Payments</option>
              <option value="paid">Paid</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>

            <select
              value={orderFilter}
              onChange={(event) => setOrderFilter(event.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
            >
              <option value="all">All Order Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2
                className="animate-spin text-[#c49b3c]"
                size={32}
              />
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-2xl bg-[#fff5d5] p-5 text-[#a77d25]">
                <ShoppingBag size={30} />
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                No orders found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {orders.length === 0
                  ? "You don't have any customer orders yet. Orders will appear here when customers purchase your approved products."
                  : "No orders match your search or selected filters."}
              </p>

              <Link
                href="/dashboard/seller/products"
                className="mt-5 rounded-xl bg-[#c49b3c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a77d25]"
              >
                Manage Products
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredOrders.map((order) => {
                const sellerItems = getSellerItems(order, sellerId);
                const sellerSubtotal = getSellerSubtotal(sellerItems);
                const sellerEarnings = getSellerEarnings(sellerItems);
                const sellerPlatformFee =
                  getSellerPlatformFee(sellerItems);

                const isExpanded = expandedOrder === order._id;

                return (
                  <article
                    key={order._id}
                    className="overflow-hidden rounded-2xl border border-slate-200 transition hover:border-[#e5d2a6]"
                  >
                    <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex flex-wrap items-center gap-4">
                        <div className="rounded-xl bg-[#fff5d5] p-3 text-[#a77d25]">
                          <Package size={22} />
                        </div>

                        <div>
                          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                            Order ID
                          </p>
                          <p className="mt-1 text-sm font-bold text-slate-800">
                            #{order._id.slice(-10).toUpperCase()}
                          </p>
                          <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                            <CalendarDays size={13} />
                            {formatDate(order.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${paymentStyles[order.paymentStatus]}`}
                        >
                          Payment: {order.paymentStatus}
                        </span>

                        <span
                          className={`rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${orderStyles[order.status]}`}
                        >
                          Order: {order.status}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-5 lg:justify-end">
                        <div>
                          <p className="text-xs text-slate-400">
                            Your earnings
                          </p>
                          <p className="mt-1 text-lg font-bold text-emerald-700">
                            {formatCurrency(
                              order.paymentStatus === "paid"
                                ? sellerEarnings
                                : 0
                            )}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setExpandedOrder(isExpanded ? null : order._id)
                          }
                          className="inline-flex items-center gap-2 rounded-xl border border-[#eadcb9] px-4 py-2.5 text-sm font-semibold text-[#a77d25] transition hover:bg-[#fff5d5]"
                        >
                          {isExpanded ? "Hide Details" : "View Details"}
                          <ArrowRight
                            size={15}
                            className={
                              isExpanded ? "rotate-90 transition" : ""
                            }
                          />
                        </button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="border-t border-slate-100 bg-[#fffdf8] p-5">
                        <div className="mb-5">
                          <h3 className="mb-3 text-sm font-bold text-slate-800">
                            Your Products in This Order
                          </h3>

                          <div className="overflow-x-auto">
                            <table className="w-full min-w-[480px] text-left">
                              <thead>
                                <tr className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-400">
                                  <th className="py-3 pr-4">Product</th>
                                  <th className="px-4 py-3">Price</th>
                                  <th className="px-4 py-3">Quantity</th>
                                  <th className="py-3 pl-4 text-right">
                                    Subtotal
                                  </th>
                                </tr>
                              </thead>

                              <tbody>
                                {sellerItems.map((item, index) => (
                                  <tr
                                    key={`${item.productId}-${index}`}
                                    className="border-b border-slate-100 last:border-0"
                                  >
                                    <td className="py-4 pr-4 text-sm font-semibold text-slate-700">
                                      {item.title}
                                    </td>

                                    <td className="px-4 py-4 text-sm text-slate-600">
                                      {formatCurrency(item.price)}
                                    </td>

                                    <td className="px-4 py-4 text-sm text-slate-600">
                                      {item.quantity}
                                    </td>

                                    <td className="py-4 pl-4 text-right text-sm font-bold text-slate-800">
                                      {formatCurrency(
                                        item.price * item.quantity
                                      )}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className="ml-auto max-w-sm space-y-3 rounded-xl border border-[#eee2c6] bg-white p-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500">
                              Your product subtotal
                            </span>
                            <span className="font-semibold text-slate-800">
                              {formatCurrency(sellerSubtotal)}
                            </span>
                          </div>

                          <div className="flex justify-between text-sm">
                            <span className="text-slate-500">
                              Platform fee (10%)
                            </span>
                            <span className="font-semibold text-slate-800">
                              {formatCurrency(sellerPlatformFee)}
                            </span>
                          </div>

                          <div className="flex justify-between border-t border-slate-100 pt-3">
                            <span className="text-sm font-bold text-slate-800">
                              Your 90% earnings
                            </span>
                            <span className="text-lg font-bold text-emerald-700">
                              {formatCurrency(
                                order.paymentStatus === "paid"
                                  ? sellerEarnings
                                  : 0
                              )}
                            </span>
                          </div>

                          {order.paymentStatus !== "paid" && (
                            <p className="text-xs text-amber-700">
                              Earnings will be counted after successful payment.
                            </p>
                          )}
                        </div>

                        <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
                          <span>
                            Payment method:{" "}
                            <strong className="uppercase text-slate-700">
                              {order.paymentMethod || "Not specified"}
                            </strong>
                          </span>

                          <span>
                            Order reference:{" "}
                            <strong className="text-slate-700">
                              {order._id}
                            </strong>
                          </span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {!loading && totalPages > 1 && (
            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-500">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage <= 1 || loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ArrowLeft size={15} />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage >= totalPages || loading}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ArrowRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>

        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-[#eee2c6] bg-white p-5">
          <Wallet className="mt-0.5 shrink-0 text-[#b68b30]" size={20} />
          <div>
            <h3 className="text-sm font-bold text-slate-800">
              Seller Earnings Policy
            </h3>
            <p className="mt-1 text-sm leading-6 text-slate-500">
              PixelMart keeps a 10% platform fee from each product sale.
              Sellers receive the remaining 90% after successful payment.
              Pending, failed, and refunded payments are not counted as
              paid earnings.
            </p>
          </div>
        </div>

        <footer className="mt-8 text-center text-xs text-slate-400">
          © 2026 PixelMart. Seller Dashboard.
        </footer>
      </div>
    </main>
  );
}
