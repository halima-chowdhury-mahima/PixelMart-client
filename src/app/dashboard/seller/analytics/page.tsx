
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowUpRight,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Loader2,
  Package,
  RefreshCw,
  ShoppingBag,
  Star,
  Wallet,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const SELLER_SHARE = 0.9;
const PAGE_LIMIT = 50;

type ProductStatus = "pending" | "approved" | "rejected";

type Product = {
  _id: string;
  title: string;
  category: string;
  price: number;
  status: ProductStatus;
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt?: string;
};

type OrderItem = {
  productId: string;
  title: string;
  sellerId: string;
  price: number;
  quantity: number;
};

type SellerOrder = {
  _id: string;
  items: OrderItem[];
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
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type MonthlyData = {
  label: string;
  revenue: number;
  sales: number;
};

type TopProduct = {
  productId: string;
  title: string;
  quantity: number;
  gross: number;
  earnings: number;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount || 0);

const formatNumber = (value: number) =>
  new Intl.NumberFormat("en-US").format(value || 0);

const formatDate = (date: string) => {
  if (!date) return "Unavailable";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Unavailable";

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

function getSellerItems(order: SellerOrder, sellerId: string) {
  return (order.items || []).filter(
    (item) => item.sellerId === sellerId
  );
}

function getGross(items: OrderItem[]) {
  return items.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );
}

function getEarnings(items: OrderItem[]) {
  return Number((getGross(items) * SELLER_SHARE).toFixed(2));
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
}

function getMonthLabel(date: Date) {
  return date.toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
}

export default function SellerAnalyticsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<SellerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [sellerId, setSellerId] = useState("");

  const loadAnalytics = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const payloadPart = token.split(".")[1];

      if (!payloadPart) {
        throw new Error("Invalid authentication token.");
      }

      const normalizedPayload = payloadPart
        .replace(/-/g, "+")
        .replace(/_/g, "/");

      const payload = JSON.parse(
        window.atob(normalizedPayload)
      ) as {
        sub?: string;
        id?: string;
      };

      const currentSellerId = payload.sub || payload.id;

      if (!currentSellerId) {
        throw new Error("Could not identify the current seller.");
      }

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [productResponse, firstOrderResponse] = await Promise.all([
        fetch(`${API_URL}/api/products/seller/mine`, {
          headers,
          cache: "no-store",
        }),
        fetch(
          `${API_URL}/api/orders/seller/mine?page=1&limit=${PAGE_LIMIT}`,
          {
            headers,
            cache: "no-store",
          }
        ),
      ]);

      if (
        productResponse.status === 401 ||
        firstOrderResponse.status === 401
      ) {
        window.location.href = "/login";
        return;
      }

      const productResult =
        (await productResponse.json()) as ApiResponse<Product[]>;

      const firstOrderResult =
        (await firstOrderResponse.json()) as ApiResponse<SellerOrder[]>;

      if (!productResponse.ok || !productResult.success) {
        throw new Error(
          productResult.message || "Failed to load seller products."
        );
      }

      if (!firstOrderResponse.ok || !firstOrderResult.success) {
        throw new Error(
          firstOrderResult.message || "Failed to load seller orders."
        );
      }

      const allOrders = Array.isArray(firstOrderResult.data)
        ? [...firstOrderResult.data]
        : [];

      const totalPages = Math.max(
        1,
        firstOrderResult.pagination?.totalPages || 1
      );

      // Fetch every remaining page so analytics use the full order history.
      for (let page = 2; page <= totalPages; page += 1) {
        const response = await fetch(
          `${API_URL}/api/orders/seller/mine?page=${page}&limit=${PAGE_LIMIT}`,
          {
            headers,
            cache: "no-store",
          }
        );

        if (response.status === 401) {
          window.location.href = "/login";
          return;
        }

        const result =
          (await response.json()) as ApiResponse<SellerOrder[]>;

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || `Failed to load order page ${page}.`
          );
        }

        if (Array.isArray(result.data)) {
          allOrders.push(...result.data);
        }
      }

      setSellerId(currentSellerId);
      setProducts(
        Array.isArray(productResult.data) ? productResult.data : []
      );
      setOrders(allOrders);
      setLastUpdated(new Date().toLocaleString());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAnalytics();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  const analytics = useMemo(() => {
    const paidOrders = orders.filter(
      (order) => order.paymentStatus === "paid"
    );

    const pendingOrders = orders.filter(
      (order) => order.paymentStatus === "pending"
    );

    const failedOrders = orders.filter(
      (order) =>
        order.paymentStatus === "failed" ||
        order.paymentStatus === "refunded"
    );

    const grossSales = paidOrders.reduce((total, order) => {
      return total + getGross(getSellerItems(order, sellerId));
    }, 0);

    const earnings = Number(
      (grossSales * SELLER_SHARE).toFixed(2)
    );

    const platformFees = Number(
      (grossSales * 0.1).toFixed(2)
    );

    const itemsSold = paidOrders.reduce((total, order) => {
      const items = getSellerItems(order, sellerId);

      return (
        total +
        items.reduce((quantity, item) => quantity + item.quantity, 0)
      );
    }, 0);

    const monthlyData: MonthlyData[] = [];

const now = new Date(2026, 11, 22);
    for (let index = 5; index >= 0; index -= 1) {
      const monthDate = new Date(
        now.getFullYear(),
        now.getMonth() - index,
        1
      );

      const key = getMonthKey(monthDate);

      const monthOrders = paidOrders.filter((order) => {
        const date = new Date(order.createdAt);

        return (
          !Number.isNaN(date.getTime()) &&
          getMonthKey(date) === key
        );
      });

      const monthGross = monthOrders.reduce((total, order) => {
        return total + getGross(getSellerItems(order, sellerId));
      }, 0);

      const monthQuantity = monthOrders.reduce((total, order) => {
        const items = getSellerItems(order, sellerId);

        return (
          total +
          items.reduce((quantity, item) => quantity + item.quantity, 0)
        );
      }, 0);

      monthlyData.push({
        label: getMonthLabel(monthDate),
        revenue: Number((monthGross * SELLER_SHARE).toFixed(2)),
        sales: monthQuantity,
      });
    }

    const productMap = new Map<string, TopProduct>();

    for (const order of paidOrders) {
      const items = getSellerItems(order, sellerId);

      for (const item of items) {
        const existing = productMap.get(item.productId);

        const quantity = item.quantity;
        const gross = item.price * quantity;

        if (existing) {
          existing.quantity += quantity;
          existing.gross += gross;
          existing.earnings = Number(
            (existing.gross * SELLER_SHARE).toFixed(2)
          );
        } else {
          productMap.set(item.productId, {
            productId: item.productId,
            title: item.title,
            quantity,
            gross,
            earnings: Number((gross * SELLER_SHARE).toFixed(2)),
          });
        }
      }
    }

    const topProducts = Array.from(productMap.values())
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 5);

    const totalReviews = products.reduce(
      (total, product) => total + (product.reviewCount || 0),
      0
    );

    const weightedRating = products.reduce(
      (total, product) =>
        total +
        (product.averageRating || 0) *
          (product.reviewCount || 0),
      0
    );

    const averageRating =
      totalReviews > 0
        ? weightedRating / totalReviews
        : 0;

    const approvedProducts = products.filter(
      (product) => product.status === "approved"
    ).length;

    const pendingProducts = products.filter(
      (product) => product.status === "pending"
    ).length;

    const rejectedProducts = products.filter(
      (product) => product.status === "rejected"
    ).length;

    const completedOrders = orders.filter(
      (order) => order.status === "completed"
    ).length;

    const maxMonthlyRevenue = Math.max(
      ...monthlyData.map((item) => item.revenue),
      1
    );

    return {
      grossSales,
      earnings,
      platformFees,
      itemsSold,
      paidOrders: paidOrders.length,
      pendingOrders: pendingOrders.length,
      failedOrders: failedOrders.length,
      monthlyData,
      topProducts,
      totalReviews,
      averageRating,
      approvedProducts,
      pendingProducts,
      rejectedProducts,
      completedOrders,
      maxMonthlyRevenue,
    };
  }, [orders, products, sellerId]);

  const hasSales = analytics.paidOrders > 0;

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
              Store Analytics
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Understand your sales, earnings, and product performance.
            </p>

            {lastUpdated && (
              <p className="mt-2 text-xs text-slate-400">
                Last updated: {lastUpdated}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#eadcb9] bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-[#fff5d5] disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Analytics
          </button>
        </header>

        {error && (
          <div className="mb-6 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={19} />
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex min-h-96 flex-col items-center justify-center">
            <Loader2
              size={36}
              className="animate-spin text-[#c49b3c]"
            />
            <p className="mt-4 text-sm text-slate-500">
              Loading your complete store analytics...
            </p>
          </div>
        ) : (
          <>
            <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Total Gross Sales
                  </span>
                  <ShoppingBag
                    size={21}
                    className="text-[#b68b30]"
                  />
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {formatCurrency(analytics.grossSales)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Successful payments only
                </p>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Your Net Earnings
                  </span>
                  <Wallet
                    size={21}
                    className="text-emerald-600"
                  />
                </div>
                <p className="text-3xl font-bold text-emerald-700">
                  {formatCurrency(analytics.earnings)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  After 10% platform fee
                </p>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Products Sold
                  </span>
                  <Package
                    size={21}
                    className="text-blue-600"
                  />
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {formatNumber(analytics.itemsSold)}
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Units in paid orders
                </p>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    Average Rating
                  </span>
                  <Star
                    size={21}
                    className="text-amber-500"
                  />
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {analytics.averageRating.toFixed(1)}
                  <span className="ml-1 text-base font-medium text-slate-400">
                    / 5
                  </span>
                </p>
                <p className="mt-2 text-xs text-slate-400">
                  Based on {analytics.totalReviews} reviews
                </p>
              </div>
            </section>

            <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <p className="text-sm text-slate-500">
                  Paid Orders
                </p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  {analytics.paidOrders}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-600">
                  <CheckCircle2 size={14} />
                  Successful payments
                </div>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <p className="text-sm text-slate-500">
                  Pending Payments
                </p>
                <p className="mt-2 text-2xl font-bold text-amber-700">
                  {analytics.pendingOrders}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-amber-600">
                  <Clock3 size={14} />
                  Awaiting payment
                </div>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <p className="text-sm text-slate-500">
                  Completed Orders
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {analytics.completedOrders}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
                  <CheckCircle2 size={14} />
                  Completed order status
                </div>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5">
                <p className="text-sm text-slate-500">
                  Failed / Refunded
                </p>
                <p className="mt-2 text-2xl font-bold text-red-600">
                  {analytics.failedOrders}
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-red-500">
                  <XCircle size={14} />
                  Not counted as earnings
                </div>
              </div>
            </section>

            <section className="mb-8 grid gap-6 lg:grid-cols-[1.5fr_1fr]">
              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5 sm:p-6">
                <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Earnings Overview
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Your monthly net earnings over the last six months.
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#fff5d5] p-3 text-[#a77d25]">
                    <BarChart3 size={22} />
                  </div>
                </div>

                {hasSales ? (
                  <div className="space-y-5">
                    {analytics.monthlyData.map((month) => {
                      const percentage =
                        (month.revenue /
                          analytics.maxMonthlyRevenue) *
                        100;

                      return (
                        <div key={month.label}>
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <span className="text-sm font-semibold text-slate-600">
                              {month.label}
                            </span>
                            <span className="text-sm font-bold text-slate-800">
                              {formatCurrency(month.revenue)}
                            </span>
                          </div>

                          <div className="h-3 overflow-hidden rounded-full bg-[#f5f0e5]">
                            <div
                              className="h-full rounded-full bg-[#c49b3c] transition-all duration-500"
                              style={{
                                width: `${percentage}%`,
                              }}
                            />
                          </div>

                          <p className="mt-1 text-xs text-slate-400">
                            {month.sales} units sold
                          </p>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex min-h-56 flex-col items-center justify-center text-center">
                    <BarChart3
                      size={36}
                      className="text-slate-300"
                    />
                    <p className="mt-4 font-semibold text-slate-700">
                      No sales data yet
                    </p>
                    <p className="mt-2 max-w-xs text-sm text-slate-400">
                      Your monthly earnings chart will appear when customers
                      purchase your approved products.
                    </p>
                  </div>
                )}
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5 sm:p-6">
                <div className="mb-7">
                  <h2 className="text-lg font-bold text-slate-900">
                    Revenue Breakdown
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    How your paid sales are distributed.
                  </p>
                </div>

                <div className="mb-6 rounded-xl bg-[#fffaf0] p-5">
                  <p className="text-sm text-slate-500">
                    Total Gross Sales
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {formatCurrency(analytics.grossSales)}
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-600">
                        Seller Earnings (90%)
                      </span>
                      <strong className="text-emerald-700">
                        {formatCurrency(analytics.earnings)}
                      </strong>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-emerald-500"
                        style={{ width: "90%" }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="font-medium text-slate-600">
                        Platform Fee (10%)
                      </span>
                      <strong className="text-slate-700">
                        {formatCurrency(analytics.platformFees)}
                      </strong>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#c49b3c]"
                        style={{ width: "10%" }}
                      />
                    </div>
                  </div>
                </div>

                <p className="mt-6 rounded-xl border border-[#eee2c6] bg-[#fffdf7] p-4 text-xs leading-5 text-slate-500">
                  PixelMart retains 10% of successful product sales.
                  Your earnings represent the remaining 90%.
                </p>
              </div>
            </section>

            <section className="mb-8 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5 sm:p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Top Selling Products
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Ranked by units sold from paid orders.
                    </p>
                  </div>
                  <Package className="text-[#b68b30]" size={22} />
                </div>

                {analytics.topProducts.length === 0 ? (
                  <div className="flex min-h-40 flex-col items-center justify-center text-center">
                    <ShoppingBag
                      size={30}
                      className="text-slate-300"
                    />
                    <p className="mt-3 text-sm font-semibold text-slate-600">
                      No product sales yet
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {analytics.topProducts.map((product, index) => (
                      <div
                        key={product.productId}
                        className="flex items-center gap-3 border-b border-slate-100 pb-4 last:border-0 last:pb-0"
                      >
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#fff5d5] text-sm font-bold text-[#a77d25]">
                          {index + 1}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-slate-800">
                            {product.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {product.quantity} units sold
                          </p>
                        </div>

                        <div className="text-right">
                          <p className="text-sm font-bold text-emerald-700">
                            {formatCurrency(product.earnings)}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            Your earnings
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <Link
                  href="/dashboard/seller/products"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#a77d25] hover:underline"
                >
                  Manage Products
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              <div className="rounded-2xl border border-[#eee2c6] bg-white p-5 sm:p-6">
                <div className="mb-6 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      Product Status
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                      Approval overview of your inventory.
                    </p>
                  </div>
                  <Package className="text-[#b68b30]" size={22} />
                </div>

                <div className="mb-6 grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-emerald-50 p-4 text-center">
                    <p className="text-2xl font-bold text-emerald-700">
                      {analytics.approvedProducts}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-emerald-700">
                      Approved
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-4 text-center">
                    <p className="text-2xl font-bold text-amber-700">
                      {analytics.pendingProducts}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-amber-700">
                      Pending
                    </p>
                  </div>

                  <div className="rounded-xl bg-red-50 p-4 text-center">
                    <p className="text-2xl font-bold text-red-700">
                      {analytics.rejectedProducts}
                    </p>
                    <p className="mt-1 text-xs font-semibold text-red-700">
                      Rejected
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <CheckCircle2
                        size={16}
                        className="text-emerald-600"
                      />
                      Approved products
                    </span>
                    <strong>{analytics.approvedProducts}</strong>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <Clock3
                        size={16}
                        className="text-amber-600"
                      />
                      Awaiting approval
                    </span>
                    <strong>{analytics.pendingProducts}</strong>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-2 text-slate-600">
                      <XCircle
                        size={16}
                        className="text-red-600"
                      />
                      Rejected products
                    </span>
                    <strong>{analytics.rejectedProducts}</strong>
                  </div>
                </div>

                <Link
                  href="/dashboard/seller/products"
                  className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#a77d25] hover:underline"
                >
                  View All Products
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </section>

            <section className="mb-8 rounded-2xl border border-[#eee2c6] bg-white p-5 sm:p-6">
              <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-900">
                  Store Performance Summary
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your overall store activity and performance.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <div>
                  <p className="text-sm text-slate-500">
                    Total Products
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {products.length}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Total Reviews
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {analytics.totalReviews}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Average Rating
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-2xl font-bold text-slate-900">
                    {analytics.averageRating.toFixed(1)}
                    <Star
                      size={18}
                      className="fill-amber-400 text-amber-400"
                    />
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Platform Fee Paid
                  </p>
                  <p className="mt-2 text-2xl font-bold text-slate-900">
                    {formatCurrency(analytics.platformFees)}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-[#eadcb9] bg-[#fff5d5] p-6 sm:p-8">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Grow Your PixelMart Store
                  </h2>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">
                    Add quality digital products, maintain strong ratings,
                    and monitor your store performance to grow your sales.
                  </p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    href="/dashboard/seller/products"
                    className="rounded-xl bg-[#c49b3c] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a77d25]"
                  >
                    Add Products
                  </Link>

                  <Link
                    href="/dashboard/seller/orders"
                    className="rounded-xl border border-[#d9bd7b] bg-white px-5 py-3 text-sm font-bold text-slate-700 transition hover:bg-[#fffaf0]"
                  >
                    View Orders
                  </Link>
                </div>
              </div>
            </section>
          </>
        )}

        <footer className="mt-8 text-center text-xs text-slate-400">
          © 2026 PixelMart. Seller Analytics.
        </footer>
      </div>
    </main>
  );
}
