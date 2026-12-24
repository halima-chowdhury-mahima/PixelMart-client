"use client";

import NotificationBell from "./components/NotificationBell";
import AIRecommendations from "./components/AIRecommendations";
import {
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  Menu,
  X,
  Sparkles,
  Palette,
  Code2,
  BookOpen,
  Layers,
  ShieldCheck,
  Download,
  Heart,
  Star,
  MoveUpRight,
  Loader2,
  RefreshCw,
  PackageSearch,
  AlertCircle,
  Sun,
  Moon,
} from "lucide-react";
import Link from "next/link";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const CURRENT_YEAR = 2026;

// Home-page theme subscription. The server snapshot stays light for hydration;
// the browser snapshot reads the saved preference after hydration.
const subscribeToTheme = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("pixelmart-theme-change", callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pixelmart-theme-change", callback);
  };
};

const getThemeSnapshot = () => {
  try {
    return window.localStorage.getItem("pixelmart-home-theme") === "dark";
  } catch {
    return false;
  }
};

const getServerThemeSnapshot = () => false;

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
  tags: string[];
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  isFeatured: boolean;
  createdAt?: string;
}

interface ProductsResponse {
  success: boolean;
  message?: string;
  data: Product[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface Category {
  name: string;
  count: number;
  icon: typeof Code2;
  description: string;
}

const categoryIcons: Array<{
  keywords: string[];
  icon: typeof Code2;
  description: string;
}> = [
  {
    keywords: ["website", "template", "web"],
    icon: Code2,
    description: "Website templates and ready-to-use digital experiences.",
  },
  {
    keywords: ["ui", "ux", "dashboard", "interface"],
    icon: Layers,
    description: "Components and interface resources for your next project.",
  },
  {
    keywords: ["graphic", "illustration", "design", "logo"],
    icon: Palette,
    description: "Creative graphics and visual resources.",
  },
  {
    keywords: ["ebook", "book", "guide", "course"],
    icon: BookOpen,
    description: "Digital books, guides and learning resources.",
  },
];

const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "Secure purchases",
    description:
      "Discover approved digital products and purchase through a secure checkout experience.",
  },
  {
    number: "02",
    icon: Download,
    title: "Instant downloads",
    description:
      "Access your purchased digital resources through your account after successful payment.",
  },
  {
    number: "03",
    icon: Heart,
    title: "Creator-friendly tools",
    description:
      "Independent creators can publish digital products, manage their listings and grow their business.",
  },
];

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

function getCategoryIcon(categoryName: string) {
  const normalized = categoryName.toLowerCase();

  return (
    categoryIcons.find((category) =>
      category.keywords.some((keyword) => normalized.includes(keyword))
    )?.icon || PackageSearch
  );
}

function getCategoryDescription(categoryName: string): string {
  const normalized = categoryName.toLowerCase();

  return (
    categoryIcons.find((category) =>
      category.keywords.some((keyword) => normalized.includes(keyword))
    )?.description || `Explore digital products in ${categoryName}.`
  );
}

function ProductImage({
  product,
  className,
}: {
  product: Product;
  className: string;
}) {
  if (product.thumbnail) {
    return (
      <img
        src={product.thumbnail}
        alt={product.title}
        loading="lazy"
        className={className}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-[#EAE2D4]`}
      role="img"
      aria-label={`${product.title} image unavailable`}
    >
      <PackageSearch size={38} className="text-[#A58B65]" />
    </div>
  );
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Keep the selected theme only for the Home page.
  const darkMode = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  const toggleTheme = () => {
    try {
      const nextTheme = !darkMode;
      window.localStorage.setItem(
        "pixelmart-home-theme",
        nextTheme ? "dark" : "light"
      );
      window.dispatchEvent(new Event("pixelmart-theme-change"));
    } catch {
      // The page remains usable if browser storage is unavailable.
    }
  };

  // Load approved marketplace products
  useEffect(() => {
    const controller = new AbortController();

    const loadProducts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/products?page=1&limit=50&sort=featured`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          }
        );

        const result: ProductsResponse = await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(
            result.message || "Unable to load marketplace products."
          );
        }

        setProducts(result.data);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading products."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => controller.abort();
  }, [retry]);

  // Dynamic categories
  const categories = useMemo<Category[]>(() => {
    const counts = new Map<string, number>();

    products.forEach((product) => {
      const category = product.category?.trim();

      if (category) {
        counts.set(category, (counts.get(category) || 0) + 1);
      }
    });

    return Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        count,
        icon: getCategoryIcon(name),
        description: getCategoryDescription(name),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [products]);

  // Featured products
  const featuredProducts = useMemo(() => {
    const featured = products.filter((product) => product.isFeatured);

    return (featured.length > 0 ? featured : products).slice(0, 6);
  }, [products]);

  // Trending products ranked by actual sales
  const trendingProducts = useMemo(() => {
    return [...products]
      .sort((a, b) => (b.totalSales || 0) - (a.totalSales || 0))
      .slice(0, 4);
  }, [products]);

  const totalProducts = products.length;

  return (
    <main
      className={`min-h-screen overflow-hidden bg-[#F8F6F1] text-[#292821] ${
        darkMode ? "home-dark" : ""
      }`}
      data-theme={darkMode ? "dark" : "light"}
    >
      {/* Announcement */}
      <div className="bg-[#292821] px-4 py-2.5 text-center text-[9px] font-medium tracking-[0.22em] text-[#E9DDC8] sm:text-[10px]">
        DISCOVER SOMETHING EXTRAORDINARY — MADE FOR CREATORS
      </div>

      {/* Premium Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E8E2D7] bg-[#F8F6F1]/95 shadow-[0_8px_30px_rgba(41,40,33,0.04)] backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-5 py-3.5 sm:px-6 lg:px-12">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#292821] font-serif text-xl text-white shadow-md transition duration-300 group-hover:-rotate-3 group-hover:bg-[#A58B65]">
              P.
            </span>

            <span className="text-[23px] font-semibold tracking-[-0.07em]">
              pixelmart<span className="text-[#A58B65]">.</span>
              <span className="mt-0.5 block text-[8px] font-medium tracking-[0.28em] text-[#898478]">
                DIGITAL MARKETPLACE
              </span>
            </span>
          </Link>

          <div className="hidden items-center gap-1 rounded-full border border-[#E8E2D7] bg-white/70 p-1.5 text-[11px] font-medium text-[#77746B] lg:flex">
            <Link
              href="/"
              className="rounded-full bg-[#292821] px-5 py-2.5 text-white shadow-sm"
            >
              Home
            </Link>

            <Link
              href="/explore"
              className="rounded-full px-4 py-2.5 transition hover:bg-[#F1EDE4] hover:text-[#A58B65]"
            >
              Explore
            </Link>

            <Link
              href="/become-seller"
              className="rounded-full px-4 py-2.5 transition hover:bg-[#F1EDE4] hover:text-[#A58B65]"
            >
              Become a Seller
            </Link>

            <Link
              href="/about"
              className="rounded-full px-4 py-2.5 transition hover:bg-[#F1EDE4] hover:text-[#A58B65]"
            >
              Our Story
            </Link>

            <Link
              href="/support"
              className="rounded-full px-4 py-2.5 transition hover:bg-[#F1EDE4] hover:text-[#A58B65]"
            >
              Support
            </Link>
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            <NotificationBell />

            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E2D7] bg-white text-[#77746B] transition hover:border-[#A58B65] hover:bg-[#F1EDE4] hover:text-[#A58B65]"
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
              title={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link
              href="/login"
              className="px-2 py-2 text-[11px] font-semibold text-[#292821] transition hover:text-[#A58B65]"
            >
              Log in
            </Link>

            <Link
              href="/register"
              className="inline-flex items-center rounded-full bg-[#665e2b] px-5 py-3 text-[10px] font-semibold tracking-wide text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:bg-[#A58B65] hover:shadow-lg"
            >
              Get Started <ArrowUpRight className="ml-2" size={14} />
            </Link>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E2D7] bg-white text-[#77746B] transition hover:border-[#A58B65] hover:text-[#A58B65]"
              aria-label={
                darkMode ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((previous) => !previous)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#E8E2D7] bg-white transition hover:border-[#A58B65] hover:text-[#A58B65]"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#E8E2D7] bg-[#F8F6F1] lg:hidden"
            >
              <div className="flex flex-col gap-1 px-6 py-5 text-sm">
                {[
                  ["Home", "/"],
                  ["Explore Products", "/explore"],
                  ["Become a Seller", "/become-seller"],
                  ["Our Story", "/about"],
                  ["Support", "/support"],
                  ["Log in", "/login"],
                  ["Create Account", "/register"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-[#E8E2D7] py-4 font-medium transition hover:text-[#A58B65]"
                  >
                    {label}
                  </Link>
                ))}

                <div className="pt-3">
                  <NotificationBell />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-[1440px] px-6 pb-20 pt-16 lg:px-12 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8 inline-flex items-center gap-3 border border-[#DED5C5] px-4 py-2.5">
              <Sparkles size={14} className="text-[#A58B65]" />

              <span className="text-[9px] font-semibold tracking-[0.2em] text-[#77746B]">
                THE CREATIVE MARKETPLACE
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-[52px] leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[86px]">
              Ideas deserve
              <br />
              <span className="italic text-[#A58B65]">beautiful</span>{" "}
              execution.
            </h1>

            <p className="mt-8 max-w-lg text-[13px] leading-8 text-[#77746B] sm:text-[14px]">
              Discover exceptional digital assets crafted by independent
              creators. Find the tools, resources and inspiration that bring
              your next big idea to life.
            </p>

            <form
              action="/explore"
              method="GET"
              className="mt-9 flex max-w-xl items-center border border-[#DED6C9] bg-white p-1.5 shadow-[0_12px_35px_rgba(41,40,33,0.04)]"
            >
              <Search className="ml-3 shrink-0 text-[#A58B65]" size={19} />

              <input
                type="search"
                name="search"
                placeholder="Search templates, graphics, UI kits..."
                aria-label="Search products"
                className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[11px] outline-none placeholder:text-[#A7A195] sm:text-[12px]"
              />

              <button
                type="submit"
                className="bg-[#292821] px-5 py-3.5 text-[11px] text-white transition hover:bg-[#A58B65] sm:px-7"
              >
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[10px] text-[#77746B]">
              <span>✓ Approved Digital Products</span>
              <span>✓ Secure Checkout</span>
              <span>✓ Creator Friendly</span>
            </div>

            <div className="mt-12 flex items-center gap-5 border-t border-[#E7E0D4] pt-7">
              <div className="flex h-11 w-11 items-center justify-center bg-[#EAE2D4]">
                <PackageSearch size={21} className="text-[#A58B65]" />
              </div>

              <div>
                <p className="font-serif text-2xl">
                  {loading ? "..." : totalProducts}
                </p>

                <p className="mt-1 text-[9px] text-[#898478]">
                  Products loaded from the marketplace
                </p>
              </div>
            </div>
          </motion.div>

          {/* Hero Product Composition */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9 }}
            className="relative mx-auto w-full max-w-[590px]"
          >
            {featuredProducts.length > 0 ? (
              <div className="grid grid-cols-[0.92fr_1.08fr] items-start gap-3 sm:gap-5">
                <div className="space-y-3 pt-12 sm:space-y-5 sm:pt-16">
                  {featuredProducts[0] && (
                    <Link
                      href={`/products/${featuredProducts[0]._id}`}
                      className="group relative block overflow-hidden"
                    >
                      <ProductImage
                        product={featuredProducts[0]}
                        className="h-[220px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[290px]"
                      />
                    </Link>
                  )}

                  <div className="bg-[#EAE2D4] p-5 sm:p-7">
                    <p className="text-[9px] tracking-[0.2em] text-[#77746B]">
                      FROM THE MARKETPLACE
                    </p>

                    <p className="mt-3 font-serif text-xl leading-tight sm:text-3xl">
                      Design with purpose.
                    </p>

                    <ArrowUpRight
                      className="mt-5 text-[#A58B65]"
                      size={20}
                    />
                  </div>
                </div>

                <div className="space-y-3 sm:space-y-5">
                  {featuredProducts[1] && (
                    <Link
                      href={`/products/${featuredProducts[1]._id}`}
                      className="group block overflow-hidden"
                    >
                      <ProductImage
                        product={featuredProducts[1]}
                        className="h-[270px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[350px]"
                      />
                    </Link>
                  )}

                  {featuredProducts[2] && (
                    <Link
                      href={`/products/${featuredProducts[2]._id}`}
                      className="group block overflow-hidden"
                    >
                      <ProductImage
                        product={featuredProducts[2]}
                        className="h-[150px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[190px]"
                      />
                    </Link>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[380px] flex-col items-center justify-center border border-[#DED5C5] bg-[#F1EDE4] p-8 text-center">
                <PackageSearch
                  size={42}
                  strokeWidth={1.2}
                  className="text-[#A58B65]"
                />

                <p className="mt-5 font-serif text-2xl">
                  Discover something new.
                </p>

                <p className="mt-3 max-w-xs text-xs leading-6 text-[#77746B]">
                  Products from our creators will appear here when they are
                  approved and available.
                </p>

                <Link
                  href="/explore"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#A58B65]"
                >
                  Explore marketplace <ArrowRight size={15} />
                </Link>
              </div>
            )}

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-5 left-0 border border-[#E8E2D7] bg-white p-4 shadow-[0_15px_40px_rgba(41,40,33,0.09)] sm:-left-7 sm:p-6"
            >
              <p className="text-[8px] tracking-[0.2em] text-[#898478] sm:text-[9px]">
                A WORLD OF CREATIVITY
              </p>

              <p className="mt-1 font-serif text-xl sm:text-2xl">
                Made to inspire.
              </p>
            </motion.div>

            <div className="absolute -right-2 -top-6 -z-10 h-32 w-32 rounded-full border border-[#D8CBB5] sm:-right-8 sm:h-44 sm:w-44" />
          </motion.div>
        </div>
      </section>

      {/* Editorial Divider */}
      <div className="border-y border-[#E8E2D7] bg-[#F1EDE4] px-6 py-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center text-[9px] tracking-[0.2em] text-[#77746B] sm:justify-between lg:px-6">
          <span>THOUGHTFULLY CURATED</span>
          <span className="hidden text-[#A58B65] sm:block">✳</span>
          <span>CREATED WITH PURPOSE</span>
          <span className="hidden text-[#A58B65] sm:block">✳</span>
          <span>MADE FOR YOUR NEXT IDEA</span>
        </div>
      </div>

      {/* Categories */}
      <section className="bg-[#F1EDE4] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
                EXPLORE BY CATEGORY
              </p>

              <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
                Find your creative spark.
              </h2>

              <p className="mt-4 max-w-md text-[12px] leading-7 text-[#77746B]">
                Explore categories created from the products available in our
                marketplace.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 text-[11px] font-semibold transition hover:text-[#A58B65]"
            >
              VIEW ALL PRODUCTS <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="flex min-h-[180px] items-center justify-center">
              <Loader2 className="animate-spin text-[#A58B65]" size={30} />
            </div>
          ) : categories.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {categories.map((category, index) => {
                const Icon = category.icon;

                return (
                  <motion.div
                    key={category.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    whileHover={{ y: -7 }}
                    className="group flex min-h-[260px] flex-col border border-[#E0D9CD] bg-[#F8F6F1] p-7 transition duration-300 hover:border-[#B9A17D] hover:shadow-[0_15px_35px_rgba(41,40,33,0.06)]"
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={27}
                        strokeWidth={1.3}
                        className="text-[#A58B65]"
                      />

                      <span className="text-[10px] tracking-widest text-[#B4AA99]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="mt-auto">
                      <p className="mb-3 text-[9px] tracking-wide text-[#A58B65]">
                        {category.count}{" "}
                        {category.count === 1 ? "PRODUCT" : "PRODUCTS"}
                      </p>

                      <h3 className="font-serif text-2xl">
                        {category.name}
                      </h3>

                      <p className="mt-3 text-[11px] leading-6 text-[#898478]">
                        {category.description}
                      </p>

                      <Link
                        href={`/explore?category=${encodeURIComponent(category.name)}`}
                        className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold transition group-hover:text-[#A58B65]"
                      >
                        EXPLORE CATEGORY
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ) : (
            <div className="border border-[#E0D9CD] bg-[#F8F6F1] px-6 py-12 text-center">
              <PackageSearch
                size={32}
                className="mx-auto text-[#A58B65]"
              />

              <p className="mt-4 font-serif text-2xl">
                No categories available yet.
              </p>

              <p className="mt-2 text-xs text-[#77746B]">
                Categories will appear when approved products are added.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
              HANDPICKED FOR YOU
            </p>

            <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
              The featured collection.
            </h2>

            <p className="mt-4 text-[12px] leading-7 text-[#77746B]">
              Products loaded directly from the PixelMart marketplace.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-[11px] font-semibold transition hover:text-[#A58B65]"
          >
            EXPLORE ALL PRODUCTS <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center">
            <Loader2
              size={36}
              className="animate-spin text-[#A58B65]"
            />

            <p className="mt-5 text-xs text-[#77746B]">
              Loading marketplace products...
            </p>
          </div>
        ) : error ? (
          <div className="border border-red-200 bg-red-50 px-6 py-12 text-center">
            <AlertCircle
              size={32}
              className="mx-auto text-red-500"
            />

            <h3 className="mt-4 font-serif text-2xl text-[#292821]">
              Products could not be loaded.
            </h3>

            <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#77746B]">
              {error}
            </p>

            <button
              type="button"
              onClick={() => {
                setError("");
                setLoading(true);
                setRetry((previous) => previous + 1);
              }}
              className="mt-6 inline-flex items-center gap-2 bg-[#292821] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#A58B65]"
            >
              <RefreshCw size={14} />
              Try Again
            </button>
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product, index) => (
              <motion.article
                key={product._id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="group"
              >
                <Link
                  href={`/products/${product._id}`}
                  className="relative block overflow-hidden bg-[#EAE2D4]"
                >
                  <div className="overflow-hidden">
                    <ProductImage
                      product={product}
                      className="h-[310px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[350px]"
                    />
                  </div>

                  <span className="absolute left-4 top-4 bg-[#F8F6F1] px-3 py-2 text-[9px] font-semibold tracking-[0.15em]">
                    {product.isFeatured ? "FEATURED" : "MARKETPLACE"}
                  </span>

                  <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center bg-[#F8F6F1] transition duration-300 group-hover:bg-[#292821] group-hover:text-white">
                    <MoveUpRight size={18} />
                  </span>
                </Link>

                <div className="flex items-start justify-between gap-4 pt-5">
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A58B65]">
                      {product.category}
                    </p>

                    <Link href={`/products/${product._id}`}>
                      <h3 className="mt-3 font-serif text-[22px] transition group-hover:text-[#A58B65]">
                        {product.title}
                      </h3>
                    </Link>

                    <p className="mt-2 line-clamp-2 text-[11px] leading-6 text-[#77746B]">
                      {product.description}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-lg font-semibold">
                      {formatPrice(product.price)}
                    </p>

                    {product.compareAtPrice &&
                      product.compareAtPrice > product.price && (
                        <p className="mt-1 text-xs text-[#898478] line-through">
                          {formatPrice(product.compareAtPrice)}
                        </p>
                      )}

                    <p className="mt-2 flex items-center justify-end gap-1 text-[10px] text-[#77746B]">
                      <Star
                        size={11}
                        fill="#A58B65"
                        strokeWidth={0}
                      />
                      {Number(product.averageRating || 0).toFixed(1)}
                      <span>({product.reviewCount || 0})</span>
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-[#E8E2D7] pt-4">
                  <span className="text-[9px] tracking-wide text-[#898478]">
                    {product.totalSales || 0} SALES
                  </span>

                  <Link
                    href={`/products/${product._id}`}
                    className="flex items-center gap-2 text-[10px] font-semibold transition hover:text-[#A58B65]"
                  >
                    VIEW DETAILS <ArrowUpRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        ) : (
          <div className="border border-[#E0D9CD] bg-[#F1EDE4] px-6 py-14 text-center">
            <PackageSearch
              size={36}
              className="mx-auto text-[#A58B65]"
            />

            <h3 className="mt-5 font-serif text-2xl">
              No approved products yet.
            </h3>

            <p className="mx-auto mt-3 max-w-md text-xs leading-6 text-[#77746B]">
              Our featured collection will appear here as soon as creators
              publish products and they are approved by the marketplace.
            </p>

            <Link
              href="/become-seller"
              className="mt-6 inline-flex items-center gap-2 bg-[#292821] px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#A58B65]"
            >
              Become a Seller <ArrowUpRight size={14} />
            </Link>
          </div>
        )}
      </section>

      {/* Trending Products */}
      <section className="relative overflow-hidden bg-[#F1EDE4] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="mb-12 flex flex-col justify-between gap-6 sm:flex-row sm:items-end"
          >
            <div>
              <div className="mb-5 inline-flex items-center gap-2 border border-[#D8CBB5] px-4 py-2">
                <Sparkles size={13} className="text-[#A58B65]" />

                <span className="text-[9px] font-semibold tracking-[0.2em] text-[#A58B65]">
                  COMMUNITY FAVORITES
                </span>
              </div>

              <h2 className="font-serif text-4xl tracking-tight sm:text-5xl">
                Trending <span className="italic text-[#A58B65]">now.</span>
              </h2>

              <p className="mt-4 max-w-md text-[12px] leading-7 text-[#77746B]">
                Explore the digital products customers love most, ranked by
                real marketplace sales.
              </p>
            </div>

            <Link
              href="/explore?sort=popular"
              className="group inline-flex items-center gap-3 border-b border-[#292821] pb-2 text-[10px] font-semibold tracking-wider transition hover:border-[#A58B65] hover:text-[#A58B65]"
            >
              EXPLORE BESTSELLERS
              <ArrowUpRight
                size={15}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </motion.div>

          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <Loader2
                size={32}
                className="animate-spin text-[#A58B65]"
              />
            </div>
          ) : trendingProducts.length > 0 ? (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
              {trendingProducts.map((product, index) => (
                <motion.article
                  key={product._id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.08,
                  }}
                  whileHover={{ y: -7 }}
                  className="group"
                >
                  <Link
                    href={`/products/${product._id}`}
                    className="relative block overflow-hidden bg-[#EAE2D4]"
                  >
                    <ProductImage
                      product={product}
                      className="h-[250px] w-full object-cover transition duration-700 group-hover:scale-105"
                    />

                    <div className="absolute left-4 top-4 flex items-center gap-2 bg-[#292821] px-3 py-2 text-white">
                      <Star
                        size={11}
                        fill="#C5AD87"
                        strokeWidth={0}
                        className="text-[#C5AD87]"
                      />

                      <span className="text-[9px] font-semibold tracking-widest">
                        BESTSELLER
                      </span>
                    </div>

                    <div className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center bg-[#F8F6F1] transition duration-300 group-hover:bg-[#292821] group-hover:text-white">
                      <ArrowUpRight size={17} />
                    </div>
                  </Link>

                  <div className="border-b border-[#DCD4C7] pb-5 pt-5">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A58B65]">
                      {product.category}
                    </p>

                    <Link href={`/products/${product._id}`}>
                      <h3 className="mt-3 line-clamp-1 font-serif text-[21px] transition group-hover:text-[#A58B65]">
                        {product.title}
                      </h3>
                    </Link>

                    <div className="mt-4 flex items-center justify-between">
                      <div>
                        <span className="text-lg font-semibold">
                          {formatPrice(product.price)}
                        </span>

                        {product.compareAtPrice &&
                          product.compareAtPrice > product.price && (
                            <span className="ml-2 text-xs text-[#898478] line-through">
                              {formatPrice(product.compareAtPrice)}
                            </span>
                          )}
                      </div>

                      <span className="flex items-center gap-1 text-[10px] text-[#77746B]">
                        <Star
                          size={12}
                          fill="#A58B65"
                          strokeWidth={0}
                        />

                        {Number(product.averageRating || 0).toFixed(1)}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center justify-between">
                      <div>
                        <p className="text-[9px] tracking-[0.12em] text-[#898478]">
                          MARKETPLACE PERFORMANCE
                        </p>

                        <p className="mt-1 text-xs font-semibold text-[#292821]">
                          {product.totalSales || 0} sales
                        </p>
                      </div>

                      <Link
                        href={`/products/${product._id}`}
                        className="inline-flex items-center gap-2 text-[9px] font-semibold tracking-wider transition hover:text-[#A58B65]"
                      >
                        DETAILS
                        <ArrowUpRight size={14} />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="border border-[#DED5C5] bg-[#F8F6F1] px-6 py-14 text-center">
              <PackageSearch
                size={36}
                className="mx-auto text-[#A58B65]"
              />

              <h3 className="mt-5 font-serif text-2xl">
                Popular products are on their way.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-xs leading-7 text-[#77746B]">
                As customers discover and purchase products, the most popular
                creations will appear in this collection.
              </p>

              <Link
                href="/explore"
                className="mt-6 inline-flex items-center gap-2 bg-[#292821] px-6 py-3 text-[10px] font-semibold text-white transition hover:bg-[#A58B65]"
              >
                EXPLORE PRODUCTS
                <ArrowUpRight size={14} />
              </Link>
            </div>
          )}

          <div className="mt-10 flex items-center justify-center gap-3 text-center">
            <span className="h-px w-10 bg-[#D1C4AE]" />

            <p className="text-[9px] tracking-[0.17em] text-[#898478]">
              RANKED BY ACTUAL PRODUCT SALES
            </p>

            <span className="h-px w-10 bg-[#D1C4AE]" />
          </div>
        </div>
      </section>

      {/* AI Recommendations */}
      <AIRecommendations />

      {/* Why PixelMart */}
      <section className="bg-[#292821] px-6 py-20 text-white lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C5AD87]">
                THE PIXELMART DIFFERENCE
              </p>

              <h2 className="mt-5 max-w-xl font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                More than a marketplace.
                <span className="italic text-[#C5AD87]">
                  {" "}
                  A place to create.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-[12px] leading-8 text-white/55">
                We believe great ideas deserve great resources. PixelMart
                brings creators and curious minds together through thoughtfully
                made digital products, secure purchases and transparent product
                information.
              </p>

              <Link
                href="/about"
                className="mt-8 inline-flex items-center gap-3 border-b border-[#C5AD87] pb-2 text-[10px] font-semibold tracking-wide text-[#E9DDC8] transition hover:text-white"
              >
                DISCOVER OUR STORY <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="grid gap-8 sm:grid-cols-3 lg:gap-7">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -5 }}
                    className="border-t border-white/20 pt-6"
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={25}
                        strokeWidth={1.3}
                        className="text-[#C5AD87]"
                      />

                      <span className="text-[10px] text-white/35">
                        {benefit.number}
                      </span>
                    </div>

                    <h3 className="mt-7 font-serif text-[23px] leading-tight">
                      {benefit.title}
                    </h3>

                    <p className="mt-4 text-[11px] leading-7 text-white/50">
                      {benefit.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Creator CTA */}
      <section className="relative overflow-hidden bg-[#EAE2D4] px-6 py-20 text-center lg:py-28">
        <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full border border-[#D6C7B0]" />

        <div className="absolute -bottom-24 -right-12 h-72 w-72 rounded-full border border-[#D6C7B0]" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-2xl"
        >
          <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
            FOR INDEPENDENT CREATORS
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
            Your creativity deserves a place.
          </h2>

          <p className="mx-auto mt-5 max-w-md text-[12px] leading-7 text-[#77746B]">
            Turn your ideas into digital products. Share your work, reach new
            audiences and grow your creative journey with PixelMart.
          </p>

          <Link
            href="/become-seller"
            className="mt-9 inline-flex items-center gap-3 bg-[#645e32] px-8 py-4 text-[10px] font-semibold tracking-wide text-white transition hover:bg-[#A58B65]"
          >
            BECOME A SELLER <ArrowUpRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* Explore CTA */}
      <section className="px-6 py-20 text-center lg:py-24">
        <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A58B65]">
          STAY INSPIRED
        </p>

        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">
          Your next great idea starts here.
        </h2>

        <p className="mx-auto mt-5 max-w-lg text-[12px] leading-7 text-[#77746B]">
          Explore thoughtfully crafted digital resources and discover
          something worth creating.
        </p>

        <Link
          href="/explore"
          className="mt-8 inline-flex items-center gap-3 border border-[#292821] px-8 py-4 text-[10px] font-semibold tracking-wide transition hover:bg-[#5f5932] hover:text-white"
        >
          DISCOVER PIXELMART <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5DED2] bg-[#F1EDE4] px-6 py-14 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#292821] font-serif text-xl text-white">
                P.
              </span>

              <span className="font-serif text-3xl font-semibold tracking-tight">
                pixelmart<span className="text-[#A58B65]">.</span>
              </span>
            </Link>

            <p className="mt-5 max-w-sm text-[11px] leading-7 text-[#77746B]">
              A curated destination for digital products, creative resources
              and independent creators. Discover ideas worth bringing to life.
            </p>

            <div className="mt-7">
              <p className="text-[9px] font-semibold tracking-[0.22em] text-[#A58B65]">
                FOLLOW PIXELMART
              </p>

              <div className="mt-4 flex items-center gap-3">
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  title="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD4C7] bg-[#F8F6F1] text-[#292821] transition hover:-translate-y-1 hover:border-[#A58B65] hover:bg-[#292821] hover:text-white"
                >
                  <span className="text-lg font-bold">f</span>
                </a>

                <a
  href="https://github.com/halima-chowdhury-mahima"
  target="_blank"
  rel="noopener noreferrer"
  aria-label="GitHub"
  title="GitHub"
  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD4C7] bg-[#F8F6F1] text-[#292821] transition hover:-translate-y-1 hover:border-[#A58B65] hover:bg-[#292821] hover:text-white"
>
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="19"
    height="19"
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
  >
    <path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.56.1.76-.24.76-.54v-2.08c-3.1.67-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15.99 1.7 2.6 1.21 3.23.93.1-.72.39-1.21.7-1.49-2.47-.28-5.06-1.24-5.06-5.5 0-1.21.43-2.2 1.14-2.97-.12-.28-.5-1.41.11-2.94 0 0 .93-.3 3.05 1.13a10.6 10.6 0 0 1 5.55 0c2.12-1.43 3.05-1.13 3.05-1.13.61 1.53.23 2.66.11 2.94.71.77 1.14 1.76 1.14 2.97 0 4.27-2.59 5.21-5.07 5.49.4.35.75 1.02.75 2.06v3.06c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z" />
  </svg>
</a>

                <a
                  href="https://www.linkedin.com/in/halima-chowdhury-mahima/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD4C7] bg-[#F8F6F1] text-[#292821] transition hover:-translate-y-1 hover:border-[#A58B65] hover:bg-[#292821] hover:text-white"
                >
                  <span className="text-sm font-bold">in</span>
                </a>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.12em]">
              EXPLORE
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-[11px] text-[#77746B]">
              <Link href="/" className="transition hover:text-[#A58B65]">
                Home
              </Link>

              <Link
                href="/explore"
                className="transition hover:text-[#A58B65]"
              >
                Explore Products
              </Link>

              <Link href="/about" className="transition hover:text-[#A58B65]">
                About Us
              </Link>

              <Link
                href="/become-seller"
                className="transition hover:text-[#A58B65]"
              >
                Become a Seller
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.12em]">
              INFORMATION
            </h3>

            <div className="mt-6 flex flex-col gap-4 text-[11px] text-[#77746B]">
              <Link
                href="/contact"
                className="transition hover:text-[#A58B65]"
              >
                Contact
              </Link>

              <Link
                href="/support"
                className="transition hover:text-[#A58B65]"
              >
                Support Center
              </Link>

              <Link
                href="/privacy"
                className="transition hover:text-[#A58B65]"
              >
                Privacy Policy
              </Link>

              <Link
                href="/terms"
                className="transition hover:text-[#A58B65]"
              >
                Terms & Conditions
              </Link>

              <Link href="/login" className="transition hover:text-[#A58B65]">
                My Account
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 flex max-w-[1440px] flex-col justify-between gap-4 border-t border-[#DCD4C7] pt-6 text-[10px] text-[#898478] sm:flex-row">
          <p>© {CURRENT_YEAR} PixelMart. All rights reserved.</p>
          <p>Thoughtfully made for creators.</p>
        </div>
      </footer>

      {/* Home page Dark Mode Styles */}
      <style jsx global>{`
        .home-dark {
          background: #171713 !important;
          color: #eee9df !important;
          color-scheme: dark;
        }

        .home-dark [class*="bg-[#F8F6F1]"],
        .home-dark [class*="bg-white"],
        .home-dark [class*="bg-[#F1EDE4]"] {
          background-color: #22221d !important;
        }

        .home-dark [class*="bg-[#EAE2D4]"] {
          background-color: #302d25 !important;
        }

        .home-dark [class*="text-[#292821]"],
        .home-dark [class*="text-[#292821]"] a {
          color: #eee9df !important;
        }

        .home-dark [class*="text-[#77746B]"],
        .home-dark [class*="text-[#898478]"] {
          color: #b8b1a4 !important;
        }

        .home-dark [class*="border-[#E8E2D7]"],
        .home-dark [class*="border-[#E5DED2]"],
        .home-dark [class*="border-[#E7E0D4]"],
        .home-dark [class*="border-[#E0D9CD]"],
        .home-dark [class*="border-[#DED5C5]"],
        .home-dark [class*="border-[#DED6C9]"],
        .home-dark [class*="border-[#DCD4C7]"] {
          border-color: #403d33 !important;
        }

        .home-dark input,
        .home-dark textarea {
          color: #eee9df !important;
        }

        .home-dark input::placeholder {
          color: #999183 !important;
        }

        .home-dark header {
          background-color: rgba(29, 29, 24, 0.94) !important;
          border-color: #403d33 !important;
        }

        .home-dark header a:not([class*="text-white"]) {
          color: #e9e2d5;
        }

        .home-dark footer {
          background-color: #202019 !important;
          border-color: #403d33 !important;
        }

        .home-dark section[class*="bg-[#F1EDE4]"],
        .home-dark div[class*="bg-[#F1EDE4]"] {
          background-color: #202019 !important;
        }

        .home-dark [class*="shadow-"] {
          --tw-shadow-color: rgba(0, 0, 0, 0.25);
        }
      `}</style>
    </main>
  );
}