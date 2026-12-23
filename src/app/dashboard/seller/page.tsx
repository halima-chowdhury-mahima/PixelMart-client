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
  TrendingUp,
  UserRound,
  PieChart,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const SELLER_SHARE = 0.9;
const PAGE_LIMIT = 50;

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
  sellerId?: string;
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
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (value: string) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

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

const getMonthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const getMonthLabel = (date: Date) =>
  date.toLocaleDateString("en-US", { month: "short" });

export default function SellerDashboardPage() {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [signingOut, setSigningOut] = useState(false);

  // Initialize the current date after hydration.
  // This prevents unstable new Date() values during Next.js prerendering.
  const [currentDate, setCurrentDate] = useState<Date | null>(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setCurrentDate(new Date());
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  // Load products and every page of historical seller orders.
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

        const productsResponse = await fetch(
          `${API_URL}/api/products/seller/mine`,
          {
            method: "GET",
            headers,
            cache: "no-store",
          },
        );

        if (productsResponse.status === 401) {
          router.replace("/login");
          return;
        }

        if (productsResponse.status === 403) {
          throw new Error(
            "Seller access is required. Please sign in with an approved Seller account.",
          );
        }

        const productsResult =
          (await productsResponse.json()) as ApiResponse<Product[]>;

        if (!productsResponse.ok || !productsResult.success) {
          throw new Error(
            productsResult.message || "Unable to load your products.",
          );
        }

        const allOrders: SellerOrder[] = [];
        let currentPage = 1;
        let totalPages = 1;

        // Fetch every page of seller orders.
        do {
          const ordersResponse = await fetch(
            `${API_URL}/api/orders/seller/mine?page=${currentPage}&limit=${PAGE_LIMIT}`,
            {
              method: "GET",
              headers,
              cache: "no-store",
            },
          );

          if (ordersResponse.status === 401) {
            router.replace("/login");
            return;
          }

          if (ordersResponse.status === 403) {
            throw new Error(
              "Seller access is required to view your orders.",
            );
          }

          const ordersResult =
            (await ordersResponse.json()) as OrdersResponse;

          if (!ordersResponse.ok || !ordersResult.success) {
            throw new Error(
              ordersResult.message || "Unable to load your orders.",
            );
          }

          if (Array.isArray(ordersResult.data)) {
            allOrders.push(...ordersResult.data);
          }

          totalPages = Math.max(
            1,
            ordersResult.pagination?.totalPages || 1,
          );

          currentPage += 1;

          if (cancelled) return;
        } while (currentPage <= totalPages);

        if (!cancelled) {
          setProducts(
            Array.isArray(productsResult.data)
              ? productsResult.data
              : [],
          );

          setOrders(allOrders);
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

  // Product statistics.
  const approvedProducts = products.filter(
    (product) => product.status === "approved",
  );

  const pendingProducts = products.filter(
    (product) => product.status === "pending",
  );

  const rejectedProducts = products.filter(
    (product) => product.status === "rejected",
  );

  // Identify products belonging to this seller.
  const productIds = new Set(products.map((product) => product._id));

  const getSellerItems = (order: SellerOrder) =>
    (order.items || []).filter((item) =>
      productIds.has(String(item.productId)),
    );

  const sellerOrders = orders.filter(
    (order) => getSellerItems(order).length > 0,
  );

  const paidOrders = sellerOrders.filter(
    (order) => order.paymentStatus === "paid",
  );

  const pendingOrders = sellerOrders.filter(
    (order) => order.paymentStatus === "pending",
  );

  const failedOrders = sellerOrders.filter(
    (order) => order.paymentStatus === "failed",
  );

  const refundedOrders = sellerOrders.filter(
    (order) => order.paymentStatus === "refunded",
  );

  // Historical revenue and sales.
  const sellerGrossSales = paidOrders.reduce((total, order) => {
    return (
      total +
      getSellerItems(order).reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      )
    );
  }, 0);

  const sellerRevenue = sellerGrossSales * SELLER_SHARE;

  const totalSales = paidOrders.reduce((total, order) => {
    return (
      total +
      getSellerItems(order).reduce(
        (sum, item) => sum + item.quantity,
        0,
      )
    );
  }, 0);

  const totalPaidOrders = paidOrders.length;

  // Reviews and rating.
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

  // Monthly revenue: last six calendar months.
  const monthlyRevenueData = currentDate
    ? Array.from({ length: 6 }, (_, index) => {
        const date = new Date(
          currentDate.getFullYear(),
          currentDate.getMonth() - (5 - index),
          1,
        );

        const key = getMonthKey(date);

        const gross = paidOrders.reduce((total, order) => {
          const orderDate = new Date(order.createdAt);

          if (
            Number.isNaN(orderDate.getTime()) ||
            getMonthKey(orderDate) !== key
          ) {
            return total;
          }

          return (
            total +
            getSellerItems(order).reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            )
          );
        }, 0);

        return {
          key,
          month: getMonthLabel(date),
          revenue: gross * SELLER_SHARE,
        };
      })
    : [];

  const monthlyMaxRevenue = Math.max(
    1,
    ...monthlyRevenueData.map((item) => item.revenue),
  );

  // Current month vs previous month growth.
  const currentMonthKey = currentDate
    ? getMonthKey(currentDate)
    : "";

  const previousMonthDate = currentDate
    ? new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - 1,
        1,
      )
    : null;

  const previousMonthKey = previousMonthDate
    ? getMonthKey(previousMonthDate)
    : "";

  const currentMonthRevenue =
    monthlyRevenueData.find(
      (item) => item.key === currentMonthKey,
    )?.revenue || 0;

  const previousMonthRevenue = previousMonthKey
    ? paidOrders.reduce((total, order) => {
        const orderDate = new Date(order.createdAt);

        if (
          Number.isNaN(orderDate.getTime()) ||
          getMonthKey(orderDate) !== previousMonthKey
        ) {
          return total;
        }

        const gross = getSellerItems(order).reduce(
          (sum, item) => sum + item.price * item.quantity,
          0,
        );

        return total + gross * SELLER_SHARE;
      }, 0)
    : 0;

  const growthPercentage =
    previousMonthRevenue > 0
      ? ((currentMonthRevenue - previousMonthRevenue) /
          previousMonthRevenue) *
        100
      : null;

  const growthLabel =
    growthPercentage === null
      ? currentMonthRevenue > 0
        ? "New revenue"
        : "Not available"
      : `${growthPercentage > 0 ? "+" : ""}${growthPercentage.toFixed(1)}%`;

  const growthIsPositive =
    growthPercentage !== null
      ? growthPercentage >= 0
      : currentMonthRevenue > 0;

  // Last seven days revenue.
  const revenueChartData = currentDate
    ? Array.from({ length: 7 }, (_, index) => {
        const date = new Date(currentDate);

        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - (6 - index));

        const dateKey = [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-");

        const gross = paidOrders.reduce((total, order) => {
          const orderDate = new Date(order.createdAt);

          if (Number.isNaN(orderDate.getTime())) {
            return total;
          }

          const orderDateKey = [
            orderDate.getFullYear(),
            String(orderDate.getMonth() + 1).padStart(2, "0"),
            String(orderDate.getDate()).padStart(2, "0"),
          ].join("-");

          if (orderDateKey !== dateKey) {
            return total;
          }

          return (
            total +
            getSellerItems(order).reduce(
              (sum, item) => sum + item.price * item.quantity,
              0,
            )
          );
        }, 0);

        return {
          date: date.toLocaleDateString("en-US", {
            weekday: "short",
          }),
          revenue: gross * SELLER_SHARE,
        };
      })
    : [];

  // Top-selling products from all historical paid orders.
  const topSellingProducts = products
    .map((product) => {
      const sales = paidOrders.reduce((total, order) => {
        const productSales = (order.items || [])
          .filter(
            (item) => String(item.productId) === String(product._id),
          )
          .reduce((sum, item) => sum + item.quantity, 0);

        return total + productSales;
      }, 0);

      return {
        id: product._id,
        title: product.title,
        sales,
      };
    })
    .filter((product) => product.sales > 0)
    .sort((a, b) => b.sales - a.sales)
    .slice(0, 5);

  const maxProductSales = Math.max(
    1,
    ...topSellingProducts.map((product) => product.sales),
  );

  // Product category distribution.
  const categoryCounts = products.reduce<Record<string, number>>(
    (counts, product) => {
      const category = product.category?.trim() || "Uncategorized";
      counts[category] = (counts[category] || 0) + 1;
      return counts;
    },
    {},
  );

  const categoryData = Object.entries(categoryCounts)
    .map(([name, count]) => ({
      name,
      count,
      percentage:
        products.length > 0 ? (count / products.length) * 100 : 0,
    }))
    .sort((a, b) => b.count - a.count);

  const categoryColors = [
    "#A58B65",
    "#6D7B68",
    "#B78C83",
    "#8A91A5",
    "#C6AD83",
    "#737373",
    "#B5A5C8",
  ];

  let categoryGradientPosition = 0;

  const categoryGradient =
    categoryData.length > 0
      ? `conic-gradient(${categoryData
          .map((item, index) => {
            const start = categoryGradientPosition;
            categoryGradientPosition += item.percentage;

            return `${categoryColors[index % categoryColors.length]} ${start}% ${categoryGradientPosition}%`;
          })
          .join(", ")})`
      : "#E7E0D4";

  // Payment breakdown.
  const paymentBreakdown = [
    {
      label: "Paid",
      count: paidOrders.length,
      dot: "bg-green-500",
    },
    {
      label: "Pending",
      count: pendingOrders.length,
      dot: "bg-amber-500",
    },
    {
      label: "Failed",
      count: failedOrders.length,
      dot: "bg-red-500",
    },
    {
      label: "Refunded",
      count: refundedOrders.length,
      dot: "bg-gray-400",
    },
  ];

  const maxRevenue = Math.max(
    1,
    ...revenueChartData.map((item) => item.revenue),
  );

  const chartPoints = revenueChartData
    .map((item, index) => {
      const x = 35 + index * (490 / 6);
      const y = 155 - (item.revenue / maxRevenue) * 115;

      return `${x},${y}`;
    })
    .join(" ");

  const chartAreaPoints = chartPoints
    ? `35,175 ${chartPoints} 525,175`
    : "35,175 525,175";

  const stats = [
    {
      label: "Your Revenue",
      value: formatCurrency(sellerRevenue),
      description: "90% share of all paid product sales",
      icon: CircleDollarSign,
    },
    {
      label: "Total Sales",
      value: totalSales.toString(),
      description: "Units sold from all paid orders",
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

              <ProfileAvatar size={40} className="border border-border" />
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

            {/* Store performance */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Store Performance
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Your actual product and complete paid-order activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:shadow-lg"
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
                      Calculated from all your historical paid product items.
                    </p>
                  </div>

                  <span className="rounded-full bg-cream px-3 py-1.5 text-[10px] font-semibold text-muted">
                    All-time records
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
                  All historical paid orders are included. Pending, failed,
                  and refunded orders are excluded from revenue.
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
                    Your earnings and sales statistics are calculated using
                    your complete order history.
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

            {/* Growth */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">Monthly Sales Growth</p>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                    <TrendingUp size={19} />
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <h3 className="font-serif text-3xl font-bold text-charcoal">
                    {loading ? "—" : growthLabel}
                  </h3>

                  {!loading && growthPercentage !== null &&
                    (growthIsPositive ? (
                      <ArrowUpRight size={19} className="text-green-600" />
                    ) : (
                      <ArrowDownRight size={19} className="text-red-600" />
                    ))}
                </div>

                <p className="mt-2 text-[11px] text-muted">
                  Current month compared with previous month revenue.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">Paid Orders</p>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                    <ShoppingBag size={19} />
                  </div>
                </div>

                <h3 className="mt-4 font-serif text-3xl font-bold text-charcoal">
                  {loading ? "—" : totalPaidOrders}
                </h3>
                <p className="mt-2 text-[11px] text-muted">
                  All-time paid orders containing your products.
                </p>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs text-muted">Product Status</p>
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                    <CheckCircle2 size={19} />
                  </div>
                </div>

                <h3 className="mt-4 font-serif text-3xl font-bold text-charcoal">
                  {loading ? "—" : approvedProducts.length}
                </h3>
                <p className="mt-2 text-[11px] text-muted">
                  {pendingProducts.length} pending · {rejectedProducts.length}{" "}
                  rejected
                </p>
              </div>
            </section>

            {/* Analytics */}
            <section className="space-y-5">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                <div>
                  <div className="flex items-center gap-2">
                    <BarChart3 size={19} className="text-gold" />
                    <h2 className="font-serif text-xl font-bold text-charcoal">
                      Store Analytics
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Insights calculated from your complete order history.
                  </p>
                </div>

                <span className="w-fit rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold text-muted">
                  <CalendarDays size={12} className="mr-1 inline" />
                  Historical data
                </span>
              </div>

              {/* Seven day revenue and top products */}
              <div className="grid gap-5 xl:grid-cols-3">
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6 xl:col-span-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted">
                        Revenue Trend
                      </p>
                      <h3 className="mt-2 font-serif text-2xl font-bold text-charcoal">
                        {formatCurrency(
                          revenueChartData.reduce(
                            (sum, item) => sum + item.revenue,
                            0,
                          ),
                        )}
                      </h3>
                      <p className="mt-1 text-[10px] text-muted">
                        Seller earnings during the last seven days
                      </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                      <TrendingUp size={19} />
                    </div>
                  </div>

                  {loading || !currentDate ? (
                    <div className="mt-7 flex h-48 items-center justify-center">
                      <Loader2 className="animate-spin text-gold" size={24} />
                    </div>
                  ) : (
                    <div className="mt-7">
                      <svg
                        viewBox="0 0 560 190"
                        className="h-auto w-full overflow-visible"
                        role="img"
                        aria-label="Revenue trend for the last seven days"
                      >
                        <defs>
                          <linearGradient
                            id="revenueGradient"
                            x1="0"
                            x2="0"
                            y1="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#A58B65"
                              stopOpacity="0.25"
                            />
                            <stop
                              offset="100%"
                              stopColor="#A58B65"
                              stopOpacity="0"
                            />
                          </linearGradient>
                        </defs>

                        {[40, 80, 120, 160].map((y) => (
                          <line
                            key={y}
                            x1="25"
                            y1={y}
                            x2="540"
                            y2={y}
                            stroke="#E7E0D4"
                            strokeDasharray="4 5"
                          />
                        ))}

                        <polygon
                          points={chartAreaPoints}
                          fill="url(#revenueGradient)"
                        />

                        <polyline
                          points={chartPoints}
                          fill="none"
                          stroke="#A58B65"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />

                        {revenueChartData.map((item, index) => {
                          const x = 35 + index * (490 / 6);
                          const y =
                            155 - (item.revenue / maxRevenue) * 115;

                          return (
                            <circle
                              key={`${item.date}-${index}`}
                              cx={x}
                              cy={y}
                              r="4.5"
                              fill="#FFFFFF"
                              stroke="#A58B65"
                              strokeWidth="3"
                            />
                          );
                        })}
                      </svg>

                      <div className="mt-2 grid grid-cols-7">
                        {revenueChartData.map((item, index) => (
                          <div
                            key={`${item.date}-${index}`}
                            className="text-center text-[10px] text-muted"
                          >
                            {item.date}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Top products */}
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted">
                        Product Performance
                      </p>
                      <h3 className="mt-2 font-serif text-xl font-bold text-charcoal">
                        Top Sellers
                      </h3>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                      <Package size={19} />
                    </div>
                  </div>

                  {loading ? (
                    <div className="flex h-48 items-center justify-center">
                      <Loader2 className="animate-spin text-gold" size={24} />
                    </div>
                  ) : topSellingProducts.length === 0 ? (
                    <div className="py-12 text-center">
                      <Package size={25} className="mx-auto text-gold" />
                      <p className="mt-3 text-xs text-muted">
                        No product sales yet.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-7 space-y-6">
                      {topSellingProducts.map((product, index) => (
                        <div key={product.id}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cream text-[10px] font-bold text-gold">
                                {index + 1}
                              </span>
                              <span className="truncate text-xs font-semibold text-charcoal">
                                {product.title}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs font-bold text-charcoal">
                              {product.sales}
                            </span>
                          </div>

                          <div className="h-2 overflow-hidden rounded-full bg-cream">
                            <div
                              className="h-full rounded-full bg-gold transition-all duration-700"
                              style={{
                                width: `${(product.sales / maxProductSales) * 100}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <p className="mt-5 text-[10px] text-muted">
                    Units sold across all historical paid orders.
                  </p>
                </div>
              </div>

              {/* Monthly revenue chart */}
              <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <h3 className="font-serif text-lg font-bold text-charcoal">
                      Monthly Revenue
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      Your earnings over the last six calendar months.
                    </p>
                  </div>
                  <span className="rounded-full bg-cream px-3 py-1.5 text-[10px] font-semibold text-muted">
                    90% seller share
                  </span>
                </div>

                {loading || !currentDate ? (
                  <div className="flex h-48 items-center justify-center">
                    <Loader2 className="animate-spin text-gold" size={24} />
                  </div>
                ) : (
                  <div className="mt-7 grid h-52 grid-cols-6 items-end gap-3 sm:gap-6">
                    {monthlyRevenueData.map((item) => (
                      <div
                        key={item.key}
                        className="flex h-full flex-col items-center justify-end gap-2"
                      >
                        <span className="text-center text-[9px] font-semibold text-charcoal sm:text-[10px]">
                          {item.revenue > 0
                            ? formatCurrency(item.revenue)
                            : "—"}
                        </span>

                        <div className="flex h-36 w-full items-end justify-center rounded-t-lg bg-cream">
                          <div
                            className="w-full max-w-12 rounded-t-lg bg-gold transition-all duration-700"
                            style={{
                              height: `${Math.max(
                                item.revenue > 0
                                  ? 5
                                  : 0,
                                (item.revenue / monthlyMaxRevenue) * 100,
                              )}%`,
                            }}
                            title={`${item.month}: ${formatCurrency(item.revenue)}`}
                          />
                        </div>

                        <span className="text-[10px] font-medium text-muted">
                          {item.month}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Category donut chart */}
              <div className="grid gap-5 xl:grid-cols-2">
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center gap-2">
                    <PieChart size={19} className="text-gold" />
                    <h3 className="font-serif text-lg font-bold text-charcoal">
                      Product Category Distribution
                    </h3>
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    How your product inventory is distributed by category.
                  </p>

                  {loading ? (
                    <div className="flex h-56 items-center justify-center">
                      <Loader2 className="animate-spin text-gold" size={24} />
                    </div>
                  ) : categoryData.length === 0 ? (
                    <div className="py-14 text-center">
                      <Package size={28} className="mx-auto text-gold" />
                      <p className="mt-3 text-xs text-muted">
                        Add products to see category distribution.
                      </p>
                    </div>
                  ) : (
                    <div className="mt-7 flex flex-col items-center gap-7 sm:flex-row">
                      <div
                        className="relative h-44 w-44 shrink-0 rounded-full"
                        style={{ background: categoryGradient }}
                        role="img"
                        aria-label="Product category distribution donut chart"
                      >
                        <div className="absolute inset-7 flex flex-col items-center justify-center rounded-full bg-surface">
                          <span className="font-serif text-3xl font-bold text-charcoal">
                            {products.length}
                          </span>
                          <span className="text-[10px] text-muted">
                            Products
                          </span>
                        </div>
                      </div>

                      <div className="w-full space-y-3">
                        {categoryData.map((item, index) => (
                          <div
                            key={item.name}
                            className="flex items-center justify-between gap-3"
                          >
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-3 w-3 shrink-0 rounded-full"
                                style={{
                                  backgroundColor:
                                    categoryColors[
                                      index % categoryColors.length
                                    ],
                                }}
                              />
                              <span className="truncate text-xs text-charcoal">
                                {item.name}
                              </span>
                            </div>
                            <span className="shrink-0 text-xs font-semibold text-charcoal">
                              {item.count} ({item.percentage.toFixed(0)}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Payment breakdown */}
                <div className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-lg font-bold text-charcoal">
                        Order Payment Overview
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        Payment status across your historical orders.
                      </p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cream text-gold">
                      <ShoppingBag size={19} />
                    </div>
                  </div>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {paymentBreakdown.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-xl bg-cream p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted">
                            {item.label}
                          </span>
                          <span
                            className={`h-2.5 w-2.5 rounded-full ${item.dot}`}
                          />
                        </div>
                        <p className="mt-3 font-serif text-3xl font-bold text-charcoal">
                          {loading ? "—" : item.count}
                        </p>
                        <p className="mt-1 text-[10px] text-muted">
                          {item.count === 1 ? "Order" : "Orders"}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border pt-5">
                    <span className="text-xs text-muted">
                      Total orders containing your products
                    </span>
                    <span className="font-serif text-xl font-bold text-charcoal">
                      {loading ? "—" : sellerOrders.length}
                    </span>
                  </div>
                </div>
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
                    <Package size={30} className="mx-auto text-gold" />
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
                ) : sellerOrders.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <ShoppingBag size={30} className="mx-auto text-gold" />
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
                        <th className="px-5 py-4 font-semibold">
                          Order Total
                        </th>
                        <th className="px-5 py-4 font-semibold">Payment</th>
                      </tr>
                    </thead>

                    <tbody>
                      {sellerOrders.slice(0, 10).map((order) => {
                        const sellerItems = getSellerItems(order);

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

              {!loading && sellerOrders.length > 10 && (
                <p className="mt-3 text-right text-[11px] text-muted">
                  Showing latest 10 of {sellerOrders.length} orders.
                </p>
              )}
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
