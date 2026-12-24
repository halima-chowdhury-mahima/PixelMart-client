
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Zap,
  Loader2,
  AlertCircle,
  RefreshCw,
  Download,
  MessageSquare,
  Send,
} from "lucide-react";

import { useCart } from "../../context/CartContext";
import { authClient } from "@/lib/auth-client";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface Product {
  _id: string;
  title: string;
  slug: string;
  description: string;
  category: string;
  price: number;
  compareAtPrice?: number;
  thumbnail: string;
  sellerId: string;
  status: "pending" | "approved" | "rejected";
  tags: string[];
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  isFeatured: boolean;
  createdAt?: string;
}

interface ProductResponse {
  success: boolean;
  message?: string;
  data: Product;
}

interface DownloadResponse {
  message?: string;
  downloadUrl?: string;
}

interface OrderItem {
  productId: string;
  title: string;
  quantity: number;
}

interface BuyerOrder {
  _id: string;
  paymentStatus: string;
  status: string;
  items: OrderItem[];
  createdAt?: string;
}

interface OrderResponse {
  success: boolean;
  message?: string;
  data: BuyerOrder[];
}

interface Review {
  _id: string;
  productId: string;
  buyerId: string;
  orderId: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  createdAt?: string;
}

interface ReviewResponse {
  success: boolean;
  message?: string;
  data: Review[] | Review;
}

export default function ProductDetailsPage({
  id,
}: {
  id: string;
}) {
  const { addToCart, cartCount } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const [downloadLoading, setDownloadLoading] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState("");
  const [downloadError, setDownloadError] = useState("");

  // Review states
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState("");

  const [buyerOrders, setBuyerOrders] = useState<BuyerOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState("");

  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewError, setReviewError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  // Fetch product
  useEffect(() => {
    const controller = new AbortController();

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `${API_URL}/api/products/${encodeURIComponent(id)}`,
          {
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: ProductResponse = await response.json();

        if (!response.ok || !result.success || !result.data) {
          throw new Error(
            result.message || "The requested product could not be found."
          );
        }

        setProduct(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load this product."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Fetch reviews
  const fetchReviews = async () => {
    try {
      setReviewsLoading(true);
      setReviewsError("");

      const response = await fetch(
        `${API_URL}/api/reviews/product/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const result: ReviewResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load reviews.");
      }

      setReviews(Array.isArray(result.data) ? result.data : []);
    } catch (err) {
      setReviewsError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    } finally {
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
  const controller = new AbortController();

  const loadReviews = async () => {
    try {
      const response = await fetch(
        `${API_URL}/api/reviews/product/${encodeURIComponent(id)}`,
        {
          cache: "no-store",
          signal: controller.signal,
        }
      );

      const result: ReviewResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to load reviews.");
      }

      setReviews(Array.isArray(result.data) ? result.data : []);
      setReviewsError("");
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;

      setReviewsError(
        err instanceof Error ? err.message : "Unable to load reviews."
      );
    } finally {
      if (!controller.signal.aborted) {
        setReviewsLoading(false);
      }
    }
  };

  void loadReviews();

  return () => controller.abort();
}, [id]);

  // Fetch eligible buyer orders
  useEffect(() => {
    let cancelled = false;

    const fetchBuyerOrders = async () => {
      try {
        setOrdersLoading(true);

        const tokenResult = await authClient.token();
        const token = tokenResult.data?.token;

        if (tokenResult.error || !token) {
          if (!cancelled) {
            setIsLoggedIn(false);
            setBuyerOrders([]);
          }
          return;
        }

        if (!cancelled) {
          setIsLoggedIn(true);
        }

        const response = await fetch(`${API_URL}/api/orders`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        const result: OrderResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load your orders.");
        }

        if (!cancelled) {
          const eligibleOrders = (result.data || []).filter(
            (order) =>
              order.paymentStatus === "paid" &&
              order.items?.some(
                (item) => String(item.productId) === String(id)
              )
          );

          setBuyerOrders(eligibleOrders);
        }
      } catch {
        if (!cancelled) {
          setBuyerOrders([]);
        }
      } finally {
        if (!cancelled) {
          setOrdersLoading(false);
        }
      }
    };

    void fetchBuyerOrders();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const hasAlreadyReviewed = reviews.some(
    (review) => review.productId === id
  );

  const eligibleOrder = buyerOrders.find(
    (order) => order._id === selectedOrder
  );

  const canReview =
    isLoggedIn &&
    buyerOrders.length > 0 &&
    !hasAlreadyReviewed;

  // Add to cart
  const handleAddToCart = () => {
    if (!product) return;

    for (let index = 0; index < quantity; index += 1) {
      addToCart({
        id: product._id,
        title: product.title,
        category: product.category,
        price: product.price,
        thumbnail: product.thumbnail,
      });
    }

    setAdded(true);

    window.setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  // Secure download
  const handleDownload = async () => {
    if (!product || downloadLoading) return;

    try {
      setDownloadLoading(true);
      setDownloadMessage("");
      setDownloadError("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Please sign in before downloading.");
      }

      const response = await fetch(
        `${API_URL}/api/products/${encodeURIComponent(product._id)}/download`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const result: DownloadResponse = await response.json();

      if (!response.ok || !result.downloadUrl) {
        throw new Error(
          result.message || "Unable to download this product."
        );
      }

      setDownloadMessage("Your secure download link is ready.");

      window.location.assign(result.downloadUrl);
    } catch (err) {
      setDownloadError(
        err instanceof Error
          ? err.message
          : "Download failed. Please try again."
      );
    } finally {
      setDownloadLoading(false);
    }
  };

  // Submit review
  const handleSubmitReview = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (!selectedOrder) {
      setReviewError("Please select your purchased order.");
      return;
    }

    if (!reviewComment.trim() || reviewComment.trim().length < 3) {
      setReviewError("Your review must contain at least 3 characters.");
      return;
    }

    if (reviewComment.trim().length > 2000) {
      setReviewError("Your review cannot exceed 2000 characters.");
      return;
    }

    if (!eligibleOrder) {
      setReviewError("Please select a valid paid order.");
      return;
    }

    try {
      setReviewSubmitting(true);
      setReviewError("");
      setReviewMessage("");

      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Please sign in to submit a review.");
      }

      const response = await fetch(`${API_URL}/api/reviews`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: id,
          orderId: selectedOrder,
          rating: selectedRating,
          comment: reviewComment.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to submit your review.");
      }

      setReviewMessage("Your review has been submitted successfully!");
      setReviewComment("");
      setSelectedRating(5);
      setSelectedOrder("");

      await fetchReviews();

      // Refresh product rating and review count
      const productResponse = await fetch(
        `${API_URL}/api/products/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const productResult: ProductResponse =
        await productResponse.json();

      if (productResponse.ok && productResult.success) {
        setProduct(productResult.data);
      }
    } catch (err) {
      setReviewError(
        err instanceof Error
          ? err.message
          : "Unable to submit your review."
      );
    } finally {
      setReviewSubmitting(false);
    }
  };

  const discount =
    product?.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          (1 - product.price / product.compareAtPrice) * 100
        )
      : 0;

  // Loading state
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream px-6">
        <div className="text-center">
          <Loader2 size={38} className="mx-auto animate-spin text-gold" />
          <p className="mt-5 text-sm text-muted">
            Loading product details...
          </p>
        </div>
      </main>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream px-6">
        <div className="max-w-md text-center">
          <AlertCircle size={42} className="mx-auto text-gold" />

          <h1 className="mt-6 font-serif text-4xl">
            Product not found
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">
            {error ||
              "This product does not exist or is not currently available."}
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 border border-border px-5 py-4 text-sm transition hover:bg-soft"
            >
              <RefreshCw size={16} />
              Try again
            </button>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 bg-charcoal px-6 py-4 text-sm text-white transition hover:bg-gold"
            >
              <ArrowLeft size={16} />
              Back to Explore
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-cream text-charcoal">
      {/* Announcement */}
      <div className="bg-charcoal px-4 py-3 text-center text-[10px] tracking-[0.2em] text-sand">
        A CURATED WORLD OF DIGITAL CREATIVITY
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-border bg-cream/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-5 lg:px-12">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-charcoal font-serif text-xl text-white">
              P.
            </span>

            <span className="text-[22px] font-semibold tracking-[-0.06em]">
              pixelmart<span className="text-gold">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-[13px] text-muted md:flex">
            <Link href="/" className="transition hover:text-gold">
              Home
            </Link>

            <Link href="/explore" className="text-gold">
              Explore
            </Link>

            <Link
              href="/become-seller"
              className="transition hover:text-gold"
            >
              Become a Seller
            </Link>

            <Link href="/about" className="transition hover:text-gold">
              Our Story
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              className="relative flex items-center gap-2 text-sm transition hover:text-gold"
            >
              <ShoppingCart size={19} />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1 text-[10px] text-white">
                {cartCount}
              </span>
            </Link>

            <Link
              href="/login"
              className="bg-[#A58B65] px-5 py-3 text-xs text-white transition-colors duration-200 hover:bg-[#99841b]"
            >
              Sign in
              <ArrowUpRight className="ml-2 inline" size={14} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Breadcrumb */}
      <div className="mx-auto max-w-[1440px] px-6 pt-8 lg:px-12">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
          <Link href="/" className="hover:text-gold">
            Home
          </Link>
          <span>/</span>
          <Link href="/explore" className="hover:text-gold">
            Explore
          </Link>
          <span>/</span>
          <span className="text-charcoal">{product.title}</span>
        </div>
      </div>

      {/* Product Details */}
      <section className="mx-auto max-w-[1440px] px-6 py-12 lg:px-12 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
          {/* Product Image */}
          <div>
            <div className="group relative overflow-hidden bg-soft">
              <div className="aspect-[4/3] overflow-hidden">
                {product.thumbnail ? (
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-gold">
                    <ShoppingBag size={55} />
                  </div>
                )}
              </div>

              <span className="absolute left-5 top-5 bg-cream px-4 py-2 text-[10px] font-semibold tracking-widest">
                DIGITAL PRODUCT
              </span>

              {product.isFeatured && (
                <span className="absolute right-5 top-5 bg-charcoal px-4 py-2 text-[10px] font-semibold tracking-widest text-white">
                  FEATURED
                </span>
              )}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {[
                "Digital download",
                "Instant access after payment",
                "Independent creator",
              ].map((item) => (
                <div
                  key={item}
                  className="border border-border bg-surface p-4 text-center"
                >
                  <Check size={18} className="mx-auto text-gold" />
                  <p className="mt-3 text-[10px] leading-5 text-muted">
                    {item}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Product Information */}
          <div>
            <p className="text-[10px] font-semibold tracking-[0.22em] text-gold">
              {product.category.toUpperCase()}
            </p>

            <h1 className="mt-5 font-serif text-4xl leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              {product.title}
            </h1>

            <p className="mt-5 whitespace-pre-line text-sm leading-8 text-muted">
              {product.description}
            </p>

            {/* Rating and sales */}
            <div className="mt-7 flex flex-wrap items-center gap-5 border-y border-border py-5">
              <div className="flex items-center gap-2">
                <Star size={15} className="fill-gold text-gold" />

                {product.reviewCount > 0 ? (
                  <>
                    <span className="text-sm font-semibold">
                      {product.averageRating.toFixed(1)}
                    </span>
                    <span className="text-xs text-muted">
                      ({product.reviewCount} reviews)
                    </span>
                  </>
                ) : (
                  <span className="text-xs text-muted">
                    No reviews yet
                  </span>
                )}
              </div>

              <span className="h-4 w-px bg-border" />

              <span className="text-xs text-muted">
                {product.totalSales} purchases
              </span>
            </div>

            {/* Creator */}
            <div className="mt-8">
              <p className="text-[10px] tracking-[0.18em] text-muted">
                CREATED BY
              </p>

              <p className="mt-2 font-serif text-xl">
                Independent Creator
              </p>
            </div>

            {/* Price */}
            <div className="mt-8 flex flex-wrap items-end gap-4">
              <span className="font-serif text-5xl">
                ${product.price.toFixed(2)}
              </span>

              {discount > 0 && product.compareAtPrice && (
                <>
                  <span className="mb-2 text-lg text-muted line-through">
                    ${product.compareAtPrice.toFixed(2)}
                  </span>

                  <span className="mb-2 bg-[#EAE2D4] px-3 py-1 text-[10px] font-semibold text-charcoal">
                    SAVE {discount}%
                  </span>
                </>
              )}
            </div>

            {/* Quantity */}
            <div className="mt-8 flex items-center gap-5">
              <span className="text-xs font-medium">Quantity</span>

              <div className="flex items-center border border-border bg-surface">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.max(1, value - 1))
                  }
                  aria-label="Decrease quantity"
                  className="p-3 transition hover:bg-soft"
                >
                  <Minus size={15} />
                </button>

                <span className="min-w-10 text-center text-sm">
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.min(10, value + 1))
                  }
                  aria-label="Increase quantity"
                  className="p-3 transition hover:bg-soft"
                >
                  <Plus size={15} />
                </button>
              </div>

              <span className="text-[10px] text-muted">
                Maximum 10
              </span>
            </div>

            {/* Add to Cart */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAddToCart}
                className={`flex flex-1 items-center justify-center gap-3 px-6 py-5 text-xs font-semibold tracking-wide transition ${
                  added
                    ? "bg-gold text-white"
                    : "bg-charcoal text-white hover:bg-gold"
                }`}
              >
                {added ? (
                  <>
                    <Check size={17} />
                    ADDED TO CART
                  </>
                ) : (
                  <>
                    <ShoppingBag size={17} />
                    ADD TO CART — $
                    {(product.price * quantity).toFixed(2)}
                  </>
                )}
              </button>
            </div>

            <Link
              href="/cart"
              className="mt-4 flex items-center justify-center gap-2 border border-border bg-surface px-6 py-4 text-xs font-semibold transition hover:border-gold hover:text-gold"
            >
              <ShoppingCart size={16} />
              VIEW CART
            </Link>

            {/* Secure Download */}
            <div className="mt-7 border-t border-border pt-6">
              <p className="text-[10px] font-semibold tracking-[0.18em] text-gold">
                PURCHASED PRODUCT ACCESS
              </p>

              <p className="mt-3 text-xs leading-6 text-muted">
                Already purchased this product? Verify your payment
                and download your digital file securely.
              </p>

              <button
                type="button"
                onClick={handleDownload}
                disabled={downloadLoading}
                className="mt-5 flex w-full items-center justify-center gap-3 bg-charcoal px-6 py-5 text-xs font-semibold tracking-wide text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60"
              >
                {downloadLoading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    VERIFYING PURCHASE...
                  </>
                ) : (
                  <>
                    <Download size={17} />
                    DOWNLOAD PURCHASED FILE
                  </>
                )}
              </button>

              {downloadMessage && (
                <p className="mt-3 text-xs text-green-700">
                  {downloadMessage}
                </p>
              )}

              {downloadError && (
                <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-red-600">
                  <AlertCircle size={16} className="mt-1 shrink-0" />
                  {downloadError}
                </p>
              )}
            </div>

            {/* Trust Information */}
            <div className="mt-7 space-y-4 border-t border-border pt-6">
              <div className="flex items-center gap-3 text-xs text-muted">
                <Zap size={17} className="text-gold" />
                Digital product access after successful payment
              </div>

              <div className="flex items-center gap-3 text-xs text-muted">
                <ShieldCheck size={17} className="text-gold" />
                Secure Stripe checkout
              </div>

              <div className="flex items-center gap-3 text-xs text-muted">
                <Check size={17} className="text-gold" />
                Approved product from an independent creator
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Overview and Tags */}
      <section className="border-t border-border bg-surface">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-6 py-16 lg:grid-cols-2 lg:px-12 lg:py-20">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-gold">
              PRODUCT OVERVIEW
            </p>

            <h2 className="mt-4 font-serif text-4xl">
              Made with intention.
            </h2>

            <p className="mt-6 whitespace-pre-line text-sm leading-8 text-muted">
              {product.description}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-gold">
              PRODUCT TAGS
            </p>

            <h2 className="mt-4 font-serif text-4xl">
              Explore the details.
            </h2>

            {product.tags && product.tags.length > 0 ? (
              <div className="mt-7 flex flex-wrap gap-3">
                {product.tags.map((tag) => (
                  <span
                    key={tag}
                    className="border border-border bg-cream px-4 py-3 text-xs text-muted"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-7 text-sm text-muted">
                No tags have been added to this product yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="border-t border-border bg-cream">
        <div className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-20">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-gold">
                CUSTOMER FEEDBACK
              </p>

              <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
                Reviews from buyers.
              </h2>

              <p className="mt-4 text-sm text-muted">
                Genuine feedback from customers who purchased this product.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <Star size={24} className="fill-gold text-gold" />

              <div>
                <p className="font-serif text-3xl">
                  {product.averageRating.toFixed(1)}
                </p>
                <p className="text-xs text-muted">
                  {product.reviewCount} total reviews
                </p>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="mt-12 border border-border bg-surface p-6 sm:p-9">
            <div className="flex items-center gap-3">
              <MessageSquare size={20} className="text-gold" />

              <h3 className="font-serif text-2xl">
                Write a review
              </h3>
            </div>

            {hasAlreadyReviewed ? (
              <div className="mt-6 border border-[#D8E6D8] bg-[#F2F7F0] p-5">
                <div className="flex items-center gap-3 text-sm text-green-800">
                  <Check size={19} />
                  You have already reviewed this product.
                </div>
                <p className="mt-2 text-xs leading-6 text-green-800">
                  Thank you for sharing your experience with other buyers.
                </p>
              </div>
            ) : !isLoggedIn ? (
              <div className="mt-6 border border-border bg-cream p-5">
                <p className="text-sm text-muted">
                  Please sign in and purchase this product before writing a review.
                </p>
                <Link
                  href={`/login?redirect=${encodeURIComponent(`/products/${id}`)}`}
                  className="mt-4 inline-flex items-center gap-2 bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
                >
                  SIGN IN TO REVIEW
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            ) : ordersLoading ? (
              <div className="mt-6 flex items-center gap-3 text-sm text-muted">
                <Loader2 size={18} className="animate-spin text-gold" />
                Checking your purchases...
              </div>
            ) : buyerOrders.length === 0 ? (
              <div className="mt-6 border border-border bg-cream p-5">
                <p className="text-sm text-muted">
                  You can review this product after completing a successful purchase.
                </p>
                <Link
                  href="/explore"
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  EXPLORE PRODUCTS
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="mt-7 space-y-6">
                <div>
                  <label
                    htmlFor="reviewOrder"
                    className="mb-3 block text-xs font-semibold"
                  >
                    Select your purchased order
                  </label>

                  <select
                    id="reviewOrder"
                    value={selectedOrder}
                    onChange={(event) => setSelectedOrder(event.target.value)}
                    required
                    className="w-full border border-border bg-cream px-4 py-4 text-sm outline-none transition focus:border-gold"
                  >
                    <option value="">Choose an order</option>
                    {buyerOrders.map((order) => (
                      <option key={order._id} value={order._id}>
                        Order #{order._id.slice(-8).toUpperCase()}
                        {order.createdAt
                          ? ` — ${new Date(order.createdAt).toLocaleDateString()}`
                          : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <p className="mb-3 text-xs font-semibold">
                    Your rating
                  </p>

                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <button
                        key={rating}
                        type="button"
                        onClick={() => setSelectedRating(rating)}
                        aria-label={`Rate ${rating} out of 5`}
                        className="transition hover:scale-110"
                      >
                        <Star
                          size={29}
                          className={
                            rating <= selectedRating
                              ? "fill-gold text-gold"
                              : "text-border"
                          }
                        />
                      </button>
                    ))}

                    <span className="ml-2 text-xs text-muted">
                      {selectedRating} out of 5
                    </span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reviewComment"
                    className="mb-3 block text-xs font-semibold"
                  >
                    Your experience
                  </label>

                  <textarea
                    id="reviewComment"
                    value={reviewComment}
                    onChange={(event) => setReviewComment(event.target.value)}
                    rows={5}
                    minLength={3}
                    maxLength={2000}
                    required
                    placeholder="Tell other buyers what you liked about this product..."
                    className="w-full resize-y border border-border bg-cream px-4 py-4 text-sm leading-7 outline-none transition placeholder:text-muted/70 focus:border-gold"
                  />

                  <p className="mt-2 text-right text-[10px] text-muted">
                    {reviewComment.length}/2000 characters
                  </p>
                </div>

                {reviewError && (
                  <p className="flex items-start gap-2 text-xs leading-6 text-red-600">
                    <AlertCircle size={16} className="mt-0.5 shrink-0" />
                    {reviewError}
                  </p>
                )}

                {reviewMessage && (
                  <p className="flex items-center gap-2 text-xs text-green-700">
                    <Check size={16} />
                    {reviewMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={reviewSubmitting || !selectedOrder}
                  className="flex w-full items-center justify-center gap-3 bg-charcoal px-6 py-5 text-xs font-semibold tracking-wide text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                >
                  {reviewSubmitting ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      SUBMITTING REVIEW...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      SUBMIT YOUR REVIEW
                    </>
                  )}
                </button>
              </form>
            )}
          </div>

          {/* Review List */}
          <div className="mt-14">
            <div className="mb-7 flex items-center justify-between gap-4">
              <h3 className="font-serif text-3xl">
                Customer reviews
              </h3>

              <button
                type="button"
                onClick={() => void fetchReviews()}
                disabled={reviewsLoading}
                className="flex items-center gap-2 text-xs text-muted transition hover:text-gold disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={reviewsLoading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>

            {reviewsLoading ? (
              <div className="flex items-center gap-3 py-10 text-sm text-muted">
                <Loader2 size={20} className="animate-spin text-gold" />
                Loading customer reviews...
              </div>
            ) : reviewsError ? (
              <div className="border border-border bg-surface p-6">
                <p className="text-sm text-red-600">{reviewsError}</p>
                <button
                  type="button"
                  onClick={() => void fetchReviews()}
                  className="mt-4 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  TRY AGAIN
                </button>
              </div>
            ) : reviews.length === 0 ? (
              <div className="border border-border bg-surface px-6 py-12 text-center">
                <MessageSquare
                  size={30}
                  className="mx-auto text-gold"
                />
                <h4 className="mt-4 font-serif text-2xl">
                  No reviews yet
                </h4>
                <p className="mt-3 text-sm text-muted">
                  Be the first verified buyer to share your experience.
                </p>
              </div>
            ) : (
              <div className="grid gap-5">
                {reviews.map((review) => (
                  <article
                    key={review._id}
                    className="border border-border bg-surface p-6 sm:p-8"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={15}
                              className={
                                star <= review.rating
                                  ? "fill-gold text-gold"
                                  : "text-border"
                              }
                            />
                          ))}
                        </div>

                        <p className="mt-3 text-xs font-semibold">
                          Verified customer
                        </p>
                      </div>

                      {review.createdAt && (
                        <time className="text-[10px] text-muted">
                          {new Date(review.createdAt).toLocaleDateString(
                            undefined,
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            }
                          )}
                        </time>
                      )}
                    </div>

                    <p className="mt-5 whitespace-pre-line text-sm leading-8 text-muted">
                      {review.comment}
                    </p>

                    {review.isVerifiedPurchase && (
                      <div className="mt-5 inline-flex items-center gap-2 border border-border bg-cream px-3 py-2 text-[10px] font-semibold text-gold">
                        <ShieldCheck size={14} />
                        VERIFIED PURCHASE
                      </div>
                    )}
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Explore More */}
      <section className="bg-charcoal px-6 py-16 text-center text-white">
        <p className="text-[10px] tracking-[0.22em] text-sand">
          DISCOVER MORE
        </p>

        <h2 className="mx-auto mt-4 max-w-xl font-serif text-4xl">
          Find something else worth creating with.
        </h2>

        <Link
          href="/explore"
          className="mt-8 inline-flex items-center gap-3 bg-gold px-7 py-4 text-xs font-semibold text-white transition hover:bg-sand hover:text-charcoal"
        >
          EXPLORE MORE PRODUCTS
          <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="bg-cream px-6 py-8 text-center text-[11px] text-muted">
        © 2026 PixelMart. Thoughtfully made for creators.
      </footer>
    </main>
  );
}
