
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import { authClient } from "@/lib/auth-client";
import {
  AlertCircle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  Eye,
  LayoutDashboard,
  Loader2,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  UserRound,
  Wallet,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const SELLER_SHARE = 0.9;

type Product = {
  _id: string;
  title: string;
  slug?: string;
  category: string;
  price: number;
  thumbnail?: string;
  status: "pending" | "approved" | "rejected";
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
};

type SellerOrderItem = {
  productId: string;
  title: string;
  sellerId: string;
  price: number;
  quantity: number;
};

type SellerOrder = {
  _id: string;
  items: SellerOrderItem[];
  subtotal: number;
  platformFee: number;
  sellerEarnings: number;
  total: number;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  status: "pending" | "completed" | "cancelled";
  createdAt: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data: T;
};

type OrdersResponse = ApiResponse<SellerOrder[]> & {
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
  }).format(amount);

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

const getStatusStyle = (status: string) => {
  switch (status) {
    case "approved":
    case "paid":
    case "completed":
      return "bg-green-50 text-green-700";
    case "pending":
      return "bg-amber-50 text-amber-700";
    case "rejected":
    case "failed":
    case "cancelled":
      return "bg-red-50 text-red-700";
    case "refunded":
      return "bg-gray-100 text-gray-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function SellerDashboardPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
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

        const headers = {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        };

        const [productsResponse, ordersResponse] = await Promise.all([
          fetch(`${API_URL}/api/products/seller/mine`, {
            method: "GET",
            headers,
            cache: "no-store",
          }),
          fetch(`${API_URL}/api/orders/seller/mine?page=1&limit=10`, {
            method: "GET",
            headers,
            cache: "no-store",
          }),
        ]);

        if (
          productsResponse.status === 401 ||
          productsResponse.status === 403 ||
          ordersResponse.status === 401 ||
          ordersResponse.status === 403
        ) {
          if (productsResponse.status === 403 || ordersResponse.status === 403) {
            throw new Error(
              "Seller access is required. Please sign in with an approved Seller account.",
            );
          }

          router.replace("/login");
          return;
        }

        const [productsResult, ordersResult] = await Promise.all([
          productsResponse.json() as Promise<ApiResponse<Product[]>>,
          ordersResponse.json() as Promise<OrdersResponse>,
        ]);

        if (
          !productsResponse.ok ||
          !productsResult.success ||
          !ordersResponse.ok ||
          !ordersResult.success
        ) {
          throw new Error(
            productsResult.message ||
              ordersResult.message ||
              "Unable to load seller dashboard data.",
          );
        }

        if (!cancelled) {
          setProducts(
            Array.isArray(productsResult.data) ? productsResult.data : [],
          );

          setOrders(
            Array.isArray(ordersResult.data) ? ordersResult.data : [],
          );
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while loading your store.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    void loadDashboard();

    return () => {
      cancelled = true;
    };
  }, [reloadKey, router]);

  // Product statistics
  const approvedProducts = products.filter(
    (product) => product.status === "approved",
  );

  const pendingProducts = products.filter(
    (product) => product.status === "pending",
  );

  // Only paid orders contribute to earnings and sales.
  // Calculate the seller's share from their own order items.
  const paidOrders = orders.filter(
    (order) => order.paymentStatus === "paid",
  );

  const sellerGrossSales = paidOrders.reduce((total, order) => {
    const sellerItems = order.items.filter(
      (item) =>
        item.sellerId &&
        products.some((product) => product._id === item.productId),
    );

    return (
      total +
      sellerItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      )
    );
  }, 0);

  const sellerRevenue = sellerGrossSales * SELLER_SHARE;

  const totalSales = paidOrders.reduce((total, order) => {
    const sellerItems = order.items.filter((item) =>
      products.some((product) => product._id === item.productId),
    );

    return (
      total +
      sellerItems.reduce((sum, item) => sum + item.quantity, 0)
    );
  }, 0);

  const totalReviews = products.reduce(
    (total, product) => total + (product.reviewCount || 0),
    0,
  );

  const weightedRating = products.reduce(
    (total, product) =>
      total +
      (product.averageRating || 0) * (product.reviewCount || 0),
    0,
  );

  const storeRating =
    totalReviews > 0 ? weightedRating / totalReviews : 0;

  const stats = [
    {
      label: "Your Revenue",
      value: formatCurrency(sellerRevenue),
      description: "90% share of paid product sales",
      icon: CircleDollarSign,
    },
    {
      label: "Total Sales",
      value: totalSales.toString(),
      description: "Units sold from paid orders",
      icon: ShoppingBag,
    },
    {
      label: "Active Products",
      value: approvedProducts.length.toString(),
      description: `${pendingProducts.length} pending approval`,
      icon: Package,
    },
    {
      label: "Store Rating",
      value: totalReviews > 0 ? storeRating.toFixed(1) : "—",
      description:
        totalReviews > 0
          ? `Based on ${totalReviews} product reviews`
          : "No reviews yet",
      icon: Star,
    },
  ];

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

          <div className="mb-8 rounded-2xl bg-cream p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-white">
              <Store size={19} />
            </div>

            <p className="mt-3 text-sm font-semibold text-charcoal">
              My Store
            </p>

            <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">
              Seller workspace
            </p>
          </div>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/seller"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            <Link
              href="/dashboard/seller/products"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Package size={18} />
              My Products
            </Link>

            <Link
              href="/dashboard/seller/orders"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <ShoppingBag size={18} />
              Orders
            </Link>

            <Link
              href="/dashboard/seller/analytics"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <BarChart3 size={18} />
              Analytics
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <UserRound size={18} />
              My Profile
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

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-8">
            <div>
              <p className="text-xs text-muted">Seller Workspace</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                Seller Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setReloadKey((value) => value + 1)}
                disabled={loading}
                aria-label="Refresh dashboard"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream disabled:opacity-50"
              >
                <RefreshCw
                  size={16}
                  className={loading ? "animate-spin" : ""}
                />
              </button>

              <ProfileAvatar
                size={40}
                className="border border-border"
              />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
            {/* Welcome */}
            <section className="flex flex-col gap-5 rounded-3xl bg-charcoal p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                  <Store size={13} />
                  Creator workspace
                </div>

                <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                  Build. Create. Earn.
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/65">
                  Manage your digital products, track your sales, and grow
                  your creative business with PixelMart.
                </p>
              </div>

              <Link
                href="/dashboard/seller/products"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3.5 text-xs font-bold text-charcoal transition hover:bg-white"
              >
                <Plus size={16} />
                Add New Product
              </Link>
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
                      Unable to load store data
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
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Store Performance
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Your actual product and paid-order activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
                        <ArrowUpRight size={17} className="text-muted" />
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

            {/* Earnings */}
            <section className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface p-6 xl:col-span-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-charcoal">
                      Earnings Overview
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Calculated from your own paid product items.
                    </p>
                  </div>

                  <span className="rounded-full bg-cream px-3 py-1.5 text-[10px] font-semibold text-muted">
                    All loaded orders
                  </span>
                </div>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-cream p-5">
                    <p className="text-xs text-muted">
                      Your Gross Product Sales
                    </p>
                    <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
                      {loading ? "—" : formatCurrency(sellerGrossSales)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-cream p-5">
                    <p className="text-xs text-muted">
                      Your Earnings (90%)
                    </p>
                    <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
                      {loading ? "—" : formatCurrency(sellerRevenue)}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-5">
                  <p className="text-xs text-muted">
                    Platform commission (10%)
                  </p>
                  <p className="text-sm font-semibold text-charcoal">
                    {loading
                      ? "—"
                      : formatCurrency(sellerGrossSales * 0.1)}
                  </p>
                </div>

                <p className="mt-2 text-[10px] leading-5 text-muted">
                  Only paid orders are included. Pending, failed and refunded
                  orders are excluded from these figures.
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#EAE2D4] p-6">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/70 text-gold">
                    <CircleDollarSign size={22} />
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-bold text-charcoal">
                    Keep creating.
                    <br />
                    Keep earning.
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-muted">
                    Your seller dashboard updates from your actual store
                    products and order records.
                  </p>
                </div>

                <Link
                  href="/become-seller"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-charcoal transition hover:text-gold"
                >
                  Seller resources
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* Products */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Your Products
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Your products and their current approval status.
                  </p>
                </div>

                <Link
                  href="/dashboard/seller/products"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  Manage all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {loading ? (
                  <div className="p-8 text-center text-sm text-muted">
                    <Loader2
                      size={20}
                      className="mx-auto mb-3 animate-spin"
                    />
                    Loading your products...
                  </div>
                ) : products.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <Package
                      size={30}
                      className="mx-auto text-gold"
                    />
                    <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
                      No products yet
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      Add your first digital product to start building your
                      store.
                    </p>
                    <Link
                      href="/dashboard/seller/products"
                      className="mt-5 inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
                    >
                      <Plus size={15} />
                      Add Product
                    </Link>
                  </div>
                ) : (
                  products.slice(0, 5).map((product, index) => (
                    <div
                      key={product._id}
                      className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5 ${
                        index !== Math.min(products.length, 5) - 1
                          ? "border-b border-border"
                          : ""
                      }`}
                    >
                      <div className="flex h-16 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-cream text-gold sm:w-20">
                        {product.thumbnail ? (
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <Package size={24} />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-semibold text-charcoal">
                          {product.title}
                        </h3>
                        <p className="mt-1 text-xs text-muted">
                          {product.category} · {formatCurrency(product.price)}
                        </p>
                        <p className="mt-1 text-[11px] text-muted">
                          {product.totalSales || 0} recorded sales
                          {product.reviewCount
                            ? ` · ${product.reviewCount} reviews`
                            : ""}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                            product.status,
                          )}`}
                        >
                          {product.status}
                        </span>

                        <Link
                          href={`/products/${product._id}`}
                          aria-label={`View ${product.title}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
                        >
                          <Eye size={17} />
                        </Link>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {!loading && products.length > 5 && (
                <p className="mt-3 text-right text-[11px] text-muted">
                  Showing 5 of {products.length} products.
                </p>
              )}
            </section>

            {/* Recent Orders */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Recent Orders
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Latest orders containing your products.
                  </p>
                </div>

                <Link
                  href="/dashboard/seller/orders"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  View orders
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                {loading ? (
                  <div className="p-8 text-center text-sm text-muted">
                    <Loader2
                      size={20}
                      className="mx-auto mb-3 animate-spin"
                    />
                    Loading your orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <ShoppingBag
                      size={30}
                      className="mx-auto text-gold"
                    />
                    <h3 className="mt-4 font-serif text-xl font-bold text-charcoal">
                      No orders yet
                    </h3>
                    <p className="mt-2 text-sm text-muted">
                      Orders containing your products will appear here.
                    </p>
                  </div>
                ) : (
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="border-b border-border bg-cream">
                      <tr className="text-[10px] uppercase tracking-wider text-muted">
                        <th className="px-5 py-4 font-semibold">Order ID</th>
                        <th className="px-5 py-4 font-semibold">Products</th>
                        <th className="px-5 py-4 font-semibold">Date</th>
                        <th className="px-5 py-4 font-semibold">Order Total</th>
                        <th className="px-5 py-4 font-semibold">Payment</th>
                      </tr>
                    </thead>

                    <tbody>
                      {orders.map((order) => {
                        const sellerItems = order.items.filter((item) =>
                          products.some(
                            (product) => product._id === item.productId,
                          ),
                        );

                        const sellerOrderTotal = sellerItems.reduce(
                          (total, item) =>
                            total + item.price * item.quantity,
                          0,
                        );

                        return (
                          <tr
                            key={order._id}
                            className="border-b border-border last:border-0"
                          >
                            <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                              #{order._id.slice(-8).toUpperCase()}
                            </td>

                            <td className="px-5 py-4 text-xs text-charcoal">
                              <div className="max-w-[220px]">
                                {sellerItems
                                  .map((item) => item.title)
                                  .join(", ") || "Product order"}
                              </div>
                              <p className="mt-1 text-[10px] text-muted">
                                {sellerItems.reduce(
                                  (total, item) => total + item.quantity,
                                  0,
                                )}{" "}
                                items
                              </p>
                            </td>

                            <td className="px-5 py-4 text-xs text-muted">
                              <span className="inline-flex items-center gap-1">
                                <CalendarDays size={12} />
                                {formatDate(order.createdAt)}
                              </span>
                            </td>

                            <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                              {formatCurrency(sellerOrderTotal)}
                            </td>

                            <td className="px-5 py-4">
                              <span
                                className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${getStatusStyle(
                                  order.paymentStatus,
                                )}`}
                              >
                                {order.paymentStatus}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                  <Clock size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-charcoal">
                    Need help with your store?
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted">
                    Contact our support team if you need assistance with
                    products, orders, or payments.
                  </p>
                </div>
              </div>

              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
              >
                Contact Support
                <ArrowDownRight size={15} />
              </Link>
            </section>

            <footer className="border-t border-border py-5 text-center text-[11px] text-muted">
              © 2026 PixelMart. All rights reserved.
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
