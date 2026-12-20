
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Package,
} from "lucide-react";

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-screen flex-col bg-cream">
      <nav className="border-b border-border bg-surface px-5 py-5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-lg font-bold text-white">
              P
            </div>
            <span className="font-serif text-2xl font-semibold text-charcoal">
              PixelMart
            </span>
          </Link>
          <span className="flex items-center gap-2 text-xs text-muted">
            <ShieldCheck size={16} className="text-gold" />
            Secure Checkout
          </span>
        </div>
      </nav>

      <section className="flex flex-1 items-center justify-center px-5 py-16">
        <div className="w-full max-w-xl rounded-3xl border border-border bg-surface p-7 text-center shadow-sm sm:p-12">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#E8F3E9]">
            <CheckCircle2 size={42} className="text-[#3D8750]" />
          </div>

          <p className="mt-8 text-xs font-semibold tracking-[0.22em] text-gold">
            PAYMENT CONFIRMATION
          </p>

          <h1 className="mt-4 font-serif text-4xl text-charcoal sm:text-5xl">
            Thank you!
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-8 text-muted">
            Your payment has been successfully processed. Your digital
            products will be available in your account once the order is
            confirmed.
          </p>

          <div className="my-9 rounded-2xl bg-cream p-6 text-left">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted">Order status</span>
              <span className="rounded-full bg-[#E8F3E9] px-3 py-1 text-xs font-semibold text-[#3D8750]">
                Payment successful
              </span>
            </div>
            <div className="my-5 border-t border-border" />
            <div className="flex items-center gap-3">
              <Package size={20} className="text-gold" />
              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Your digital order
                </p>
                <p className="mt-1 text-xs text-muted">
                  Order details will appear in your account.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <Link
              href="/profile"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal px-6 py-4 text-sm font-semibold text-white transition hover:bg-gold"
            >
              View my account
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/explore"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-6 py-4 text-sm font-semibold text-charcoal transition hover:bg-cream"
            >
              <ShoppingBag size={17} />
              Explore more products
            </Link>
          </div>

          <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
            <Download size={14} />
            Download access will be available after order confirmation.
          </p>
        </div>
      </section>

      <footer className="border-t border-border bg-surface px-5 py-7 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 text-xs text-muted sm:flex-row">
          <Link href="/" className="font-serif text-lg font-semibold text-charcoal">
            PixelMart.
          </Link>
          <p>© 2026 PixelMart. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
