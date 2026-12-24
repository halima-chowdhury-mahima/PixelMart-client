
"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import {
  Search,
  Star,
  Trash2,
  RefreshCw,
  MessageSquare,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface Review {
  _id: string;
  productId: string;
  buyerId: string;
  orderId: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt: string;
  product?: {
    title: string;
    thumbnail: string;
  };
}


interface ReviewsResponse {
  success: boolean;
  reviews: Review[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  ratingStats?: {
    _id: number;
    count: number;
  }[];
  stats?: {
    total: number;
    verified: number;
    averageRating: number;
    ratingCounts: {
      rating: number;
      count: number;
    }[];
  };
  message?: string;
}


async function readApiResponse(response: Response) {
  const text = await response.text();

  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Server returned a non-JSON response. Status: ${response.status}. URL: ${response.url}`
    );
  }
}

async function getAuthToken(): Promise<string> {
  const result = await authClient.token();
  const token = result.data?.token;

  if (!token) {
    throw new Error("Authentication token not found. Please log in again.");
  }

  return token;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState("");
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [rating, setRating] = useState("all");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [ratingStats, setRatingStats] = useState<
    { _id: number; count: number }[]
  >([]);

  const loadReviews = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const token = await getAuthToken();

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
        search,
      });

      if (rating !== "all") {
        params.set("rating", rating);
      }

      // Correct backend endpoint
      const response = await fetch(
        `${API_URL}/api/admin/reviews?${params.toString()}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
          cache: "no-store",
        }
      );

      const data: ReviewsResponse = await readApiResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to load reviews.");
      }

      setReviews(data.reviews || []);
      setTotal(data.pagination?.total || 0);
      setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
      setRatingStats(data.ratingStats || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [page, rating, search]);

  // Schedule the initial load and subsequent filter/page changes.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadReviews();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadReviews]);

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this review?"
    );

    if (!confirmed) return;

    setDeleting(id);

    try {
      const token = await getAuthToken();

      // Correct backend delete endpoint
      const response = await fetch(
        `${API_URL}/api/admin/reviews/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        }
      );

      const data = await readApiResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Could not delete review.");
      }

      if (reviews.length === 1 && page > 1) {
        setPage((current) => current - 1);
      } else {
        await loadReviews();
      }
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : "Delete failed."
      );
    } finally {
      setDeleting("");
    }
  };

  const totalRatings = ratingStats.reduce(
    (sum, item) => sum + item.count,
    0
  );

  const averageRating =
    totalRatings > 0
      ? ratingStats.reduce(
          (sum, item) => sum + item._id * item.count,
          0
        ) / totalRatings
      : 0;

  const ratingCount = (value: number) =>
    ratingStats.find((item) => item._id === value)?.count || 0;

  const formatDate = (value: string) => {
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "Unknown date";

    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-4 py-7 text-[#25241F] sm:px-6 lg:px-9">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A58B65]">
              Administration / Moderation
            </p>

            <h1 className="font-serif text-3xl font-semibold sm:text-4xl">
              Customer Reviews
            </h1>

            <p className="mt-2 text-sm text-[#777167]">
              Monitor customer feedback and manage product reviews.
            </p>
          </div>

          <button
            onClick={() => void loadReviews()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-[#E7E0D4] bg-white px-4 py-3 text-sm font-medium transition hover:bg-[#F0EADF] disabled:opacity-50 sm:self-auto"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Statistics */}
        <section className="mb-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Reviews"
            value={total.toLocaleString()}
            icon={<MessageSquare size={20} />}
          />

          <StatCard
            title="Average Rating"
            value={averageRating.toFixed(1)}
            icon={<Star size={20} />}
          />

          <StatCard
            title="5-Star Reviews"
            value={ratingCount(5).toLocaleString()}
            icon={<Star size={20} />}
          />

          <StatCard
            title="Verified Purchases"
            value={reviews
              .filter((review) => review.isVerifiedPurchase)
              .length.toLocaleString()}
            icon={<ShieldCheck size={20} />}
            subtitle="On this page"
          />
        </section>

        {/* Search and Filter */}
        <section className="mb-5 rounded-2xl border border-[#E7E0D4] bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 md:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#999184]"
              />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search comment, buyer ID or product ID..."
                className="w-full rounded-xl border border-[#E7E0D4] bg-[#FCFAF6] py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#A58B65]"
              />
            </div>

            <select
              value={rating}
              onChange={(event) => {
                setRating(event.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-[#E7E0D4] bg-[#FCFAF6] px-4 py-3 text-sm outline-none focus:border-[#A58B65]"
            >
              <option value="all">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />

            <span className="min-w-0 flex-1 break-words">
              {error}
            </span>

            <button
              onClick={() => void loadReviews()}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Reviews */}
        <section className="overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white shadow-sm">

          <div className="flex items-center justify-between border-b border-[#E7E0D4] px-5 py-4">
            <div>
              <h2 className="font-serif text-xl font-semibold">
                All Reviews
              </h2>

              <p className="mt-1 text-xs text-[#777167]">
                {total.toLocaleString()} reviews found
              </p>
            </div>

            <span className="rounded-full bg-[#F3EEE5] px-3 py-1.5 text-xs font-semibold text-[#8D7656]">
              Page {page} of {totalPages}
            </span>
          </div>

          {loading ? (
            <div className="space-y-4 p-6">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-28 animate-pulse rounded-xl bg-[#F5F1E9]"
                />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="px-5 py-20 text-center">
              <MessageSquare
                size={35}
                className="mx-auto mb-4 text-[#B5AA98]"
              />

              <h3 className="font-serif text-xl font-semibold">
                No reviews found
              </h3>

              <p className="mt-2 text-sm text-[#777167]">
                {error
                  ? "Please check the API connection and try again."
                  : "Reviews will appear here when customers submit them."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#EEE8DE]">
              {reviews.map((review) => (
                <article
                  key={review._id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-[#FCFAF6] sm:flex-row sm:items-start"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F3EEE5] text-[#A58B65]">
                    <MessageSquare size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold">
                        {review.product?.title || "Product"}
                      </h3>

                      {review.isVerifiedPurchase && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EDF5ED] px-2.5 py-1 text-[10px] font-semibold text-[#47744C]">
                          <ShieldCheck size={12} />
                          Verified Purchase
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <Star
                          key={index}
                          size={15}
                          className={
                            index < review.rating
                              ? "fill-[#C49A53] text-[#C49A53]"
                              : "text-[#DED8CE]"
                          }
                        />
                      ))}

                      <span className="ml-1 text-xs font-semibold text-[#777167]">
                        {review.rating}/5
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-[#5F5A51]">
                      {review.comment}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#8B8478]">
                      <span>Buyer: {review.buyerId}</span>
                      <span>Order: {review.orderId}</span>
                      <span>{formatDate(review.createdAt)}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => void handleDelete(review._id)}
                    disabled={deleting === review._id}
                    title="Delete review"
                    className="inline-flex shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-red-200 px-3 py-2.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 size={15} />

                    {deleting === review._id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </article>
              ))}
            </div>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-[#E7E0D4] px-5 py-4">
            <p className="text-xs text-[#777167]">
              Showing {reviews.length} of {total} reviews
            </p>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                disabled={page <= 1 || loading}
                className="rounded-lg border border-[#E7E0D4] p-2 transition hover:bg-[#F5F1E9] disabled:opacity-30"
                aria-label="Previous page"
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() =>
                  setPage((current) => Math.min(totalPages, current + 1))
                }
                disabled={page >= totalPages || loading}
                className="rounded-lg border border-[#E7E0D4] p-2 transition hover:bg-[#F5F1E9] disabled:opacity-30"
                aria-label="Next page"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-8 border-t border-[#E7E0D4] py-5 text-xs text-[#8B8478]">
          <div className="flex flex-wrap justify-between gap-2">
            <p>© 2026 PixelMart. All rights reserved.</p>

            <p className="flex items-center gap-1.5">
              <ShieldCheck
                size={13}
                className="text-[#A58B65]"
              />
              Admin workspace
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
  icon,
  subtitle,
}: {
  title: string;
  value: string;
  icon: ReactNode;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#E7E0D4] bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-[#777167]">{title}</p>

        <span className="rounded-xl bg-[#F3EEE5] p-2.5 text-[#A58B65]">
          {icon}
        </span>
      </div>

      <p className="text-3xl font-semibold tabular-nums">
        {value}
      </p>

      {subtitle && (
        <p className="mt-1 text-xs text-[#999184]">
          {subtitle}
        </p>
      )}
    </div>
  );
}
