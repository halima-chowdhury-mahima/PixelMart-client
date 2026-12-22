
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Heart,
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

  const handleDownload = async () => {
    if (!product || downloadLoading) return;

    try {
      setDownloadLoading(true);
      setDownloadMessage("");
      setDownloadError("");

      // Get JWT from Better Auth
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (tokenResult.error || !token) {
        throw new Error("Please sign in before downloading.");
      }

      // Ask backend to verify purchase and generate private R2 URL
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

      // Redirect to the temporary private download URL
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
              className="bg-charcoal px-5 py-3 text-xs text-white transition hover:bg-gold"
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

            {/* Product information */}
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
