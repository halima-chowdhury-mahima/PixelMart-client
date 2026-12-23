
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Eye,
  Loader2,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  X,
  XCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type ProductStatus = "pending" | "approved" | "rejected";

type Product = {
  _id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  thumbnail: string;
  sellerId: string;
  status: ProductStatus;
  tags?: string[];
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  createdAt: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

const statusStyles: Record<ProductStatus, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-emerald-50 text-emerald-700",
  rejected: "bg-red-50 text-red-700",
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [token, setToken] = useState("");

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    return result.data?.token ?? "";
  }, []);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const currentToken = token || await getToken();

      if (!currentToken) {
        throw new Error("Authentication token not found. Please log in again.");
      }

      if (!token) setToken(currentToken);

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (status) params.set("status", status);
      if (search.trim()) params.set("search", search.trim());

      const response = await fetch(
  `${API_URL}/api/products/admin?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load products.");
      }

      const data = Array.isArray(result.data) ? result.data : [];

      setProducts(data);
      setPagination(
        result.pagination ?? {
          page,
          limit: 10,
          total: data.length,
          totalPages: 1,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [getToken, page, search, status, token]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadProducts]);

  const moderateProduct = async (
    productId: string,
    decision: "approved" | "rejected"
  ) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${decision === "approved" ? "approve" : "reject"} this product?`
    );

    if (!confirmed) return;

    setUpdating(true);
    setError("");

    try {
      const currentToken = token || await getToken();

      const response = await fetch(
        `${API_URL}/api/products/admin/${productId}/moderate`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
          body: JSON.stringify({ status: decision }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Product moderation failed.");
      }

      setSelected(null);
      await loadProducts();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to update product."
      );
    } finally {
      setUpdating(false);
    }
  };

  const changeStatus = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <main className="min-h-screen bg-[#f8fafc] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-7">
        <div>
          <Link
            href="/dashboard/admin"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to Admin Dashboard
          </Link>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-amber-600">
                ADMINISTRATION
              </p>
              <h1 className="mt-1 text-3xl font-bold text-slate-900">
                Product Management
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Review marketplace products and manage product approval.
              </p>
            </div>

            <button
              onClick={() => void loadProducts()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        <section className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Products on this page",
              value: products.length,
              icon: Package,
            },
            {
              label: "Pending on this page",
              value: products.filter((p) => p.status === "pending").length,
              icon: Clock3,
            },
            {
              label: "Total matching products",
              value: pagination.total,
              icon: ShieldCheck,
            },
          ].map((item) => (
            <div
              key={item.label}
              className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{item.label}</p>
                <item.icon size={20} className="text-amber-600" />
              </div>
              <p className="mt-3 text-3xl font-bold text-slate-900">
                {item.value}
              </p>
            </div>
          ))}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => changeSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-amber-500"
              />
            </div>

            <select
              value={status}
              onChange={(event) => changeStatus(event.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-amber-500"
            >
              <option value="">All statuses</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          {error && (
            <div className="m-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-amber-600" size={30} />
            </div>
          ) : products.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Package size={36} className="text-slate-300" />
              <h3 className="mt-4 font-semibold text-slate-800">
                No products found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try another search term or status filter.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Category</th>
                    <th className="px-5 py-4">Price</th>
                    <th className="px-5 py-4">Sales</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-slate-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className="h-12 w-12 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-100">
                              <Package size={20} className="text-slate-400" />
                            </div>
                          )}
                          <div className="max-w-xs">
                            <p className="font-semibold text-slate-800">
                              {product.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {product._id}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.category}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 font-semibold text-slate-800">
                        ${product.price.toFixed(2)}
                      </td>
                      <td className="px-5 py-4 text-slate-600">
                        {product.totalSales ?? 0}
                      </td>
                      <td className="px-5 py-4">
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[product.status]}`}>
                          {product.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <button
                          onClick={() => setSelected(product)}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold hover:bg-slate-100"
                        >
                          <Eye size={14} />
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {Math.max(1, pagination.totalPages)}
              {" "}· {pagination.total} products
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                onClick={() =>
                  setPage((current) =>
                    Math.min(pagination.totalPages, current + 1)
                  )
                }
                disabled={page >= pagination.totalPages || loading}
                className="rounded-lg border border-slate-200 p-2 disabled:opacity-40"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase text-amber-600">
                  Product Review
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-900">
                  {selected.title}
                </h2>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X size={20} />
              </button>
            </div>

            {selected.thumbnail && (
              <img
                src={selected.thumbnail}
                alt={selected.title}
                className="mt-5 max-h-64 w-full rounded-xl object-cover"
              />
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Category</p>
                <p className="mt-1 font-semibold text-slate-800">
                  {selected.category}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Price</p>
                <p className="mt-1 font-semibold text-slate-800">
                  ${selected.price.toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Seller ID</p>
                <p className="mt-1 break-all font-semibold text-slate-800">
                  {selected.sellerId}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Current Status</p>
                <p className="mt-1 font-semibold capitalize text-slate-800">
                  {selected.status}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="font-semibold text-slate-900">Description</h3>
              <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-7 text-slate-600">
                {selected.description}
              </p>
            </div>

            {selected.tags && selected.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {selected.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {selected.status === "pending" && (
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() => void moderateProduct(selected._id, "approved")}
                  disabled={updating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {updating ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={17} />
                  )}
                  Approve Product
                </button>
                <button
                  onClick={() => void moderateProduct(selected._id, "rejected")}
                  disabled={updating}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  <XCircle size={17} />
                  Reject Product
                </button>
              </div>
            )}

            {selected.status !== "pending" && (
              <p className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                This product has already been {selected.status}.
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
