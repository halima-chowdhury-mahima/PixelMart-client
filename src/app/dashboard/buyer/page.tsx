
"use client";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Download,
  Heart,
  LayoutDashboard,
  LogOut,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  UserRound,
} from "lucide-react";

const stats = [
  {
    label: "Total Purchases",
    value: "12",
    change: "+2 this month",
    icon: ShoppingBag,
  },
  {
    label: "Downloads",
    value: "28",
    change: "Across all products",
    icon: Download,
  },
  {
    label: "Wishlist Items",
    value: "8",
    change: "Saved for later",
    icon: Heart,
  },
];

const purchases = [
  {
    id: "PM-1024",
    name: "The Minimal Portfolio",
    category: "Website Template",
    price: "$29.00",
    date: "Dec 12, 2026",
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300",
  },
  {
    id: "PM-1023",
    name: "Creative UI Kit",
    category: "UI Kit",
    price: "$19.00",
    date: "Dec 08, 2026",
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?w=300",
  },
  {
    id: "PM-1022",
    name: "Brand Identity Bundle",
    category: "Graphics",
    price: "$24.00",
    date: "Dec 02, 2026",
    status: "Completed",
    image:
      "https://images.unsplash.com/photo-1634942536790-253e7f2c9e1b?w=300",
  },
];

const recommendations = [
  {
    id: "1",
    name: "Modern Business Website",
    category: "Website Template",
    price: "$35",
    image:
      "https://images.unsplash.com/photo-1487014679447-9f8336841d58?w=400",
  },
  {
    id: "2",
    name: "Social Media Essentials",
    category: "Graphics",
    price: "$18",
    image:
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400",
  },
];

export default function BuyerDashboardPage() {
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

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/buyer"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <UserRound size={18} />
              My Profile
            </Link>

            <Link
              href="/explore"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <ShoppingBag size={18} />
              Explore Products
            </Link>

            <Link
              href="/checkout"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Package size={18} />
              Checkout
            </Link>
          </nav>

          <div className="mt-auto border-t border-border pt-5">
            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Settings size={18} />
              Settings
            </Link>

            <Link
              href="/login"
              className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <LogOut size={18} />
              Sign Out
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-8">
            <div>
              <p className="text-xs text-muted">Buyer Workspace</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                My Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <Link
                href="/explore"
                className="hidden items-center gap-2 rounded-full border border-border px-4 py-2.5 text-xs font-semibold text-charcoal transition hover:bg-cream sm:flex"
              >
                <Search size={15} />
                Explore
              </Link>

              <ProfileAvatar size={40} className="border border-border" />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
            {/* Welcome */}
            <section className="relative overflow-hidden rounded-3xl bg-charcoal p-7 text-white sm:p-10">
              <div className="relative z-10 max-w-xl">
                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                  <Sparkles size={13} />
                  Your creative space
                </div>

                <h2 className="font-serif text-3xl font-bold leading-tight sm:text-4xl">
                  Welcome back,
                  <br />
                  Creative Explorer.
                </h2>

                <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
                  Your digital collection is growing. Find your purchases,
                  download your resources, and discover something new.
                </p>

                <Link
                  href="/explore"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3 text-xs font-bold text-charcoal transition hover:bg-white"
                >
                  Discover Products
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -right-4 -top-12 h-56 w-56 rounded-full border border-white/10" />
              <div className="pointer-events-none absolute -bottom-28 right-32 h-64 w-64 rounded-full bg-[#A58B65]/20 blur-3xl" />
            </section>

            {/* Stats */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Your Activity
                </h2>
                <p className="mt-1 text-xs text-muted">
                  A quick look at your marketplace activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {stats.map((stat) => {
                  const Icon = stat.icon;

                  return (
                    <div
                      key={stat.label}
                      className="rounded-2xl border border-border bg-surface p-5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-gold">
                          <Icon size={20} />
                        </div>
                        <ArrowUpRight size={17} className="text-muted" />
                      </div>

                      <p className="mt-5 text-xs text-muted">{stat.label}</p>
                      <p className="mt-1 font-serif text-3xl font-bold text-charcoal">
                        {stat.value}
                      </p>
                      <p className="mt-2 text-[11px] text-muted">
                        {stat.change}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Purchases */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Recent Purchases
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Your latest digital purchases.
                  </p>
                </div>

                <Link
                  href="/profile"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  View all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {purchases.map((purchase, index) => (
                  <div
                    key={purchase.id}
                    className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5 ${
                      index !== purchases.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <img
                      src={purchase.image}
                      alt={purchase.name}
                      className="h-16 w-full rounded-xl object-cover sm:w-20"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-charcoal">
                        {purchase.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {purchase.category} · {purchase.date}
                      </p>
                      <p className="mt-1 text-[10px] text-muted">
                        Order: {purchase.id}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right">
                        <p className="text-sm font-bold text-charcoal">
                          {purchase.price}
                        </p>
                        <span className="mt-1 inline-block rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                          {purchase.status}
                        </span>
                      </div>

                      <button
                        type="button"
                        aria-label={`Download ${purchase.name}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
                      >
                        <Download size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Recommendations */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    You Might Also Like
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Discover more resources for your next project.
                  </p>
                </div>

                <Link
                  href="/explore"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  Explore all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                {recommendations.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    className="group overflow-hidden rounded-2xl border border-border bg-surface transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-44 w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                    />

                    <div className="flex items-center justify-between p-5">
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-muted">
                          {product.category}
                        </p>
                        <h3 className="mt-1 text-sm font-semibold text-charcoal">
                          {product.name}
                        </h3>
                      </div>

                      <p className="font-serif text-lg font-bold text-charcoal">
                        {product.price}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                  <BookOpen size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-charcoal">
                    Have something creative to sell?
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted">
                    Start your creator journey and share your work with the
                    PixelMart community.
                  </p>
                </div>
              </div>

              <Link
                href="/become-seller"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
              >
                Become a Seller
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
