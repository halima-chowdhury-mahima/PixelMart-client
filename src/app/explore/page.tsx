
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  ArrowUpRight,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  ArrowDownUp,
  X,
  LayoutGrid,
  Code2,
  Palette,
  BookOpen,
  Layers3,
  Check,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { useCart } from "../context/CartContext";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

interface Product {
  _id: string;
  title: string;
  description: string;
  category: string;
  price: number;
  thumbnail: string;
  totalSales: number;
  averageRating: number;
  reviewCount: number;
  isFeatured: boolean;
  tags: string[];
}

interface ProductsResponse {
  success: boolean;
  data: Product[];
  message?: string;
}

const categoryIcons = [
  { name: "Website Templates", icon: Code2 },
  { name: "UI Kits", icon: Layers3 },
  { name: "Graphics", icon: Palette },
  { name: "E-books", icon: BookOpen },
  { name: "Illustrations", icon: Palette },
  { name: "Presentation Templates", icon: LayoutGrid },
  { name: "Source Code", icon: Code2 },
];

export default function ExplorePage() {
  const { addToCart, cartCount } = useCart();

  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All Products");
  const [sort, setSort] = useState("featured");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedProduct, setAddedProduct] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/api/products?limit=100&sort=newest`,
        { cache: "no-store" }
      );

      const result: ProductsResponse = await response.json();

      if (!response.ok || !result.success || !Array.isArray(result.data)) {
        throw new Error(result.message || "Unable to load products.");
      }

      setProducts(result.data);
    } catch (err) {
      console.error("Product loading error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading products."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/products?limit=100&sort=newest`,
          { cache: "no-store" }
        );

        const result: ProductsResponse = await response.json();

        if (!response.ok || !result.success || !Array.isArray(result.data)) {
          throw new Error(result.message || "Unable to load products.");
        }

        if (active) {
          setProducts(result.data);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to connect to the server."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void loadProducts();

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const availableCategories = Array.from(
      new Set(products.map((product) => product.category).filter(Boolean))
    );

    return [
      { name: "All Products", icon: LayoutGrid },
      ...availableCategories.map((name) => ({
        name,
        icon:
          categoryIcons.find((category) => category.name === name)?.icon ||
          ShoppingBag,
      })),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        product.title.toLowerCase().includes(keyword) ||
        product.description.toLowerCase().includes(keyword) ||
        product.category.toLowerCase().includes(keyword) ||
        (product.tags || []).some((tag) =>
          tag.toLowerCase().includes(keyword)
        );

      const matchesCategory =
        activeCategory === "All Products" ||
        product.category === activeCategory;

      return matchesSearch && matchesCategory;
    });

    if (sort === "low") {
      result = [...result].sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      result = [...result].sort((a, b) => b.price - a.price);
    }

    if (sort === "popular") {
      result = [...result].sort(
        (a, b) => b.totalSales - a.totalSales
      );
    }

    if (sort === "featured") {
      result = [...result].sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured)
      );
    }

    return result;
  }, [products, search, activeCategory, sort]);

  function handleAddToCart(product: Product) {
    addToCart({
      id: product._id,
      title: product.title,
      category: product.category,
      price: product.price,
      thumbnail: product.thumbnail,
    });

    setAddedProduct(product._id);

    window.setTimeout(() => {
      setAddedProduct((current) =>
        current === product._id ? "" : current
      );
    }, 1500);
  }

  return (
    <main className="min-h-screen bg-[#F8F6F1] text-[#292821]">
      {/* Announcement */}
      <div className="bg-[#292821] px-4 py-2.5 text-center text-[10px] font-medium tracking-[0.2em] text-[#E8DCC6]">
        A CURATED WORLD OF DIGITAL CREATIVITY
      </div>

      {/* Navigation */}
      <header className="sticky top-0 z-40 border-b border-[#E9E4DA] bg-[#F8F6F1]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-5 lg:px-12">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center bg-[#292821] font-serif text-xl text-white">
              P.
            </span>
            <span className="text-[22px] font-semibold tracking-[-0.06em]">
              pixelmart<span className="text-[#A58B65]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-10 text-[13px] font-medium text-[#77746B] md:flex">
            <Link href="/" className="transition hover:text-[#A58B65]">
              Home
            </Link>
            <Link href="/explore" className="text-[#A58B65]">
              Explore
            </Link>
            <Link
              href="/become-seller"
              className="transition hover:text-[#A58B65]"
            >
              Become a Seller
            </Link>
            <Link
              href="/about"
              className="transition hover:text-[#A58B65]"
            >
              Our Story
            </Link>
          </div>

          <div className="flex shrink-0 items-center gap-4 sm:gap-5">
            <Link
              href="/cart"
              className="relative flex items-center gap-2 text-sm transition hover:text-[#A58B65]"
            >
              <ShoppingCart size={19} />
              <span className="hidden sm:inline">Cart</span>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#292821] px-1 text-[10px] text-white">
                {cartCount}
              </span>
            </Link>

            <Link
              href="/login"
              className="hidden text-[13px] font-medium sm:block"
            >
              Sign in
            </Link>

            <Link
              href="/register"
              className="bg-[#5c5733] px-4 py-3 text-[12px] font-medium text-white transition hover:bg-[#A58B65] sm:px-5"
            >
              Get Started
              <ArrowUpRight className="ml-2 inline" size={14} />
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="border-b border-[#E9E4DA] bg-[#F1EDE4]">
        <div className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-24">
          <div className="grid items-end gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <div className="mb-7 flex items-center gap-3 text-[10px] font-semibold tracking-[0.25em] text-[#A58B65]">
                <Sparkles size={15} />
                THE PIXELMART COLLECTION
              </div>

              <h1 className="max-w-4xl font-serif text-5xl leading-[1.08] tracking-[-0.045em] sm:text-6xl lg:text-[82px]">
                Find your next
                <br />
                <span className="italic text-[#A58B65]">
                  creative essential.
                </span>
              </h1>

              <p className="mt-7 max-w-lg text-[14px] leading-8 text-[#77746B]">
                Thoughtfully made digital resources. Exceptional ideas.
                Independent creators. All in one inspiring place.
              </p>
            </div>

            <div className="border-l border-[#D8CFC0] pl-6">
              <p className="font-serif text-4xl">
                {String(products.length).padStart(2, "0")}
              </p>
              <p className="mt-2 text-[10px] tracking-[0.18em] text-[#77746B]">
                AVAILABLE PRODUCTS
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="mt-12 flex max-w-3xl flex-col gap-3 sm:flex-row">
            <div className="flex flex-1 items-center border border-[#DED7CA] bg-white px-5 py-1">
              <Search size={19} className="shrink-0 text-[#A58B65]" />

              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="What are you looking for?"
                className="w-full bg-transparent px-4 py-4 text-[13px] outline-none placeholder:text-[#A7A195]"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="text-[#77746B] hover:text-black"
                >
                  <X size={17} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileFilters(!mobileFilters)}
              className="flex items-center justify-center gap-2 border border-[#292821] bg-[#292821] px-8 py-4 text-[12px] font-medium text-white transition hover:border-[#A58B65] hover:bg-[#A58B65]"
            >
              <SlidersHorizontal size={16} />
              {mobileFilters ? "Hide filters" : "Browse filters"}
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[10px] tracking-wide text-[#77746B]">
            <span>✓ Carefully curated</span>
            <span>✓ Instant digital access</span>
            <span>✓ Independent creators</span>
          </div>
        </div>
      </section>

      {/* Marketplace */}
      <section className="mx-auto max-w-[1440px] px-6 py-14 lg:px-12 lg:py-20">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A58B65]">
              DISCOVER SOMETHING NEW
            </p>
            <h2 className="mt-3 font-serif text-4xl tracking-tight sm:text-5xl">
              The marketplace
            </h2>
          </div>

          <div className="flex items-center gap-3 border-b border-[#D8CFC0] pb-2">
            <ArrowDownUp size={15} className="text-[#A58B65]" />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort products"
              className="bg-transparent text-[12px] outline-none"
            >
              <option value="featured">Featured products</option>
              <option value="popular">Most popular</option>
              <option value="low">Price: Low to High</option>
              <option value="high">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-[230px_1fr]">
          {/* Sidebar */}
          <aside className={`${mobileFilters ? "block" : "hidden"} lg:block`}>
            <div className="sticky top-28">
              <div className="flex items-center justify-between border-b border-[#DED7CA] pb-5">
                <h3 className="text-[12px] font-semibold tracking-[0.12em]">
                  CATEGORIES
                </h3>
                <span className="text-[10px] text-[#A58B65]">
                  {String(categories.length).padStart(2, "0")}
                </span>
              </div>

              <div className="mt-5 space-y-1">
                {categories.map((category) => {
                  const Icon = category.icon;
                  const active = activeCategory === category.name;

                  return (
                    <button
                      key={category.name}
                      type="button"
                      onClick={() => {
                        setActiveCategory(category.name);
                        setMobileFilters(false);
                      }}
                      className={`flex w-full items-center justify-between px-3 py-4 text-left text-[12px] transition ${
                        active
                          ? "bg-[#EDE7DC] font-semibold text-[#292821]"
                          : "text-[#77746B] hover:bg-[#F1EDE4] hover:text-[#292821]"
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon size={16} className="text-[#A58B65]" />
                        {category.name}
                      </span>
                      {active && <Check size={15} />}
                    </button>
                  );
                })}
              </div>

              <div className="mt-10 border-t border-[#DED7CA] pt-7">
                <p className="text-[10px] font-semibold tracking-[0.18em] text-[#A58B65]">
                  A NOTE TO CREATORS
                </p>

                <h3 className="mt-4 font-serif text-2xl leading-snug">
                  Your next idea belongs here.
                </h3>

                <p className="mt-3 text-[12px] leading-6 text-[#77746B]">
                  Share your work with a community that appreciates creativity.
                </p>

                <Link
                  href="/become-seller"
                  className="mt-5 inline-flex items-center gap-2 text-[11px] font-semibold"
                >
                  Become a seller <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
          </aside>

          {/* Products */}
          <div>
            <div className="mb-7 flex items-center justify-between border-b border-[#DED7CA] pb-5">
              <p className="text-[12px] text-[#77746B]">
                Showing{" "}
                <span className="font-semibold text-[#292821]">
                  {filteredProducts.length}
                </span>{" "}
                approved products
              </p>

              <span className="hidden text-[10px] tracking-[0.16em] text-[#A58B65] sm:block">
                MADE TO INSPIRE
              </span>
            </div>

            {/* Loading */}
            {loading && (
              <div className="flex flex-col items-center justify-center border border-dashed border-[#D8CFC0] px-5 py-24 text-center">
                <Loader2
                  size={32}
                  className="animate-spin text-[#A58B65]"
                />
                <p className="mt-5 text-sm text-[#77746B]">
                  Loading products from PixelMart...
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="border border-dashed border-[#D8CFC0] px-5 py-20 text-center">
                <AlertCircle
                  size={32}
                  className="mx-auto text-red-500"
                />

                <h3 className="mt-5 font-serif text-2xl">
                  Could not load products.
                </h3>

                <p className="mx-auto mt-3 max-w-md text-[12px] leading-6 text-[#77746B]">
                  {error}. Make sure your PixelMart backend is running on port
                  5000.
                </p>

                <button
                  type="button"
                  onClick={fetchProducts}
                  className="mt-6 inline-flex items-center gap-2 bg-[#292821] px-6 py-3 text-[11px] text-white transition hover:bg-[#A58B65]"
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              </div>
            )}

            {/* Empty */}
            {!loading && !error && filteredProducts.length === 0 && (
              <div className="border border-dashed border-[#D8CFC0] px-5 py-24 text-center">
                <ShoppingBag
                  size={30}
                  className="mx-auto text-[#A58B65]"
                />

                <h3 className="mt-5 font-serif text-2xl">
                  {products.length === 0
                    ? "No products available yet."
                    : "Nothing found just yet."}
                </h3>

                <p className="mt-3 text-[12px] text-[#77746B]">
                  {products.length === 0
                    ? "Approved products from our creators will appear here."
                    : "Try a different keyword or explore another category."}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setActiveCategory("All Products");
                  }}
                  className="mt-6 bg-[#292821] px-6 py-3 text-[11px] text-white transition hover:bg-[#A58B65]"
                >
                  Reset filters
                </button>
              </div>
            )}

            {/* Product Grid */}
            {!loading && !error && filteredProducts.length > 0 && (
              <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProducts.map((product) => (
                  <article key={product._id} className="group">
                    <Link
                      href={`/products/${product._id}`}
                      className="relative block overflow-hidden bg-[#EAE5DC]"
                    >
                      <div className="aspect-[4/4.4] overflow-hidden">
                        {product.thumbnail ? (
                          <img
                            src={product.thumbnail}
                            alt={product.title}
                            loading="lazy"
                            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-[#A58B65]">
                            <ShoppingBag size={42} />
                          </div>
                        )}
                      </div>

                      {product.isFeatured && (
                        <span className="absolute left-4 top-4 bg-[#F8F6F1] px-3 py-2 text-[9px] font-semibold tracking-[0.13em]">
                          FEATURED
                        </span>
                      )}

                      <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center bg-[#F8F6F1] transition group-hover:bg-[#292821] group-hover:text-white">
                        <ArrowUpRight size={18} />
                      </span>
                    </Link>

                    <div className="pt-5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A58B65]">
                          {product.category}
                        </p>

                        <p className="text-[10px] text-[#77746B]">
                          {product.reviewCount > 0 &&
                          product.averageRating > 0
                            ? `★ ${product.averageRating.toFixed(1)}`
                            : "New product"}
                        </p>
                      </div>

                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link href={`/products/${product._id}`}>
                            <h3 className="font-serif text-[21px] leading-tight transition group-hover:text-[#A58B65]">
                              {product.title}
                            </h3>
                          </Link>

                          <p className="mt-2 text-[11px] text-[#77746B]">
                            Independent creator
                          </p>
                        </div>

                        <p className="shrink-0 text-[15px] font-semibold">
                          ${product.price.toFixed(2)}
                        </p>
                      </div>

                      <p className="mt-3 line-clamp-2 text-[11px] leading-6 text-[#898478]">
                        {product.description}
                      </p>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E9E4DA] pt-4">
                        <span className="text-[10px] text-[#77746B]">
                          {product.totalSales} purchases
                        </span>

                        <Link
                          href={`/products/${product._id}`}
                          className="flex items-center gap-2 text-[10px] font-semibold tracking-wide transition hover:text-[#A58B65]"
                        >
                          VIEW DETAILS <ArrowUpRight size={14} />
                        </Link>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        className={`mt-4 flex w-full items-center justify-center gap-2 border px-4 py-3 text-[11px] font-semibold transition ${
                          addedProduct === product._id
                            ? "border-[#A58B65] bg-[#A58B65] text-white"
                            : "border-[#292821] hover:bg-[#292821] hover:text-white"
                        }`}
                      >
                        {addedProduct === product._id ? (
                          <>
                            <Check size={15} />
                            ADDED TO CART
                          </>
                        ) : (
                          <>
                            <ShoppingBag size={15} />
                            ADD TO CART
                          </>
                        )}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Editorial CTA */}
      <section className="bg-[#292821] px-6 py-20 text-center text-white lg:py-24">
        <p className="text-[10px] font-semibold tracking-[0.25em] text-[#C5AD87]">
          FOR THE INDEPENDENT CREATIVE
        </p>

        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">
          Have something beautiful to share?
        </h2>

        <p className="mx-auto mt-5 max-w-md text-[12px] leading-7 text-white/55">
          Turn your creative work into something the world can discover.
        </p>

        <Link
          href="/become-seller"
          className="mt-8 inline-flex items-center gap-3 bg-[#C5AD87] px-7 py-4 text-[11px] font-semibold text-[#292821] transition hover:bg-white"
        >
          START SELLING <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E9E4DA] bg-[#F1EDE4] px-6 py-10">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-5 sm:flex-row sm:items-center lg:px-6">
          <Link href="/" className="font-serif text-2xl font-semibold">
            pixelmart<span className="text-[#A58B65]">.</span>
          </Link>

          <p className="text-[11px] text-[#77746B]">
            © 2026 PixelMart. Thoughtfully made for creators.
          </p>

          <div className="flex gap-6 text-[11px] text-[#77746B]">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/contact">Contact</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
