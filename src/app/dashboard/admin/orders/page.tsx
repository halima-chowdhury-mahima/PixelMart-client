
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  X,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  PackageCheck,
  Clock,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Order = {
  _id: string;
  orderNumber?: string;
  buyerName?: string;
  buyerEmail?: string;
  buyerId?: string;
  sellerId?: string;
  items?: Array<{
    title?: string;
    productTitle?: string;
    quantity?: number;
    price?: number;
  }>;
  subtotal?: number;
  discount?: number;
  platformFee?: number;
  sellerEarnings?: number;
  total?: number;
  paymentStatus?: "pending" | "paid" | "failed" | "refunded";
  status?: "pending" | "completed" | "cancelled";
  createdAt?: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

const statusStyles: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  completed: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-red-100 text-red-700",
  paid: "bg-emerald-100 text-emerald-700",
  failed: "bg-red-100 text-red-700",
  refunded: "bg-purple-100 text-purple-700",
};

// This helper is only used by the Admin Orders page.
// It reads the JWT returned by Better Auth's session response.
const getOrderPageToken = async (): Promise<string> => {
  let jwtToken: string | null = null;

  await authClient.getSession({
    fetchOptions: {
      onSuccess: (ctx) => {
        jwtToken = ctx.response.headers.get("set-auth-jwt");
      },
    },
  });

  if (!jwtToken) {
    throw new Error(
      "JWT token পাওয়া যায়নি। আবার login করে চেষ্টা করো।"
    );
  }

  return jwtToken;
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setMessage("");

    try {
      if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL পাওয়া যায়নি।");
      }

      const token = await getOrderPageToken();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        search,
        status,
        paymentStatus,
      });

      const response = await fetch(
        `${API_URL}/api/admin/orders?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Orders load করা যায়নি।"
        );
      }

      setOrders(Array.isArray(result.data) ? result.data : []);

      setPagination(
        result.pagination || {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 1,
        }
      );
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong."
      );

      setOrders([]);
      setPagination({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 1,
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchOrders();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchOrders]);

  const updateOrderStatus = async (
    orderId: string,
    nextStatus: "pending" | "completed" | "cancelled"
  ) => {
    setUpdating(orderId);
    setMessage("");

    try {
      if (!API_URL) {
        throw new Error("NEXT_PUBLIC_API_URL পাওয়া যায়নি।");
      }

      const token = await getOrderPageToken();

      const response = await fetch(
        `${API_URL}/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status: nextStatus,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Status update করা যায়নি।"
        );
      }

      setMessage("Order status successfully updated.");

      if (result.data && selectedOrder?._id === orderId) {
        setSelectedOrder(result.data);
      }

      await fetchOrders();
    } catch (error) {
      setMessage(
        error instanceof Error
          ? error.message
          : "Status update failed."
      );
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleString("en-BD", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const formatMoney = (amount?: number) =>
    `৳${Number(amount || 0).toLocaleString("en-BD")}`;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            ADMIN PANEL
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">
            Order Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Monitor and manage all marketplace orders.
          </p>
        </div>

        <button
          onClick={() => void fetchOrders()}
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Filtered Orders</p>
            <ShoppingBag className="text-blue-600" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {pagination.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Pending</p>
            <Clock className="text-amber-600" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {orders.filter((order) => order.status === "pending").length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Completed</p>
            <PackageCheck className="text-emerald-600" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {orders.filter((order) => order.status === "completed").length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">Cancelled</p>
            <XCircle className="text-red-600" size={20} />
          </div>

          <p className="mt-3 text-2xl font-bold text-slate-900">
            {orders.filter((order) => order.status === "cancelled").length}
          </p>
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
          {message}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4">
        <div className="grid gap-3 md:grid-cols-3">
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
              placeholder="Search order..."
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
            <option value="all">All Order Status</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={paymentStatus}
            onChange={(event) => {
              setPaymentStatus(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Payment Status</option>
            <option value="pending">Pending</option>
            <option value="paid">Paid</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center">
            <RefreshCw
              className="animate-spin text-blue-600"
              size={28}
            />
          </div>
        ) : orders.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-4 text-center">
            <ShoppingBag size={38} className="text-slate-300" />

            <h3 className="mt-3 font-semibold text-slate-800">
              No orders found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Order</th>
                    <th className="px-5 py-4">Buyer</th>
                    <th className="px-5 py-4">Total</th>
                    <th className="px-5 py-4">Payment</th>
                    <th className="px-5 py-4">Order Status</th>
                    <th className="px-5 py-4">Date</th>
                    <th className="px-5 py-4 text-right">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => (
                    <tr
                      key={order._id}
                      className="hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {order.orderNumber || order._id.slice(-8)}
                      </td>

                      <td className="px-5 py-4">
                        <p className="font-medium text-slate-800">
                          {order.buyerName || "Buyer"}
                        </p>

                        <p className="text-xs text-slate-500">
                          {order.buyerEmail || "N/A"}
                        </p>
                      </td>

                      <td className="px-5 py-4 font-semibold text-slate-800">
                        {formatMoney(order.total)}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            statusStyles[order.paymentStatus || "pending"]
                          }`}
                        >
                          {order.paymentStatus || "pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                            statusStyles[order.status || "pending"]
                          }`}
                        >
                          {order.status || "pending"}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          title="View order"
                        >
                          <Eye size={18} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Showing {orders.length} of {pagination.total} orders
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((current) => current - 1)}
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
                  onClick={() => setPage((current) => current + 1)}
                  className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-slate-100 bg-white px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Order Details
                </h2>

                <p className="text-xs text-slate-500">
                  {selectedOrder.orderNumber || selectedOrder._id}
                </p>
              </div>

              <button
                onClick={() => setSelectedOrder(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-500">Buyer</p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedOrder.buyerName || "N/A"}
                  </p>

                  <p className="text-sm text-slate-500">
                    {selectedOrder.buyerEmail || "N/A"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">Order Date</p>

                  <p className="mt-1 font-semibold text-slate-800">
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Payment Status
                  </p>

                  <p className="mt-1 font-semibold capitalize text-slate-800">
                    {selectedOrder.paymentStatus || "pending"}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-500">
                    Order Status
                  </p>

                  <p className="mt-1 font-semibold capitalize text-slate-800">
                    {selectedOrder.status || "pending"}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <h3 className="mb-3 font-semibold text-slate-800">
                  Order Summary
                </h3>

                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Subtotal</span>
                    <span>{formatMoney(selectedOrder.subtotal)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Discount</span>
                    <span>{formatMoney(selectedOrder.discount)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Platform Fee</span>
                    <span>{formatMoney(selectedOrder.platformFee)}</span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-slate-500">Seller Earnings</span>
                    <span>{formatMoney(selectedOrder.sellerEarnings)}</span>
                  </div>

                  <div className="flex justify-between border-t border-slate-200 pt-3 font-bold text-slate-900">
                    <span>Total</span>
                    <span>{formatMoney(selectedOrder.total)}</span>
                  </div>
                </div>
              </div>

              {selectedOrder.items &&
                selectedOrder.items.length > 0 && (
                  <div>
                    <h3 className="mb-3 font-semibold text-slate-800">
                      Order Items
                    </h3>

                    <div className="space-y-2">
                      {selectedOrder.items.map((item, index) => (
                        <div
                          key={`${
                            item.title || item.productTitle || "item"
                          }-${index}`}
                          className="flex justify-between gap-3 rounded-xl border border-slate-100 p-3 text-sm"
                        >
                          <div>
                            <p className="font-medium text-slate-800">
                              {item.title ||
                                item.productTitle ||
                                "Product"}
                            </p>

                            <p className="text-xs text-slate-500">
                              Quantity: {item.quantity || 1}
                            </p>
                          </div>

                          <p className="font-semibold text-slate-800">
                            {formatMoney(item.price)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Update Order Status
                </label>

                <select
                  value={selectedOrder.status || "pending"}
                  disabled={
                    updating === selectedOrder._id ||
                    selectedOrder.status === "cancelled"
                  }
                  onChange={(event) =>
                    void updateOrderStatus(
                      selectedOrder._id,
                      event.target.value as
                        | "pending"
                        | "completed"
                        | "cancelled"
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
                >
                  <option value="pending">Pending</option>

                  <option
                    value="completed"
                    disabled={selectedOrder.paymentStatus !== "paid"}
                  >
                    Completed
                    {selectedOrder.paymentStatus !== "paid"
                      ? " (Payment required)"
                      : ""}
                  </option>

                  <option value="cancelled">Cancelled</option>
                </select>

                <p className="mt-2 text-xs text-slate-500">
                  Only paid orders can be marked as completed. Cancelled
                  orders cannot be reopened from this panel.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
