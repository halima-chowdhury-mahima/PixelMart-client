
"use client";
import ProfileAvatar from "@/app/components/ProfileAvatar";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Ban,
  Bell,
  CheckCircle2,
  Clock,
  CreditCard,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Package,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  Users,
  UserRound,
  XCircle,
} from "lucide-react";

const stats = [
  {
    label: "Total Users",
    value: "2,480",
    change: "+12.8% this month",
    icon: Users,
  },
  {
    label: "Total Products",
    value: "864",
    change: "24 awaiting review",
    icon: Package,
  },
  {
    label: "Total Orders",
    value: "1,296",
    change: "+8.4% this month",
    icon: ShoppingBag,
  },
  {
    label: "Platform Revenue",
    value: "$4,820",
    change: "10% platform commission",
    icon: CreditCard,
  },
];

const applications = [
  {
    id: "SA-1024",
    name: "Creative Studio",
    email: "creator@example.com",
    category: "Graphics & Design",
    date: "Dec 15, 2026",
  },
  {
    id: "SA-1023",
    name: "Pixel Craft",
    email: "pixel@example.com",
    category: "Website Templates",
    date: "Dec 14, 2026",
  },
  {
    id: "SA-1022",
    name: "Design Avenue",
    email: "design@example.com",
    category: "UI Kits",
    date: "Dec 12, 2026",
  },
];

const pendingProducts = [
  {
    id: "PR-205",
    name: "Modern Dashboard UI Kit",
    seller: "Creative Studio",
    category: "UI Kit",
    price: "$32",
  },
  {
    id: "PR-204",
    name: "Minimal Brand Identity",
    seller: "Pixel Craft",
    category: "Graphics",
    price: "$25",
  },
  {
    id: "PR-203",
    name: "Business Website Bundle",
    seller: "Design Avenue",
    category: "Website Template",
    price: "$45",
  },
];

const recentOrders = [
  {
    id: "PM-1024",
    buyer: "Alex Morgan",
    product: "Portfolio Template",
    amount: "$29.00",
    status: "Completed",
  },
  {
    id: "PM-1023",
    buyer: "Sarah Lee",
    product: "Creative UI Kit",
    amount: "$19.00",
    status: "Completed",
  },
  {
    id: "PM-1022",
    buyer: "Daniel Smith",
    product: "Brand Identity Bundle",
    amount: "$24.00",
    status: "Pending",
  },
];

const managementLinks = [
  {
    title: "Manage Users",
    description: "View and manage buyer and seller accounts.",
    href: "/dashboard/admin/users",
    icon: Users,
  },
  {
    title: "Manage Products",
    description: "Review, approve, or reject submitted products.",
    href: "/dashboard/admin/products",
    icon: Package,
  },
  {
    title: "Manage Orders",
    description: "Monitor marketplace orders and transactions.",
    href: "/dashboard/admin/orders",
    icon: ShoppingBag,
  },
  {
    title: "Seller Applications",
    description: "Review applications from new creators.",
    href: "/dashboard/admin/applications",
    icon: Store,
  },
  {
    title: "Manage Reviews",
    description: "Monitor customer reviews and feedback.",
    href: "/dashboard/admin/reviews",
    icon: MessageSquare,
  },
  {
    title: "Payment Management",
    description: "Review payment records and platform revenue.",
    href: "/dashboard/admin/payments",
    icon: CreditCard,
  },
];

export default function AdminDashboardPage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-border bg-surface px-5 py-7 lg:flex">
          <Link
            href="/"
            className="mb-8 font-serif text-2xl font-bold text-charcoal"
          >
            PixelMart<span className="text-gold">.</span>
          </Link>

          <div className="mb-8 rounded-2xl bg-charcoal p-4 text-white">
           <ProfileAvatar
  size={44}
  className="border border-white/20 bg-white/10 text-white"
/>
            <p className="mt-3 text-sm font-semibold">Administrator</p>
            <p className="mt-1 text-[10px] uppercase tracking-wider text-white/50">
              Platform control
            </p>
          </div>

          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted">
            Administration
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard/admin"
              className="flex items-center gap-3 rounded-xl bg-cream px-4 py-3 text-sm font-semibold text-charcoal"
            >
              <LayoutDashboard size={18} />
              Overview
            </Link>

            {managementLinks.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.title}
                  href={item.href}
                  className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-muted transition hover:bg-cream hover:text-charcoal"
                >
                  <Icon size={18} />
                  {item.title}
                </Link>
              );
            })}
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
              <p className="text-xs text-muted">Platform Management</p>
              <h1 className="mt-1 font-serif text-xl font-bold text-charcoal sm:text-2xl">
                Admin Dashboard
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Search"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
              >
                <Search size={17} />
              </button>

              <button
                type="button"
                aria-label="Notifications"
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border text-charcoal transition hover:bg-cream"
              >
                <Bell size={17} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              <ProfileAvatar size={40} className="border border-border" />
            </div>
          </header>

          <div className="mx-auto max-w-7xl space-y-8 px-5 py-8 sm:px-8">
            {/* Welcome */}
            <section className="rounded-3xl bg-charcoal p-7 text-white sm:p-9">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="max-w-xl">
                  <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#E8CFA8]">
                    <ShieldCheck size={13} />
                    Administration center
                  </div>

                  <h2 className="font-serif text-3xl font-bold sm:text-4xl">
                    Platform Overview.
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-white/65">
                    Monitor marketplace activity, manage users, review
                    products, and keep PixelMart running smoothly.
                  </p>
                </div>

                <Link
                  href="/"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-[#D8CBB5] px-5 py-3 text-xs font-bold text-charcoal transition hover:bg-white"
                >
                  Visit Marketplace
                  <ArrowRight size={15} />
                </Link>
              </div>
            </section>

            {/* Stats */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Marketplace Performance
                </h2>
                <p className="mt-1 text-xs text-muted">
                  A summary of your marketplace activity.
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

            {/* Management */}
            <section>
              <div className="mb-5">
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Platform Management
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Quick access to marketplace management sections.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {managementLinks.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      className="group rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:shadow-md"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cream text-gold">
                          <Icon size={20} />
                        </div>

                        <ArrowUpRight
                          size={17}
                          className="text-muted transition group-hover:text-gold"
                        />
                      </div>

                      <h3 className="mt-5 text-sm font-semibold text-charcoal">
                        {item.title}
                      </h3>

                      <p className="mt-2 text-xs leading-6 text-muted">
                        {item.description}
                      </p>
                    </Link>
                  );
                })}
              </div>
            </section>

            {/* Pending Applications */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Seller Applications
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Applications waiting for admin review.
                  </p>
                </div>

                <Link
                  href="/dashboard/admin/applications"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  View all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {applications.map((application, index) => (
                  <div
                    key={application.id}
                    className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5 ${
                      index !== applications.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                      <Store size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-charcoal">
                        {application.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {application.email}
                      </p>
                      <p className="mt-1 text-[10px] text-muted">
                        {application.category} · {application.date}
                      </p>
                    </div>

                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-700">
                      <Clock size={12} />
                      Pending
                    </span>

                    <Link
                      href="/dashboard/admin/applications"
                      className="inline-flex items-center justify-center gap-1 rounded-full border border-border px-4 py-2 text-xs font-semibold text-charcoal transition hover:bg-cream"
                    >
                      Review
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Pending Products */}
            <section>
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Products Awaiting Approval
                  </h2>
                  <p className="mt-1 text-xs text-muted">
                    Review newly submitted marketplace products.
                  </p>
                </div>

                <Link
                  href="/dashboard/admin/products"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  Manage products
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                {pendingProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className={`flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:p-5 ${
                      index !== pendingProducts.length - 1
                        ? "border-b border-border"
                        : ""
                    }`}
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                      <Package size={19} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-semibold text-charcoal">
                        {product.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted">
                        {product.seller} · {product.category}
                      </p>
                    </div>

                    <p className="text-sm font-bold text-charcoal">
                      {product.price}
                    </p>

                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-700">
                      <Clock size={12} />
                      Pending
                    </span>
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
                    Latest marketplace transactions.
                  </p>
                </div>

                <Link
                  href="/dashboard/admin/orders"
                  className="flex items-center gap-1 text-xs font-semibold text-gold hover:text-charcoal"
                >
                  View all
                  <ArrowRight size={14} />
                </Link>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
                <table className="w-full min-w-[650px] text-left">
                  <thead className="border-b border-border bg-cream">
                    <tr className="text-[10px] uppercase tracking-wider text-muted">
                      <th className="px-5 py-4 font-semibold">Order ID</th>
                      <th className="px-5 py-4 font-semibold">Buyer</th>
                      <th className="px-5 py-4 font-semibold">Product</th>
                      <th className="px-5 py-4 font-semibold">Amount</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>

                  <tbody>
                    {recentOrders.map((order) => (
                      <tr
                        key={order.id}
                        className="border-b border-border last:border-0"
                      >
                        <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                          {order.id}
                        </td>
                        <td className="px-5 py-4 text-xs text-charcoal">
                          {order.buyer}
                        </td>
                        <td className="px-5 py-4 text-xs text-muted">
                          {order.product}
                        </td>
                        <td className="px-5 py-4 text-xs font-semibold text-charcoal">
                          {order.amount}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                              order.status === "Completed"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Admin Notice */}
            <section className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-6 sm:flex-row sm:items-center">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream text-gold">
                <ShieldCheck size={21} />
              </div>

              <div className="flex-1">
                <h3 className="text-sm font-semibold text-charcoal">
                  Keep your marketplace secure
                </h3>
                <p className="mt-1 text-xs leading-6 text-muted">
                  Review seller applications, monitor product submissions,
                  and manage platform activity responsibly.
                </p>
              </div>

              <Link
                href="/contact"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-gold"
              >
                Support
                <ArrowRight size={14} />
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
