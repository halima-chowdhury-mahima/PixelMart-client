
"use client";

import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bell,
  CircleDollarSign,
  Clock,
  Download,
  Eye,
  LayoutDashboard,
  LogOut,
  Package,
  Plus,
  Settings,
  ShoppingBag,
  Star,
  Store,
  UserRound,
} from "lucide-react";

const stats = [
  {
    label: "Total Revenue",
    value: "$2,840",
    change: "+12.5% this month",
    icon: CircleDollarSign,
  },
  {
    label: "Total Sales",
    value: "146",
    change: "+18 this month",
    icon: ShoppingBag,
  },
  {
    label: "Active Products",
    value: "12",
    change: "2 pending approval",
    icon: Package,
  },
  {
    label: "Store Rating",
    value: "4.9",
    change: "Based on 38 reviews",
    icon: Star,
  },
];

const products = [
  {
    id: "1",
    name: "Minimal Portfolio Template",
    category: "Website Template",
    price: "$29",
    sales: 64,
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300",
  },
  {
    id: "2",
    name: "Creative UI Design Kit",
    category: "UI Kit",
    price: "$19",
    sales: 42,
    status: "Approved",
    image:
      "https://images.unsplash.com/photo-1558655146-d09347e92766?w=300",
  },
  {
    id: "3",
    name: "Brand Identity Collection",
    category: "Graphics",
    price: "$24",
    sales: 0,
    status: "Pending",
    image:
      "https://images.unsplash.com/photo-1634942536790-253e7f2c9e1b?w=300",
  },
];

const orders = [
  {
    id: "PM-1024",
    product: "Minimal Portfolio Template",
    date: "Dec 15, 2026",
    amount: "$29.00",
    status: "Completed",
  },
  {
    id: "PM-1023",
    product: "Creative UI Design Kit",
    date: "Dec 14, 2026",
    amount: "$19.00",
    status: "Completed",
  },
  {
    id: "PM-1022",
    product: "Minimal Portfolio Template",
    date: "Dec 12, 2026",
    amount: "$29.00",
    status: "Completed",
  },
];

export default function SellerDashboardPage() {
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

          <div className="mb-8 rounded-2xl bg-cream p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-white">
              <Store size={19} />
            </div>
            <p className="mt-3 text-sm font-semibold text-charcoal">
              Creative Studio
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-muted">
              Seller workspace
            </p>
          </div>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/seller"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            <Link
              href="/dashboard/seller/products"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <Package size={18} />
              My Products
            </Link>

            <Link
              href="/dashboard/seller/orders"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <ShoppingBag size={18} />
              Orders
            </Link>

            <Link
              href="/dashboard/seller/analytics"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <BarChart3 size={18} />
              Analytics
            </Link>

            <Link
              href="/profile"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
            >
              <UserRound size={18} />
              My Profile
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

        {/* Main */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="flex items-center justify-between border-b border-border bg-surface px-5 py-4 sm:px-8">
            <div>
              <p className="text-xs text-muted">Seller Workspace</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                Seller Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
              >
                <Bell size={17} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold" />
              </button>

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-soft font-serif font-bold text-charcoal">
                C
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
            {/* Welcome */}
            <section className="flex flex-col gap-5 rounded-3xl bg-charcoal p-7 text-white sm:flex-row sm:items-center sm:justify-between sm:p-9">
              <div className="max-w-xl">
                <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                  <Store size={13} />
                  Creator workspace
                </div>

                <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                  Build. Create. Earn.
                </h2>

                <p className="mt-3 text-sm leading-7 text-white/65">
                  Manage your digital products, track your sales, and grow
                  your creative business with PixelMart.
                </p>
              </div>

              <Link
                href="/dashboard/seller/products"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3.5 text-xs font-bold text-charcoal transition hover:bg-white"
              >
                <Plus size={16} />
                Add New Product
              </Link>
            </section>

            {/* Stats */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Store Performance
                </h2>
                <p className="mt-1 text-xs text-muted">
                  An overview of your store activity.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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

            {/* Earnings */}
            <section className="grid gap-5 xl:grid-cols-3">
              <div className="rounded-2xl border border-border bg-surface p-6 xl:col-span-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="font-serif text-xl font-bold text-charcoal">
                      Earnings Overview
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Your revenue breakdown.
                    </p>
                  </div>

                  <span className="rounded-full bg-cream px-3 py-1.5 text-[10px] font-semibold text-muted">
                    This month
                  </span>
                </div>

                <div className="mt-7 grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-cream p-5">
                    <p className="text-xs text-muted">Gross Sales</p>
                    <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
                      $1,000
                    </p>
                  </div>

                  <div className="rounded-xl bg-cream p-5">
                    <p className="text-xs text-muted">Your Earnings (90%)</p>
                    <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
                      $900
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-5">
                  <p className="text-xs text-muted">
                    PixelMart platform commission (10%)
                  </p>
                  <p className="text-sm font-semibold text-charcoal">$100</p>
                </div>

                <p className="mt-2 text-[10px] leading-5 text-muted">
                  Example figures for the dashboard preview. Actual earnings
                  will be calculated from completed orders.
                </p>
              </div>

              <div className="flex flex-col justify-between rounded-2xl bg-[#EAE2D4] p-6">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/70 text-gold">
                    <CircleDollarSign size={22} />
                  </div>

                  <h3 className="mt-5 font-serif text-2xl font-bold text-charcoal">
                    Keep creating.
                    <br />
                    Keep earning.
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-muted">
                    Every great digital product can become an opportunity to
                    grow your creative business.
                  </p>
                </div>

                <Link
                  href="/become-seller"
                  className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-charcoal transition hover:text-gold"
                >
                  Seller resources
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* Products */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Your Products
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Manage your published and pending products.
                  </p>
                </div>

                <Link
                  href="/dashboard/seller/products"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  Manage all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {products.map((product, index) => (
                  <div
                    key={product.id}
                    className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5 ${
                      index !== products.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-16 w-full rounded-xl object-cover sm:w-20"
                    />

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-charcoal">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {product.category} · {product.price}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-right">
                        <p className="text-xs font-semibold text-charcoal">
                          {product.sales} sales
                        </p>
                        <span
                          className={`mt-1 inline-block rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                            product.status === "Approved"
                              ? "bg-green-50 text-green-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {product.status}
                        </span>
                      </div>

                      <Link
                        href={`/products/${product.id}`}
                        aria-label={`View ${product.name}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
                      >
                        <Eye size={17} />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Recent Orders */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Recent Orders
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Latest purchases from your store.
                  </p>
                </div>

                <Link
                  href="/dashboard/seller/orders"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  View orders
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                <table className="w-full min-w-[600px] text-left">
                  <thead className="border-b border-border bg-cream">
                    <tr className="text-[10px] uppercase tracking-wider text-muted">
                      <th className="px-5 py-4 font-semibold">Order ID</th>
                      <th className="px-5 py-4 font-semibold">Product</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Amount</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {orders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                          {order.id}
                        </td>
                        <td className="px-5 py-4 text-xs text-charcoal">
                          {order.product}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted">
                          {order.date}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                          {order.amount}
                        </td>
                        <td className="px-5 py-4">
                          <span className="rounded-full bg-green-50 px-2.5 py-1 text-[10px] font-semibold text-green-700">
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Bottom CTA */}
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                  <Clock size={20} />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-charcoal">
                    Need help with your store?
                  </h3>
                  <p className="mt-1 text-xs leading-6 text-muted">
                    Contact our support team if you need assistance with
                    products, orders, or payments.
                  </p>
                </div>
              </div>

              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
              >
                Contact Support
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
