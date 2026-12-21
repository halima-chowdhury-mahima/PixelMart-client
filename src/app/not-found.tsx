import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Search,
  ShoppingBag,
  Store,
  Home,
  Mail,
} from "lucide-react";

const destinations = [
  {
    title: "Explore Products",
    description: "Discover digital products from creators.",
    href: "/explore",
    icon: Search,
  },
  {
    title: "My Account",
    description: "Manage your account and purchases.",
    href: "/dashboard/buyer",
    icon: ShoppingBag,
  },
  {
    title: "Become a Seller",
    description: "Start sharing your digital creations.",
    href: "/become-seller",
    icon: Store,
  },
];

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Brand */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="font-serif text-3xl font-bold tracking-tight text-charcoal"
          >
            PixelMart<span className="text-gold">.</span>
          </Link>

          <p className="mt-2 text-sm text-muted">
            Digital goods, beautifully made.
          </p>
        </div>

        {/* Error Card */}
        <div className="rounded-3xl border border-border bg-surface p-7 text-center shadow-sm sm:p-10">
          <div className="font-serif text-8xl font-bold tracking-tight text-gold sm:text-9xl">
            404
          </div>

          <div className="mx-auto mt-4 flex h-16 w-16 items-center justify-center rounded-full bg-soft">
            <Compass className="h-8 w-8 text-gold" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Page not found
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
            Looks like you&apos;re lost.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
            The page you are looking for doesn&apos;t exist, may have been
            moved, or the link might be incorrect. Let&apos;s help you find
            your way back to PixelMart.
          </p>

          {/* Main Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gold"
            >
              <ArrowLeft size={16} />
              Back to Home
            </Link>

            <Link
              href="/explore"
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border px-6 py-3.5 text-sm font-semibold text-charcoal transition hover:bg-cream"
            >
              <Search size={16} />
              Explore Products
            </Link>
          </div>
        </div>

        {/* Helpful Destinations */}
        <section className="mt-8">
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.2em] text-muted">
            WHERE WOULD YOU LIKE TO GO?
          </p>

          <div className="grid gap-3 sm:grid-cols-3">
            {destinations.map((destination) => {
              const Icon = destination.icon;

              return (
                <Link
                  key={destination.title}
                  href={destination.href}
                  className="group rounded-2xl border border-border bg-surface p-5 transition hover:-translate-y-1 hover:border-gold"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-gold transition group-hover:bg-gold group-hover:text-white">
                    <Icon size={19} />
                  </div>

                  <h2 className="mt-4 text-sm font-semibold text-charcoal">
                    {destination.title}
                  </h2>

                  <p className="mt-2 text-xs leading-6 text-muted">
                    {destination.description}
                  </p>

                  <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-gold">
                    Visit page
                    <ArrowRight
                      size={14}
                      className="transition group-hover:translate-x-1"
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Support */}
        <div className="mt-8 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-charcoal"
          >
            <Mail size={14} />
            Need help? Contact support
            <ArrowRight size={14} />
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-10 text-center text-xs text-muted">
          © 2026 PixelMart. All rights reserved.
        </p>

        <div className="mt-4 flex justify-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-charcoal"
          >
            <Home size={13} />
            Return to marketplace
          </Link>
        </div>
      </div>
    </main>
  );
}