
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Edit3,
  Eye,
  FileArchive,
  FileText,
  ImagePlus,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  UploadCloud,
  X,
  XCircle,
  Store,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");
const MAX_FILE_SIZE = 100 * 1024 * 1024;

const ALLOWED_FILE_TYPES = [
  "application/pdf",
  "application/zip",
  "application/x-zip-compressed",
  "application/vnd.rar",
  "application/octet-stream",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-powerpoint",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
];

type ProductStatus = "pending" | "approved" | "rejected";

type Product = {
  _id: string;
  title: string;
  sellerName?: string;
  slug?: string;
  shortDescription?: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  thumbnail?: string;
  status: ProductStatus;
  tags?: string[];
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  fileType?: string;
  fileSize?: number;
  createdAt?: string;
};

type ApiResponse<T> = {
  success?: boolean;
  message?: string;
  data?: T;
  uploadUrl?: string;
  storageKey?: string;
  url?: string;
  thumbnail?: string;
  maxFileSize?: number;
};

type ProductForm = {
  title: string;
  sellerName: string;
  shortDescription: string;
  description: string;
  category: string;
  price: string;
  compareAtPrice: string;
  thumbnail: string;
  tags: string;
};

const emptyForm: ProductForm = {
  title: "",
  sellerName: "",
  shortDescription: "",
  description: "",
  category: "",
  price: "",
  compareAtPrice: "",
  thumbnail: "",
  tags: "",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount || 0);

const formatFileSize = (bytes: number) => {
  if (!bytes) return "Unknown size";
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

const statusStyles: Record<ProductStatus, string> = {
  approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

async function readResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.message || `Request failed (${response.status}).`
    );
  }

  if (result?.success === false) {
    throw new Error(result.message || "Request failed.");
  }

  return result as ApiResponse<T>;
}

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);

  const [digitalFile, setDigitalFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);

  const [digitalFileInputKey, setDigitalFileInputKey] = useState(0);
  const [thumbnailInputKey, setThumbnailInputKey] = useState(0);

  const getToken = useCallback(async () => {
    const result = await authClient.token();
    const token = result.data?.token;

    if (result.error || !token) {
      window.location.href = "/login";
      throw new Error("Authentication required. Please sign in again.");
    }

    return token;
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getToken();

      const response = await fetch(`${API_URL}/api/products/seller/mine`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      const result = await readResponse<Product[]>(response);

      setProducts(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [getToken]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProducts();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadProducts]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const query = search.toLowerCase();

      const matchesSearch =
        product.title.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        (product.sellerName || "").toLowerCase().includes(query);

      const matchesFilter = filter === "all" || product.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [products, search, filter]);

  const resetFiles = () => {
    setDigitalFile(null);
    setThumbnailFile(null);
    setDigitalFileInputKey((value) => value + 1);
    setThumbnailInputKey((value) => value + 1);
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(emptyForm);
    resetFiles();
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);

    setForm({
      title: product.title,
      sellerName: product.sellerName || "",
      shortDescription: product.shortDescription || "",
      description: product.description,
      category: product.category,
      price: String(product.price),
      compareAtPrice: product.compareAtPrice
        ? String(product.compareAtPrice)
        : "",
      thumbnail: product.thumbnail || "",
      tags: product.tags?.join(", ") || "",
    });

    resetFiles();
    setError("");
    setSuccess("");
    setModalOpen(true);
  };

  const closeModal = () => {
    if (saving || uploading) return;

    setModalOpen(false);
    setEditingProduct(null);
    setForm(emptyForm);
    resetFiles();
    setError("");
  };

  const updateField = (field: keyof ProductForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleDigitalFileChange = (file?: File) => {
    setError("");

    if (!file) {
      setDigitalFile(null);
      return;
    }

    if (file.size <= 0) {
      setError("The selected file is empty.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Digital file must be 100 MB or smaller.");
      return;
    }

    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      setError(
        "Unsupported file type. Upload PDF, ZIP, RAR, Word, PowerPoint or Excel files."
      );
      return;
    }

    setDigitalFile(file);
  };

  const handleThumbnailChange = (file?: File) => {
    setError("");

    if (!file) {
      setThumbnailFile(null);
      return;
    }

    if (
      !["image/jpeg", "image/png", "image/webp", "image/gif"].includes(
        file.type
      )
    ) {
      setError("Thumbnail must be JPG, PNG, WebP or GIF.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Thumbnail image must be 5 MB or smaller.");
      return;
    }

    setThumbnailFile(file);
  };

  const uploadThumbnail = async (token: string): Promise<string> => {
    if (!thumbnailFile) {
      if (!form.thumbnail.trim()) {
        throw new Error("Please upload a thumbnail image.");
      }

      return form.thumbnail.trim();
    }

    const formData = new FormData();
    formData.append("image", thumbnailFile);

    const response = await fetch(`${API_URL}/api/products/upload-thumbnail`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await readResponse<{
      url?: string;
      thumbnail?: string;
    }>(response);

    const data = result.data as
      | { url?: string; thumbnail?: string }
      | undefined;

    const imageUrl =
      data?.url ||
      data?.thumbnail ||
      result.url ||
      result.thumbnail;

    if (!imageUrl) {
      throw new Error(
        "Thumbnail upload succeeded but no image URL was returned."
      );
    }

    return imageUrl;
  };

  const uploadDigitalFile = async (
    token: string,
    file: File
  ): Promise<string> => {
    setUploading(true);

    // Step 1: Ask backend for a temporary R2 upload URL.
    const urlResponse = await fetch(
      `${API_URL}/api/products/upload-digital-file`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
        }),
      }
    );

    const urlResult = await readResponse<{
      uploadUrl?: string;
      storageKey?: string;
      maxFileSize?: number;
    }>(urlResponse);

    const uploadData = urlResult.data as
      | {
          uploadUrl?: string;
          storageKey?: string;
          maxFileSize?: number;
        }
      | undefined;

    const uploadUrl = uploadData?.uploadUrl || urlResult.uploadUrl;
    const storageKey = uploadData?.storageKey || urlResult.storageKey;

    if (!uploadUrl || !storageKey) {
      throw new Error("Backend did not return a valid R2 upload URL.");
    }

    // Step 2: Upload file directly to private Cloudflare R2.
    const uploadResponse = await fetch(uploadUrl, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
      },
      body: file,
    });

    if (!uploadResponse.ok) {
      throw new Error(
        "Cloudflare R2 upload failed. Please check the bucket CORS settings and try again."
      );
    }

    // Step 3: Ask backend to verify the uploaded object.
    const confirmResponse = await fetch(
      `${API_URL}/api/products/confirm-digital-upload`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ storageKey }),
      }
    );

    await readResponse<unknown>(confirmResponse);

    return storageKey;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      if (!editingProduct && !digitalFile) {
        throw new Error("Please select the digital product file.");
      }

      if (!form.title.trim()) {
        throw new Error("Product title is required.");
      }

      if (!form.sellerName.trim()) {
        throw new Error("Seller / Store Name is required.");
      }

      if (form.sellerName.trim().length > 60) {
        throw new Error("Seller / Store Name cannot exceed 60 characters.");
      }

      if (!form.shortDescription.trim()) {
        throw new Error("Short description is required.");
      }

      if (!form.description.trim()) {
        throw new Error("Product description is required.");
      }

      if (!form.category.trim()) {
        throw new Error("Please select a product category.");
      }

      const price = Number(form.price);
      const compareAtPrice = form.compareAtPrice
        ? Number(form.compareAtPrice)
        : undefined;

      if (!Number.isFinite(price) || price < 0) {
        throw new Error("Please enter a valid product price.");
      }

      if (
        compareAtPrice !== undefined &&
        (!Number.isFinite(compareAtPrice) || compareAtPrice < 0)
      ) {
        throw new Error("Please enter a valid compare-at price.");
      }

      if (
        compareAtPrice !== undefined &&
        compareAtPrice <= price
      ) {
        throw new Error(
          "Compare-at price must be higher than the regular price."
        );
      }

      const token = await getToken();

      // Upload thumbnail first, if a new image was selected.
      const thumbnail = await uploadThumbnail(token);

      // Upload a new digital file to R2, if selected.
      let storageKey: string | undefined;

      if (digitalFile) {
        storageKey = await uploadDigitalFile(token, digitalFile);
      }

      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        sellerName: form.sellerName.trim(),
        shortDescription: form.shortDescription.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        price,
        thumbnail,
        tags: form.tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
      };

      if (compareAtPrice !== undefined) {
        payload.compareAtPrice = compareAtPrice;
      }

      if (storageKey) {
        payload.storageKey = storageKey;
      }

      const endpoint = editingProduct
        ? `${API_URL}/api/products/${editingProduct._id}`
        : `${API_URL}/api/products`;

      const response = await fetch(endpoint, {
        method: editingProduct ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      await readResponse<Product>(response);

      setSuccess(
        editingProduct
          ? "Product updated and submitted for approval."
          : "Product created and submitted for approval."
      );

      setModalOpen(false);
      setEditingProduct(null);
      setForm(emptyForm);
      resetFiles();

      await loadProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save product.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleDelete = async (product: Product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setError("");
      setSuccess("");

      if (!API_URL) {
        throw new Error("API URL is not configured.");
      }

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/products/${product._id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      await readResponse<unknown>(response);

      setProducts((previous) =>
        previous.filter((item) => item._id !== product._id)
      );

      setSuccess("Product deleted successfully.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete product.");
    } finally {
      setDeletingId(null);
    }
  };

  const approvedCount = products.filter(
    (item) => item.status === "approved"
  ).length;

  const pendingCount = products.filter(
    (item) => item.status === "pending"
  ).length;

  const rejectedCount = products.filter(
    (item) => item.status === "rejected"
  ).length;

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
              My Products
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage your digital products and track their approval status.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => void loadProducts()}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#eadcb9] bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-[#fff5d5] disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-xl bg-[#c49b3c] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#a77d25]"
            >
              <Plus size={18} />
              Add Product
            </button>
          </div>
        </header>

        {error && !modalOpen && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <XCircle size={19} />
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Products", value: products.length, icon: Package },
            { label: "Approved", value: approvedCount, icon: CheckCircle2 },
            { label: "Pending", value: pendingCount, icon: Clock3 },
            { label: "Rejected", value: rejectedCount, icon: XCircle },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#eee2c6] bg-white p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </span>
                  <Icon className="text-[#b68b30]" size={21} />
                </div>
                <p className="text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </section>

        <section className="rounded-2xl border border-[#eee2c6] bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Product Inventory
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {filteredProducts.length} products found
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search products..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[#c49b3c] sm:w-64"
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
              >
                <option value="all">All Status</option>
                <option value="approved">Approved</option>
                <option value="pending">Pending</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <Loader2 className="animate-spin text-[#c49b3c]" size={32} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-2xl bg-[#fff5d5] p-5 text-[#a77d25]">
                <ShoppingBag size={30} />
              </div>

              <h3 className="text-lg font-bold text-slate-800">
                No products found
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {products.length === 0
                  ? "You haven't added any products yet. Start by creating your first product."
                  : "Try changing your search or status filter."}
              </p>

              {products.length === 0 && (
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="mt-5 rounded-xl bg-[#c49b3c] px-5 py-3 text-sm font-bold text-white hover:bg-[#a77d25]"
                >
                  Add Your First Product
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wider text-slate-400">
                    <th className="px-3 py-4 font-semibold">Product</th>
                    <th className="px-3 py-4 font-semibold">Category</th>
                    <th className="px-3 py-4 font-semibold">Price</th>
                    <th className="px-3 py-4 font-semibold">Sales</th>
                    <th className="px-3 py-4 font-semibold">Status</th>
                    <th className="px-3 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="border-b border-slate-50 transition hover:bg-[#fffdf7]"
                    >
                      <td className="px-3 py-4">
                        <div className="flex items-center gap-3">
                          {product.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              className="h-12 w-14 rounded-lg border border-slate-100 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-14 items-center justify-center rounded-lg bg-[#fff5d5] text-[#a77d25]">
                              <Package size={20} />
                            </div>
                          )}

                          <div className="max-w-56">
                            <p className="truncate text-sm font-bold text-slate-800">
                              {product.title}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              {product.sellerName || "Store name not set"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              ID: {product._id.slice(-8)}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {product.category}
                      </td>

                      <td className="px-3 py-4 text-sm font-bold text-slate-800">
                        {formatCurrency(product.price)}
                      </td>

                      <td className="px-3 py-4 text-sm text-slate-600">
                        {product.totalSales || 0}
                      </td>

                      <td className="px-3 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[product.status]}`}
                        >
                          {product.status}
                        </span>
                      </td>

                      <td className="px-3 py-4">
                        <div className="flex justify-end gap-2">
                          {product.status === "approved" && (
                            <Link
                              href={`/products/${product._id}`}
                              title="View product"
                              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                            >
                              <Eye size={16} />
                            </Link>
                          )}

                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg border border-[#eadcb9] p-2 text-[#a77d25] hover:bg-[#fff5d5]"
                          >
                            <Edit3 size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleDelete(product)}
                            disabled={deletingId === product._id}
                            title="Delete product"
                            className="rounded-lg border border-red-100 p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                          >
                            {deletingId === product._id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
            <div className="my-6 max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
              <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-100 bg-white px-6 py-5">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Complete the product information below.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving || uploading}
                  className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5 p-6">
                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <XCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Product Title *
                  </label>
                  <input
                    required
                    maxLength={150}
                    value={form.title}
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    placeholder="e.g. Modern Portfolio Website Template"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  />
                </div>

                {/* Seller / Store Name */}
                <div>
                  <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <Store size={16} className="text-[#a77d25]" />
                    Seller / Store Name *
                  </label>
                  <input
                    required
                    maxLength={60}
                    value={form.sellerName}
                    onChange={(event) =>
                      updateField("sellerName", event.target.value)
                    }
                    placeholder="e.g. Mahima Digital Studio"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    This name will appear publicly on your product listing. Maximum 60 characters.
                  </p>
                  <p className="mt-1 text-right text-xs text-slate-400">
                    {form.sellerName.length}/60
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Category *
                  </label>
                  <select
                    required
                    value={form.category}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  >
                    <option value="">Select a category</option>
                    <option value="Website Templates">Website Templates</option>
                    <option value="UI Templates">UI Templates</option>
                    <option value="Graphics & Design">Graphics & Design</option>
                    <option value="Fonts & Typography">Fonts & Typography</option>
                    <option value="Presentation Templates">Presentation Templates</option>
                    <option value="Ebooks & Guides">Ebooks & Guides</option>
                    <option value="Software & Code">Software & Code</option>
                    <option value="Audio & Music">Audio & Music</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Short Description *
                  </label>
                  <input
                    required
                    maxLength={250}
                    value={form.shortDescription}
                    onChange={(event) =>
                      updateField("shortDescription", event.target.value)
                    }
                    placeholder="A short summary of your product (max 250 characters)"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    {form.shortDescription.length}/250 characters
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Price (USD) *
                    </label>
                    <input
                      required
                      min="0"
                      step="0.01"
                      type="number"
                      value={form.price}
                      onChange={(event) =>
                        updateField("price", event.target.value)
                      }
                      placeholder="29.99"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                      Compare-at Price (USD)
                    </label>
                    <input
                      min="0"
                      step="0.01"
                      type="number"
                      value={form.compareAtPrice}
                      onChange={(event) =>
                        updateField("compareAtPrice", event.target.value)
                      }
                      placeholder="39.99"
                      className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Description *
                  </label>
                  <textarea
                    required
                    rows={5}
                    maxLength={5000}
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    placeholder="Describe your digital product, its features and what buyers will receive..."
                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  />
                </div>

                <div className="rounded-xl border border-slate-200 p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <ImagePlus size={19} className="text-[#a77d25]" />
                    <label className="text-sm font-semibold text-slate-700">
                      Thumbnail Image *
                    </label>
                  </div>

                  {form.thumbnail && !thumbnailFile && (
                    <div className="mb-3 flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={form.thumbnail}
                        alt="Current thumbnail"
                        className="h-16 w-20 rounded-lg border object-cover"
                      />
                      <span className="text-xs text-slate-500">
                        Current thumbnail
                      </span>
                    </div>
                  )}

                  <input
                    key={thumbnailInputKey}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={(event) =>
                      handleThumbnailChange(event.target.files?.[0])
                    }
                    className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-[#fff5d5] file:px-4 file:py-2 file:font-semibold file:text-[#8e681c] hover:file:bg-[#f9e9b9]"
                  />

                  <p className="mt-2 text-xs text-slate-400">
                    JPG, PNG, WebP or GIF. Maximum 5 MB. Uploaded to ImgBB.
                  </p>

                  {thumbnailFile && (
                    <p className="mt-2 text-xs font-medium text-emerald-700">
                      Selected: {thumbnailFile.name}
                    </p>
                  )}
                </div>

                <div className="rounded-xl border border-[#eadcb9] bg-[#fffdf7] p-4">
                  <div className="mb-3 flex items-center gap-2">
                    <FileArchive size={19} className="text-[#a77d25]" />
                    <label className="text-sm font-semibold text-slate-700">
                      Digital Product File {!editingProduct && "*"}
                    </label>
                  </div>

                  {editingProduct && (
                    <p className="mb-3 text-xs text-slate-500">
                      Leave this empty to keep the existing file. Selecting a
                      new file will replace it.
                    </p>
                  )}

                  <input
                    key={digitalFileInputKey}
                    type="file"
                    accept=".pdf,.zip,.rar,.doc,.docx,.ppt,.pptx,.xls,.xlsx"
                    required={!editingProduct}
                    onChange={(event) =>
                      handleDigitalFileChange(event.target.files?.[0])
                    }
                    className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:font-semibold file:text-[#8e681c] file:ring-1 file:ring-[#eadcb9] hover:file:bg-[#fff5d5]"
                  />

                  <div className="mt-3 flex items-start gap-2 text-xs text-slate-500">
                    <UploadCloud size={16} className="mt-0.5 shrink-0" />
                    <p>
                      PDF, ZIP, RAR, Word, PowerPoint or Excel. Maximum 100 MB.
                      The file is uploaded privately to Cloudflare R2.
                    </p>
                  </div>

                  {digitalFile && (
                    <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-xs text-emerald-700">
                      <FileText size={16} />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {digitalFile.name}
                      </span>
                      <span className="shrink-0">
                        {formatFileSize(digitalFile.size)}
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Tags
                  </label>
                  <input
                    value={form.tags}
                    onChange={(event) =>
                      updateField("tags", event.target.value)
                    }
                    placeholder="react, website, template"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#c49b3c]"
                  />
                  <p className="mt-1 text-xs text-slate-400">
                    Separate multiple tags with commas.
                  </p>
                </div>

                {(saving || uploading) && (
                  <div className="rounded-xl bg-[#fff5d5] p-3 text-sm text-[#8e681c]">
                    {uploading
                      ? "Uploading and verifying your private digital file..."
                      : "Saving product information..."}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={saving || uploading}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={saving || uploading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#c49b3c] px-6 py-3 text-sm font-bold text-white hover:bg-[#a77d25] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving || uploading ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        {uploading ? "Uploading..." : "Saving..."}
                      </>
                    ) : (
                      <>
                        <Plus size={17} />
                        {editingProduct ? "Update Product" : "Create Product"}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
