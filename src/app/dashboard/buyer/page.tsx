
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import { authClient } from "@/lib/auth-client";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  RefreshCw,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  AlertCircle,
  Wallet,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderItem = {
  productId: string | {
    _id?: string;
    id?: string;
  };
  title: string;
  price: number;
  quantity: number;
  sellerId?: string;
};

type BuyerOrder = {
  _id: string;
  items: OrderItem[];
  subtotal: number;
  discount?: number;
  platformFee?: number;
  sellerEarnings?: number;
  total: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "completed" | "cancelled";
  paymentMethod?: string;
  createdAt: string;
};

type OrdersResponse = {
  success: boolean;
  message?: string;
  data: BuyerOrder[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type OrderDetailsResponse = {
  success: boolean;
  message?: string;
  data: BuyerOrder;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Date unavailable";
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getProductId = (productId: OrderItem["productId"]) => {
  if (typeof productId === "string") return productId;
  return productId?._id || productId?.id || "";
};

export default function BuyerDashboardPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<BuyerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<BuyerOrder | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // Fetch buyer orders
  useEffect(() => {
    let cancelled = false;

    const fetchOrders = async () => {
      try {
        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (!token) {
          router.replace("/login");
          return;
        }

        if (cancelled) return;

        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/orders?page=1&limit=10`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
            cache: "no-store",
          },
        );

        const result = (await response.json()) as OrdersResponse;

        if (response.status === 401 || response.status === 403) {
          router.replace("/login");
          return;
        }

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load your purchase history.",
          );
        }

        if (!cancelled) {
          setOrders(Array.isArray(result.data) ? result.data : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your dashboard.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void fetchOrders();

    return () => {
      cancelled = true;
    };
  }, [reloadKey, router]);

  // Fetch individual order details
  const handleViewDetails = async (orderId: string) => {
    if (expandedOrderId === orderId) {
      setExpandedOrderId(null);
      setSelectedOrder(null);
      setDetailsError("");
      return;
    }

    try {
      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      setExpandedOrderId(orderId);
      setSelectedOrder(null);
      setDetailsError("");
      setDetailsLoading(true);

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/orders/${orderId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
        },
      );

      const result = (await response.json()) as OrderDetailsResponse;

      if (response.status === 401 || response.status === 403) {
        router.replace("/login");
        return;
      }

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to load order details.",
        );
      }

      setSelectedOrder(result.data);
    } catch (err) {
      setDetailsError(
        err instanceof Error
          ? err.message
          : "Unable to load order details.",
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid",
  );

  const totalPurchases = paidOrders.length;

  const totalItems = paidOrders.reduce(
    (total, order) =>
      total +
      order.items.reduce(
        (itemTotal, item) => itemTotal + item.quantity,
        0,
      ),
    0,
  );

  const totalSpent = paidOrders.reduce(
    (total, order) => total + order.total,
    0,
  );

  const handleSignOut = async () => {
    try {
      setSigningOut(true);
      await authClient.signOut();
      router.replace("/login");
      router.refresh();
    } catch {
      setSigningOut(false);
      setError("Unable to sign out. Please try again.");
    }
  };

  const stats = [
    {
      label: "Completed Purchases",
      value: totalPurchases.toString(),
      description: "Successfully paid orders",
      icon: ShoppingBag,
    },
    {
      label: "Products Purchased",
      value: totalItems.toString(),
      description: "Across completed orders",
      icon: Package,
    },
    {
      label: "Total Spent",
      value: formatCurrency(totalSpent),
      description: "From successful payments",
      icon: Wallet,
    },
  ];

  return (
    <main className="min-h-screen bg-cream">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface px-5 py-7 lg:flex">
          <Link
            href="/"
            className="mb-10 font-serif text-2xl font-bold text-charcoal"
          >
            PixelMart<span className="text-gold">.</span>
          </Link>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/buyer"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <UserRound size={18} />
              My Profile
            </Link>

            <Link
              href="/explore"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <ShoppingBag size={18} />
              Explore Products
            </Link>

            <Link
              href="/cart"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Package size={18} />
              My Cart
            </Link>
          </nav>

          <div className="mt-auto border-t border-border pt-5">
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <UserRound size={17} />
              Settings
            </Link>

            <button
              type="button"
              disabled={signingOut}
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-red-600 disabled:opacity-50"
            >
              {signingOut ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <LogOut size={17} />
              )}
              {signingOut ? "Signing out..." : "Sign Out"}
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">

          {/* Topbar */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-8">
            <div>
              <p className="text-xs text-muted">Buyer Workspace</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                My Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/explore"
                className="hidden items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-cream sm:flex"
              >
                <Search size={15} />
                Explore
              </Link>

              <ProfileAvatar
                size={40}
                className="border border-border"
              />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">

            {/* Welcome */}
            <section className="relative overflow-hidden rounded-3xl bg-charcoal p-7 text-white sm:p-10">
              <div className="relative z-10 max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                  <Sparkles size={13} />
                  Your creative space
                </div>

                <h2 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">
                  Welcome back,
                  <br />
                  Creative Explorer.
                </h2>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
                  Manage your purchases, keep track of your digital
                  collection, and discover resources for your next project.
                </p>

                <Link
                  href="/explore"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3 text-xs font-bold text-charcoal transition hover:bg-white"
                >
                  Discover Products
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-4 -top-12 h-56 w-56 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-[#A58B65]/20 blur-3xl" />
            </section>

            {/* Error */}
            {error && (
              <section className="flex flex-col gap-4 rounded-2xl border border-red-200 bg-red-50 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={20}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <div>
                    <h2 className="text-sm font-semibold text-red-800">
                      Unable to load dashboard
                    </h2>

                    <p className="mt-1 text-xs leading-6 text-red-700">
                      {error}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </section>
            )}

            {/* Stats */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Your Activity
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    Your real marketplace purchase activity.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setReloadKey((value) => value + 1)}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-xs font-semibold text-charcoal transition hover:bg-white disabled:opacity-50"
                >
                  <RefreshCw
                    size={13}
                    className={loading ? "animate-spin" : ""}
                  />
                  Refresh
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-gold">
                          <Icon size={20} />
                        </div>

                        <ArrowUpRight
                          size={17}
                          className="text-muted"
                        />
                      </div>

                      <p className="mt-5 text-xs text-muted">
                        {stat.label}
                      </p>

                      <div className="mt-1 font-serif text-3xl font-bold text-charcoal">
                        {loading ? (
                          <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-cream" />
                        ) : (
                          stat.value
                        )}
                      </div>

                      <p className="mt-2 text-[11px] text-muted">
                        {stat.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recent Purchases */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Recent Purchases
                  </h2>

                  <p className="mt-1 text-xs text-muted">
                    Your latest successful and pending orders.
                  </p>
                </div>

                <Link
                  href="/explore"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  Explore more
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {loading ? (
                  <div className="space-y-4 p-5">
                    {[1, 2, 3].map((item) => (
                      <div
                        key={item}
                        className="flex animate-pulse items-center gap-4"
                      >
                        <div className="h-16 w-16 rounded-xl bg-cream" />
                        <div className="flex-1 space-y-2">
                          <div className="h-3 w-1/2 rounded bg-cream" />
                          <div className="h-3 w-1/3 rounded bg-cream" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-gold">
                      <ShoppingBag size={25} />
                    </div>

                    <h3 className="mt-5 font-serif text-xl font-bold text-charcoal">
                      No purchases yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                      Your orders will appear here after you purchase
                      digital products from PixelMart.
                    </p>

                    <Link
                      href="/explore"
                      className="mt-6 inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
                    >
                      Explore Products
                      <ArrowRight size={15} />
                    </Link>
                  </div>
                ) : (
                  orders.map((order, index) => (
                    <div
                      key={order._id}
                      className={
                        index !== orders.length - 1
                          ? "border-b border-border"
                          : ""
                      }
                    >
                      <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                          <Package size={24} />
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-charcoal">
                            {order.items.length === 1
                              ? order.items[0].title
                              : `${order.items.length} products`}
                          </h3>

                          <p className="mt-1 text-xs text-muted">
                            Order #{order._id.slice(-8).toUpperCase()}
                          </p>

                          <div className="mt-2 flex flex-wrap items-center gap-3 text-[11px] text-muted">
                            <span className="inline-flex items-center gap-1">
                              <CalendarDays size={12} />
                              {formatDate(order.createdAt)}
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <ShoppingBag size={12} />
                              {order.items.reduce(
                                (total, item) => total + item.quantity,
                                0,
                              )}{" "}
                              items
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-right">
                            <p className="text-sm font-bold text-charcoal">
                              {formatCurrency(order.total)}
                            </p>

                            <span
                              className={`mt-1 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                                order.paymentStatus === "paid"
                                  ? "bg-green-50 text-green-700"
                                  : order.paymentStatus === "pending"
                                    ? "bg-amber-50 text-amber-700"
                                    : order.paymentStatus === "refunded"
                                      ? "bg-gray-100 text-gray-600"
                                      : "bg-red-50 text-red-700"
                              }`}
                            >
                              {order.paymentStatus === "paid" ? (
                                <CheckCircle2 size={11} />
                              ) : (
                                <Clock size={11} />
                              )}

                              {order.paymentStatus}
                            </span>
                          </div>

                          {order.paymentStatus === "paid" && (
                            <span
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-green-700"
                              title="Payment successful"
                            >
                              <CheckCircle2 size={17} />
                            </span>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleViewDetails(order._id)}
                          disabled={detailsLoading && expandedOrderId === order._id}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-cream disabled:opacity-50"
                        >
                          {detailsLoading && expandedOrderId === order._id ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <>
                              {expandedOrderId === order._id
                                ? "Hide Details"
                                : "View Details"}

                              <ArrowRight
                                size={14}
                                className={
                                  expandedOrderId === order._id
                                    ? "rotate-90 transition"
                                    : "transition"
                                }
                              />
                            </>
                          )}
                        </button>
                      </div>

                      {/* Expanded Order Details */}
                      {expandedOrderId === order._id && (
                        <div className="border-t border-border bg-cream/50 p-5 sm:p-6">
                          {detailsLoading ? (
                            <div className="flex items-center justify-center gap-3 py-8 text-sm text-muted">
                              <Loader2 size={18} className="animate-spin" />
                              Loading order details...
                            </div>
                          ) : detailsError ? (
                            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                              {detailsError}
                            </div>
                          ) : selectedOrder?._id === order._id ? (
                            <div className="space-y-5">
                              <div>
                                <h3 className="font-serif text-lg font-bold text-charcoal">
                                  Order Details
                                </h3>

                                <p className="mt-1 text-xs text-muted">
                                  Order #{selectedOrder._id.slice(-8).toUpperCase()}
                                </p>
                              </div>

                              {/* Products Table */}
                              <div className="overflow-x-auto rounded-xl border border-border bg-surface">
                                <table className="w-full min-w-[480px] text-left text-xs">
                                  <thead className="border-b border-border bg-cream">
                                    <tr>
                                      <th className="p-4 font-semibold text-muted">
                                        Product
                                      </th>
                                      <th className="p-4 font-semibold text-muted">
                                        Price
                                      </th>
                                      <th className="p-4 font-semibold text-muted">
                                        Quantity
                                      </th>
                                      <th className="p-4 text-right font-semibold text-muted">
                                        Subtotal
                                      </th>
                                    </tr>
                                  </thead>

                                  <tbody>
                                    {selectedOrder.items.map((item, itemIndex) => (
                                      <tr
                                        key={`${getProductId(item.productId)}-${itemIndex}`}
                                        className="border-b border-border last:border-0"
                                      >
                                        <td className="p-4 font-semibold text-charcoal">
                                          {item.title}
                                        </td>

                                        <td className="p-4 text-muted">
                                          {formatCurrency(item.price)}
                                        </td>

                                        <td className="p-4 text-muted">
                                          {item.quantity}
                                        </td>

                                        <td className="p-4 text-right font-semibold text-charcoal">
                                          {formatCurrency(
                                            item.price * item.quantity,
                                          )}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Payment and Order Information */}
                              <div className="grid gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-border bg-surface p-4">
                                  <h4 className="mb-4 text-sm font-semibold text-charcoal">
                                    Order Information
                                  </h4>

                                  <p className="text-xs text-muted">
                                    Payment Status
                                  </p>

                                  <p className="mt-2 text-sm font-bold capitalize text-charcoal">
                                    {selectedOrder.paymentStatus}
                                  </p>

                                  <p className="mt-4 text-xs text-muted">
                                    Order Status
                                  </p>

                                  <p className="mt-2 text-sm font-bold capitalize text-charcoal">
                                    {selectedOrder.status}
                                  </p>

                                  <p className="mt-4 text-xs text-muted">
                                    Payment Method
                                  </p>

                                  <p className="mt-2 text-sm font-bold capitalize text-charcoal">
                                    {selectedOrder.paymentMethod || "Not available"}
                                  </p>

                                  <p className="mt-4 text-xs text-muted">
                                    Purchase Date
                                  </p>

                                  <p className="mt-2 text-sm font-bold text-charcoal">
                                    {formatDate(selectedOrder.createdAt)}
                                  </p>
                                </div>

                                {/* Order Summary */}
                                <div className="rounded-xl border border-border bg-surface p-4">
                                  <h4 className="mb-4 text-sm font-semibold text-charcoal">
                                    Order Summary
                                  </h4>

                                  <div className="flex justify-between text-xs text-muted">
                                    <span>Subtotal</span>
                                    <span>
                                      {formatCurrency(selectedOrder.subtotal)}
                                    </span>
                                  </div>

                                  <div className="mt-3 flex justify-between text-xs text-muted">
                                    <span>Discount</span>
                                    <span>
                                      {formatCurrency(selectedOrder.discount || 0)}
                                    </span>
                                  </div>

                                  <div className="mt-3 flex justify-between text-xs text-muted">
                                    <span>Platform Fee</span>
                                    <span>
                                      {formatCurrency(selectedOrder.platformFee || 0)}
                                    </span>
                                  </div>

                                  <div className="my-4 border-t border-border" />

                                  <div className="flex justify-between text-sm font-bold text-charcoal">
                                    <span>Total Paid</span>
                                    <span>
                                      {formatCurrency(selectedOrder.total)}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {/* Successful Payment Message */}
                              {selectedOrder.paymentStatus === "paid" && (
                                <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-xs font-medium text-green-800">
                                  <CheckCircle2 size={17} />
                                  Your payment has been successfully confirmed.
                                </div>
                              )}
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              {!loading && orders.length > 0 && (
                <p className="mt-3 text-right text-[11px] text-muted">
                  Showing your latest {orders.length} orders.
                </p>
              )}
            </section>

            {/* Discovery */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Discover More
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Explore digital products for your next creative project.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <Link
                  href="/explore"
                  className="group rounded-2xl border border-border bg-surface p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream text-gold">
                    <Sparkles size={22} />
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold text-charcoal">
                    Explore Digital Products
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Browse available templates, graphics, UI kits and other
                    digital resources.
                  </p>

                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-gold">
                    Browse marketplace
                    <ArrowRight size={15} />
                  </span>
                </Link>

                <Link
                  href="/become-seller"
                  className="group rounded-2xl border border-border bg-surface p-6 transition hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream text-gold">
                    <BookOpen size={22} />
                  </div>

                  <h3 className="mt-5 font-serif text-xl font-bold text-charcoal">
                    Become a Seller
                  </h3>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    Share your digital creations and start selling in the
                    PixelMart marketplace.
                  </p>

                  <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-gold">
                    Start selling
                    <ArrowDownRight size={15} />
                  </span>
                </Link>
              </div>
            </section>

            {/* Footer */}
            <footer className="border-t border-border py-5 text-center text-[11px] text-muted">
              © 2026 PixelMart. All rights reserved.
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
