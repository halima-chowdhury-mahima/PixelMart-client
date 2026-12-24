"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  Star,
  ArrowUpDown,
  Package,
  RefreshCw,
  AlertCircle,
  File,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

type Product = {
  _id: string;
  title: string;
  sellerName?: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  thumbnail: string;
  fileType?: string;
  totalSales?: number;
  averageRating?: number;
  reviewCount?: number;
  isFeatured?: boolean;
  tags?: string[];
  createdAt?: string;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
};

type ProductsResponse = {
  success: boolean;
  message?: string;
  data?: Product[];
  categories?: string[];
  fileTypes?: string[];
  pagination?: Pagination;
};

const DEFAULT_PAGINATION: Pagination = {
  page: 1,
  limit: 12,
  total: 0,
  totalPages: 0,
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "featured", label: "Featured" },
  { value: "popular", label: "Most Popular" },
  { value: "lowPrice", label: "Price: Low to High" },
  { value: "highPrice", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);

const formatFileType = (fileType: string) => {
  const normalized = fileType.trim();

  if (!normalized) return "Other";

  return normalized
    .replace(/^application\//i, "")
    .replace(/^image\//i, "")
    .replace(/^text\//i, "")
    .replace(/^audio\//i, "")
    .replace(/^video\//i, "")
    .replace(/^x-/, "")
    .replace(/[-_]/g, " ")
    .toUpperCase();
};

export default function ExplorePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [fileTypes, setFileTypes] = useState<string[]>([]);
  const [pagination, setPagination] =
    useState<Pagination>(DEFAULT_PAGINATION);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeFileType, setActiveFileType] = useState("all");
  const [sort, setSort] = useState("newest");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [minRating, setMinRating] = useState("0");

  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const priceError =
    minPrice !== "" &&
    maxPrice !== "" &&
    Number(minPrice) > Number(maxPrice)
      ? "Minimum price cannot exceed maximum price."
      : minPrice !== "" && Number(minPrice) < 0
        ? "Minimum price cannot be negative."
        : maxPrice !== "" && Number(maxPrice) < 0
          ? "Maximum price cannot be negative."
          : "";

  const fetchProducts = useCallback(
    async (signal: AbortSignal) => {
      if (priceError) {
        setProducts([]);
        setPagination(DEFAULT_PAGINATION);
        setError(priceError);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams();

        params.set("page", String(page));
        params.set("limit", "12");
        params.set("sort", sort);

        if (search.trim()) {
          params.set("search", search.trim());
        }

        if (activeCategory !== "All") {
          params.set("category", activeCategory);
        }

        if (activeFileType !== "all") {
          params.set("fileType", activeFileType);
        }

        if (minPrice !== "") {
          params.set("minPrice", minPrice);
        }

        if (maxPrice !== "") {
          params.set("maxPrice", maxPrice);
        }

        if (minRating !== "0") {
          params.set("minRating", minRating);
        }

        const response = await fetch(
          `${API_URL}/api/products?${params.toString()}`,
          {
            method: "GET",
            headers: {
              Accept: "application/json",
            },
            cache: "no-store",
            signal,
          }
        );

        const result: ProductsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to load products. Please try again."
          );
        }

        if (signal.aborted) return;

        const productList = Array.isArray(result.data)
          ? result.data
          : [];

        setProducts(productList);

        setCategories(
          Array.isArray(result.categories) ? result.categories : []
        );

        setFileTypes(
          Array.isArray(result.fileTypes) ? result.fileTypes : []
        );

        setPagination(
          result.pagination || {
            page,
            limit: 12,
            total: productList.length,
            totalPages: productList.length > 0 ? 1 : 0,
          }
        );
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        if (signal.aborted) return;

        setProducts([]);
        setPagination(DEFAULT_PAGINATION);
        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading products."
        );
      } finally {
        if (!signal.aborted) {
          setLoading(false);
        }
      }
    },
    [
      page,
      sort,
      search,
      activeCategory,
      activeFileType,
      minPrice,
      maxPrice,
      minRating,
      priceError,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();

    const timeoutId = window.setTimeout(() => {
      void fetchProducts(controller.signal);
    }, 350);

    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [fetchProducts, retryKey]);

  const resetFilters = () => {
    setSearch("");
    setActiveCategory("All");
    setActiveFileType("all");
    setSort("newest");
    setMinPrice("");
    setMaxPrice("");
    setMinRating("0");
    setPage(1);
    setError("");
  };

  const handlePageChange = (nextPage: number) => {
    if (
      nextPage < 1 ||
      nextPage > pagination.totalPages ||
      nextPage === page
    ) {
      return;
    }

    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const activeFilterCount = [
    activeCategory !== "All",
    activeFileType !== "all",
    Boolean(minPrice),
    Boolean(maxPrice),
    minRating !== "0",
  ].filter(Boolean).length;

  const pageNumbers = Array.from(
    { length: pagination.totalPages },
    (_, index) => index + 1
  ).filter(
    (number) =>
      number === 1 ||
      number === pagination.totalPages ||
      Math.abs(number - page) <= 2
  );

  return (
    <main className="min-h-screen bg-[#fffaf0] text-[#29251f]">
      {/* Hero */}
      <section className="border-b border-[#eadfc9] bg-[#fff5df]">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e8d4a8] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#98712d]">
              <ShoppingBag size={14} />
              PixelMart Marketplace
            </span>

            <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-6xl">
              Discover Digital
              <span className="block text-[#b58a3b]">
                Products & Creators
              </span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-[#776d5d] md:text-base">
              Explore useful digital products, discover independent
              creators, and find the perfect resources for your next
              project.
            </p>

            <div className="mx-auto mt-8 flex max-w-2xl items-center gap-3 rounded-2xl border border-[#e8d9bd] bg-white p-2 shadow-sm">
              <Search className="ml-3 shrink-0 text-[#a58a5b]" size={21} />

              <input
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search products, categories, tags..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-2 py-3 text-sm outline-none placeholder:text-[#a99f8e]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="rounded-lg p-2 text-[#8d806d] hover:bg-[#fff5df]"
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-8">
        <div className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#b58a3b]">
              Marketplace
            </p>

            <h2 className="text-3xl font-bold">Explore Products</h2>

            <p className="mt-2 text-sm text-[#857a69]">
              Discover digital resources from talented creators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((open) => !open)}
              aria-expanded={mobileFiltersOpen}
              className="flex items-center gap-2 rounded-xl border border-[#e5d9c3] bg-white px-4 py-3 text-sm font-semibold transition hover:border-[#b58a3b] md:hidden"
            >
              <SlidersHorizontal size={17} />
              Filters

              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#b58a3b] px-2 py-0.5 text-xs text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <label className="flex items-center gap-2 rounded-xl border border-[#e5d9c3] bg-white px-4 py-3">
              <ArrowUpDown size={16} className="text-[#a58a5b]" />

              <select
                value={sort}
                onChange={(event) => {
                  setSort(event.target.value);
                  setPage(1);
                }}
                className="max-w-[190px] bg-transparent text-sm font-medium outline-none"
                aria-label="Sort products"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-[240px_minmax(0,1fr)]">
          {/* Filters */}
          <aside
            className={`${
              mobileFiltersOpen ? "block" : "hidden"
            } h-fit rounded-2xl border border-[#e8ddca] bg-white p-5 md:block`}
          >
            <div className="mb-6 flex items-center justify-between">
              <h3 className="flex items-center gap-2 font-bold">
                <SlidersHorizontal size={18} />
                Filters
              </h3>

              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#a57b32] hover:underline"
              >
                Clear all
              </button>
            </div>

            {/* Categories */}
            <div className="border-b border-[#eee5d7] pb-6">
              <h4 className="mb-4 text-sm font-bold">Categories</h4>

              <div className="flex max-h-64 flex-col gap-2 overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setPage(1);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm transition ${
                    activeCategory === "All"
                      ? "bg-[#f8edda] font-semibold text-[#9a702d]"
                      : "text-[#776d5d] hover:bg-[#fffaf0]"
                  }`}
                >
                  All Categories
                </button>

                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => {
                      setActiveCategory(category);
                      setPage(1);
                    }}
                    className={`rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      activeCategory === category
                        ? "bg-[#f8edda] font-semibold text-[#9a702d]"
                        : "text-[#776d5d] hover:bg-[#fffaf0]"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* File Type */}
            <div className="border-b border-[#eee5d7] py-6">
              <h4 className="mb-4 flex items-center gap-2 text-sm font-bold">
                <File size={16} className="text-[#a58a5b]" />
                File Type
              </h4>

              <select
                value={activeFileType}
                onChange={(event) => {
                  setActiveFileType(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-[#e8ddca] bg-white px-3 py-3 text-sm outline-none focus:border-[#b58a3b]"
                aria-label="Filter by file type"
              >
                <option value="all">All File Types</option>

                {fileTypes.map((fileType) => (
                  <option key={fileType} value={fileType}>
                    {formatFileType(fileType)}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="border-b border-[#eee5d7] py-6">
              <h4 className="mb-4 text-sm font-bold">Price Range</h4>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label
                    htmlFor="minPrice"
                    className="mb-2 block text-xs text-[#857a69]"
                  >
                    Minimum
                  </label>

                  <input
                    id="minPrice"
                    type="number"
                    min="0"
                    value={minPrice}
                    onChange={(event) => {
                      setMinPrice(event.target.value);
                      setPage(1);
                    }}
                    placeholder="$0"
                    className="w-full rounded-lg border border-[#e8ddca] px-3 py-2.5 text-sm outline-none focus:border-[#b58a3b]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="maxPrice"
                    className="mb-2 block text-xs text-[#857a69]"
                  >
                    Maximum
                  </label>

                  <input
                    id="maxPrice"
                    type="number"
                    min="0"
                    value={maxPrice}
                    onChange={(event) => {
                      setMaxPrice(event.target.value);
                      setPage(1);
                    }}
                    placeholder="$500"
                    className="w-full rounded-lg border border-[#e8ddca] px-3 py-2.5 text-sm outline-none focus:border-[#b58a3b]"
                  />
                </div>
              </div>

              {priceError && (
                <p className="mt-3 text-xs text-red-600">{priceError}</p>
              )}
            </div>

            {/* Rating */}
            <div className="py-6">
              <h4 className="mb-4 text-sm font-bold">Minimum Rating</h4>

              <select
                value={minRating}
                onChange={(event) => {
                  setMinRating(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-[#e8ddca] bg-white px-3 py-3 text-sm outline-none focus:border-[#b58a3b]"
              >
                <option value="0">All Ratings</option>
                <option value="4">4 Stars & Above</option>
                <option value="3">3 Stars & Above</option>
                <option value="2">2 Stars & Above</option>
                <option value="1">1 Star & Above</option>
              </select>
            </div>

            <p className="text-xs leading-5 text-[#9a8d78]">
              Results are filtered using approved products in the
              marketplace.
            </p>
          </aside>

          {/* Product Results */}
          <div className="min-w-0">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#857a69]">
                {loading
                  ? "Loading products..."
                  : `Showing ${products.length} of ${pagination.total} products`}
              </p>

              <button
                type="button"
                onClick={resetFilters}
                className="flex items-center gap-2 text-xs font-semibold text-[#a57b32] hover:underline"
              >
                <RefreshCw size={13} />
                Reset filters
              </button>
            </div>

            {/* Loading */}
            {loading && (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-[#eee5d7] bg-white"
                  >
                    <div className="aspect-[4/3] animate-pulse bg-[#eee8dc]" />
                    <div className="space-y-3 p-5">
                      <div className="h-4 w-2/3 animate-pulse rounded bg-[#eee8dc]" />
                      <div className="h-3 w-full animate-pulse rounded bg-[#eee8dc]" />
                      <div className="h-5 w-1/3 animate-pulse rounded bg-[#eee8dc]" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <AlertCircle
                  className="mx-auto mb-3 text-red-500"
                  size={30}
                />

                <h3 className="font-bold text-red-800">
                  Could not load products
                </h3>

                <p className="mt-2 text-sm text-red-700">{error}</p>

                <button
                  type="button"
                  onClick={() => setRetryKey((key) => key + 1)}
                  className="mt-5 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                >
                  Try again
                </button>
              </div>
            )}

            {/* Empty */}
            {!loading && !error && products.length === 0 && (
              <div className="rounded-2xl border border-dashed border-[#dfd1b9] bg-white px-6 py-16 text-center">
                <Package
                  size={42}
                  className="mx-auto mb-4 text-[#b8a88d]"
                />

                <h3 className="text-lg font-bold">No products found</h3>

                <p className="mt-2 text-sm text-[#857a69]">
                  Try changing your search or filters.
                </p>

                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-xl bg-[#b58a3b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#98712d]"
                >
                  Clear Filters
                </button>
              </div>
            )}

            {/* Products */}
            {!loading && !error && products.length > 0 && (
              <>
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {products.map((product) => (
                    <article
                      key={product._id}
                      className="group overflow-hidden rounded-2xl border border-[#e8ddca] bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <Link
                        href={`/products/${product._id}`}
                        className="block"
                      >
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#f0e9dc]">
                          {product.thumbnail ? (
                            <img
                              src={product.thumbnail}
                              alt={product.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center">
                              <Package
                                size={45}
                                className="text-[#b8a88d]"
                              />
                            </div>
                          )}

                          {product.isFeatured && (
                            <span className="absolute left-3 top-3 rounded-full bg-[#b58a3b] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white">
                              Featured
                            </span>
                          )}

                          <span className="absolute bottom-3 left-3 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-[#776d5d]">
                            {product.category}
                          </span>
                        </div>
                      </Link>

                      <div className="p-5">
                        <div className="mb-3 flex items-center justify-between gap-2">
                          <span className="text-xs text-[#9a8d78]">
                            {product.totalSales ?? 0} sales
                          </span>

                          <div className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#a57b32]">
                            {product.reviewCount && product.reviewCount > 0 ? (
                              <>
                                <Star size={14} fill="currentColor" />
                                {(product.averageRating ?? 0).toFixed(1)}
                                <span className="font-normal text-[#9a8d78]">
                                  ({product.reviewCount})
                                </span>
                              </>
                            ) : (
                              <span className="font-normal text-[#9a8d78]">
                                No reviews yet
                              </span>
                            )}
                          </div>
                        </div>

                        <Link href={`/products/${product._id}`}>
                          <h3 className="line-clamp-1 text-lg font-bold transition group-hover:text-[#a57b32]">
                            {product.title}
                          </h3>
                        </Link>

                        {/* Seller / Store Name */}
                        <p className="mt-1 text-xs font-medium text-[#a58a5b]">
                          by{" "}
                          <span className="font-semibold text-[#8b7045]">
                            {product.sellerName?.trim() ||
                              "Independent Seller"}
                          </span>
                        </p>

                        <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-[#857a69]">
                          {product.description}
                        </p>

                        {product.tags && product.tags.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {product.tags.slice(0, 3).map((tag) => (
                              <span
                                key={tag}
                                className="rounded-md bg-[#fff5df] px-2 py-1 text-[10px] font-medium text-[#92713b]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-5 flex items-center justify-between border-t border-[#eee5d7] pt-4">
                          <div>
                            <p className="text-lg font-bold text-[#a57b32]">
                              {formatPrice(product.price)}
                            </p>

                            {product.compareAtPrice !== undefined &&
                              product.compareAtPrice > product.price && (
                                <p className="text-xs text-[#a99f8e] line-through">
                                  {formatPrice(product.compareAtPrice)}
                                </p>
                              )}
                          </div>

                          <Link
                            href={`/products/${product._id}`}
                            className="inline-flex items-center gap-2 rounded-xl bg-[#beab29] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#a57b32]"
                          >
                            View Details
                            <ShoppingBag size={14} />
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => handlePageChange(page - 1)}
                      className="flex items-center gap-2 rounded-xl border border-[#e5d9c3] bg-white px-4 py-3 text-sm font-semibold transition hover:border-[#b58a3b] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ChevronLeft size={17} />
                      Previous
                    </button>

                    {pageNumbers.map((number, index) => (
                      <span key={number} className="contents">
                        {index > 0 &&
                          number - pageNumbers[index - 1] > 1 && (
                            <span className="px-1 text-[#9a8d78]">
                              ...
                            </span>
                          )}

                        <button
                          type="button"
                          onClick={() => handlePageChange(number)}
                          aria-current={
                            page === number ? "page" : undefined
                          }
                          className={`h-11 min-w-11 rounded-xl px-3 text-sm font-semibold transition ${
                            page === number
                              ? "bg-[#b58a3b] text-white"
                              : "border border-[#e5d9c3] bg-white hover:border-[#b58a3b]"
                          }`}
                        >
                          {number}
                        </button>
                      </span>
                    ))}

                    <button
                      type="button"
                      disabled={page >= pagination.totalPages}
                      onClick={() => handlePageChange(page + 1)}
                      className="flex items-center gap-2 rounded-xl border border-[#e5d9c3] bg-white px-4 py-3 text-sm font-semibold transition hover:border-[#b58a3b] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next
                      <ChevronRight size={17} />
                    </button>
                  </div>
                )}

                <p className="mt-4 text-center text-xs text-[#9a8d78]">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}