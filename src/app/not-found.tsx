import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Search,
} from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-xl">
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
            moved, or the link might be incorrect.
          </p>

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

        <div className="mt-6 text-center">
          <Link
            href="/contact"
            className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-charcoal"
          >
            Need help? Contact support
            <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    </main>
  );
}