import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Home,
  LockKeyhole,
  ShieldAlert,
  ShoppingBag,
  Store,
  ShieldCheck,
} from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-cream px-4 py-12">
      <div className="w-full max-w-xl">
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

        {/* Unauthorized Card */}
        <div className="rounded-3xl border border-border bg-surface p-7 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
            <ShieldAlert className="h-10 w-10 text-amber-600" />
          </div>

          <p className="mt-7 text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
            Access restricted
          </p>

          <h1 className="mt-3 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
            You don&apos;t have permission.
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
            Sorry, your current account does not have the required
            permissions to access this page. Please sign in with an
            authorized account or return to the marketplace.
          </p>

          {/* Security Information */}
          <div className="mt-8 rounded-2xl border border-border bg-cream p-5 text-left">
            <div className="flex items-start gap-3">
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-gold" />

              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Protected area
                </p>

                <p className="mt-1 text-xs leading-6 text-muted">
                  PixelMart uses role-based access control to protect
                  account-specific features and marketplace resources.
                </p>
              </div>
            </div>

            <div className="mt-5 space-y-4 border-t border-border pt-5">
              <div className="flex items-center gap-3">
                <ShoppingBag size={17} className="text-gold" />

                <div>
                  <p className="text-xs font-semibold text-charcoal">
                    Buyer
                  </p>
                  <p className="text-xs text-muted">
                    Access buyer account features and purchases.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Store size={17} className="text-gold" />

                <div>
                  <p className="text-xs font-semibold text-charcoal">
                    Seller
                  </p>
                  <p className="text-xs text-muted">
                    Manage approved seller features and products.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck size={17} className="text-gold" />

                <div>
                  <p className="text-xs font-semibold text-charcoal">
                    Admin
                  </p>
                  <p className="text-xs text-muted">
                    Access authorized marketplace administration tools.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/login"
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-gold"
            >
              Sign In
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/"
              className="flex flex-1 items-center justify-center gap-2 rounded-full border border-border px-6 py-3.5 text-sm font-semibold text-charcoal transition hover:bg-cream"
            >
              <Home size={16} />
              Homepage
            </Link>
          </div>
        </div>

        {/* Explore Link */}
        <div className="mt-6 text-center">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-xs text-muted transition hover:text-charcoal"
          >
            <ArrowLeft size={14} />
            Continue exploring products
          </Link>
        </div>

        {/* Footer */}
        <p className="mt-10 text-center text-xs text-muted">
          © 2026 PixelMart. All rights reserved.
        </p>
      </div>
    </main>
  );
}