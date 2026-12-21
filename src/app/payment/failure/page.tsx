
"use client";

import Link from "next/link";
import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Headphones,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";

function PaymentFailureContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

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
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
            <AlertCircle className="h-10 w-10 text-red-500" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
            Payment unsuccessful
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
            We couldn&apos;t process your payment.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
            Your payment attempt was not confirmed as successful.
            This may happen because of insufficient funds, incorrect
            payment details, or a temporary payment provider issue.
          </p>

          {orderId && (
            <div className="mt-6 rounded-xl border border-border bg-cream p-4 text-left">
              <p className="text-xs text-muted">Order reference</p>
              <p className="mt-1 break-all text-sm font-medium text-charcoal">
                {orderId}
              </p>
            </div>
          )}

          <div className="mt-8 rounded-2xl border border-border bg-cream p-5 text-left">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold" />

              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Your payment security matters
                </p>

                <p className="mt-1 text-xs leading-6 text-muted">
                  PixelMart confirms purchases only after receiving
                  payment confirmation from the payment provider.
                  If money was deducted, check your payment account
                  before attempting another payment.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-2xl bg-soft p-4 text-left">
            <div className="flex items-start gap-3">
              <RefreshCw className="mt-0.5 h-5 w-5 shrink-0 text-gold" />

              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Your cart is preserved
                </p>

                <p className="mt-1 text-xs leading-6 text-muted">
                  Your selected products remain in your cart.
                  You can return to checkout after checking your
                  payment status.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/checkout"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gold"
            >
              <RefreshCw size={16} />
              Try Again
            </Link>

            <Link
              href="/explore"
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border px-6 py-3.5 text-sm font-semibold text-charcoal transition hover:bg-cream"
            >
              <ShoppingBag size={16} />
              Explore Products
            </Link>
          </div>

          <Link
            href="/contact"
            className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-gold"
          >
            <Headphones size={16} />
            Need help? Contact support
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-charcoal"
          >
            <ArrowLeft size={14} />
            Back to homepage
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function PaymentFailurePage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-cream">
          <p className="text-sm text-muted">Loading payment details...</p>
        </main>
      }
    >
      <PaymentFailureContent />
    </Suspense>
  );
}
