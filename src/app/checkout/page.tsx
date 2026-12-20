
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  Mail,
  MapPin,
  Package,
  ShieldCheck,
  ShoppingBag,
  Tag,
  User,
  Loader2,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../context/CartContext";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export default function CheckoutPage() {
  const { items, subtotal, cartCount } = useCart();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [coupon, setCoupon] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    if (!items.length) {
      toast.error("Your cart is empty. Add products before checkout.");
      return;
    }

    if (!API_URL) {
      toast.error("API URL is not configured. Check your client environment.");
      return;
    }

    setLoading(true);

    try {
      // Get Better Auth JWT
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.error("Please log in again to continue.");
        setLoading(false);
        return;
      }

      // Create order from actual cart products
      const orderResponse = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            quantity: item.quantity,
          })),
          paymentMethod: "stripe",
        }),
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok || !orderResult.success) {
        throw new Error(
          orderResult.message || "Unable to create your order."
        );
      }

      const orderId = orderResult.data?._id;

      if (!orderId) {
        throw new Error("Order created, but order ID was not returned.");
      }

      // Create Stripe Checkout Session
      const paymentResponse = await fetch(
        `${API_URL}/api/payments/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ orderId }),
        }
      );

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok || !paymentResult.success) {
        throw new Error(
          paymentResult.message || "Unable to start Stripe payment."
        );
      }

      const checkoutUrl = paymentResult.data?.checkoutUrl;

      if (!checkoutUrl) {
        throw new Error("Stripe Checkout URL was not returned.");
      }

      toast.success("Order created! Redirecting to secure payment...");

      // Redirect to Stripe hosted checkout
      window.location.assign(checkoutUrl);
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong during checkout."
      );

      setLoading(false);
    }
  }

  function handleApplyCoupon() {
    if (!coupon.trim()) {
      toast.info("Please enter a coupon code.");
      return;
    }

    toast.info("Coupon validation is not connected yet.");
  }

  return (
    <main className="min-h-screen bg-cream">
      <nav className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-lg font-bold text-white">
              P
            </div>
            <span className="font-serif text-2xl font-semibold text-charcoal">
              PixelMart
            </span>
          </Link>

          <div className="flex items-center gap-2 text-xs text-muted sm:gap-3 sm:text-sm">
            <LockKeyhole size={15} className="text-gold" />
            Secure Checkout
          </div>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-10">
          <Link
            href="/cart"
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted transition hover:text-charcoal"
          >
            <ArrowLeft size={16} />
            Back to cart
          </Link>

          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            ALMOST YOURS
          </p>

          <h1 className="mt-3 font-serif text-4xl text-charcoal sm:text-5xl">
            Checkout
          </h1>

          <p className="mt-4 text-sm leading-7 text-muted">
            Review your order and enter your details to continue.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
            <div className="space-y-7">
              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-gold">
                    <User size={20} />
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl text-charcoal">
                      Contact information
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Where should we send your order details?
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <label htmlFor="name" className="mb-2 block text-sm font-medium text-charcoal">
                      Full name
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-border px-4 focus-within:border-gold">
                      <User size={18} className="text-muted" />
                      <input
                        id="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Enter your full name"
                        autoComplete="name"
                        required
                        className="w-full bg-transparent py-4 text-sm text-charcoal outline-none placeholder:text-muted/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="mb-2 block text-sm font-medium text-charcoal">
                      Email address
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-border px-4 focus-within:border-gold">
                      <Mail size={18} className="text-muted" />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        className="w-full bg-transparent py-4 text-sm text-charcoal outline-none placeholder:text-muted/60"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="country" className="mb-2 block text-sm font-medium text-charcoal">
                      Country
                    </label>

                    <div className="flex items-center gap-3 rounded-xl border border-border px-4 focus-within:border-gold">
                      <MapPin size={18} className="text-muted" />
                      <input
                        id="country"
                        value={country}
                        onChange={(event) => setCountry(event.target.value)}
                        placeholder="Enter your country"
                        autoComplete="country-name"
                        required
                        className="w-full bg-transparent py-4 text-sm text-charcoal outline-none placeholder:text-muted/60"
                      />
                    </div>
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-gold">
                    <CreditCard size={20} />
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl text-charcoal">
                      Payment method
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Choose your available payment option.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-gold bg-soft p-5">
                  <div className="flex items-center gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-gold">
                      <CreditCard size={22} />
                    </div>

                    <div className="flex-1">
                      <p className="text-sm font-semibold text-charcoal">
                        Stripe
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Secure online card payment
                      </p>
                    </div>

                    <CheckCircle2 size={21} className="text-gold" />
                  </div>
                </div>

                <p className="mt-5 text-xs leading-6 text-muted">
                  You will be redirected to Stripe&apos;s secure hosted checkout
                  page. PixelMart does not collect or store your card details.
                </p>
              </section>
            </div>

            <aside className="space-y-6 lg:sticky lg:top-8">
              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-7">
                <div className="mb-7 flex items-center justify-between">
                  <h2 className="font-serif text-2xl text-charcoal">
                    Order summary
                  </h2>

                  <span className="rounded-full bg-soft px-3 py-1 text-xs text-charcoal">
                    {cartCount} items
                  </span>
                </div>

                {!items.length ? (
                  <div className="py-8 text-center">
                    <ShoppingBag size={32} className="mx-auto text-muted" />
                    <p className="mt-4 text-sm text-muted">
                      Your cart is empty.
                    </p>
                    <Link
                      href="/explore"
                      className="mt-4 inline-block text-sm font-semibold text-gold hover:text-charcoal"
                    >
                      Explore products
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {items.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-soft text-gold">
                          {item.thumbnail ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={item.thumbnail}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <Package size={24} />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold text-charcoal">
                            {item.title}
                          </h3>

                          <p className="mt-1 text-xs text-muted">
                            {item.category} · Qty: {item.quantity}
                          </p>

                          <p className="mt-2 text-sm font-semibold text-charcoal">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="my-7 border-t border-border" />

                <div>
                  <label htmlFor="coupon" className="mb-2 block text-sm font-medium text-charcoal">
                    Coupon code
                  </label>

                  <div className="flex gap-2">
                    <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border px-3">
                      <Tag size={16} className="shrink-0 text-muted" />
                      <input
                        id="coupon"
                        value={coupon}
                        onChange={(event) => setCoupon(event.target.value)}
                        placeholder="Enter code"
                        className="w-full min-w-0 bg-transparent py-3 text-sm text-charcoal outline-none placeholder:text-muted/60"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="rounded-xl border border-border px-4 text-sm font-semibold text-charcoal transition hover:bg-soft"
                    >
                      Apply
                    </button>
                  </div>
                </div>

                <div className="my-7 border-t border-border" />

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-muted">
                    <span>Platform fee</span>
                    <span>Included</span>
                  </div>

                  <div className="flex justify-between border-t border-border pt-5 text-base font-semibold text-charcoal">
                    <span>Total</span>
                    <span>${subtotal.toFixed(2)} USD</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading || !items.length}
                  className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal py-4 text-sm font-semibold text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={17} className="animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Continue to payment
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>

                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted">
                  <LockKeyhole size={14} />
                  Secure checkout experience
                </div>

                <div className="mt-5 rounded-xl bg-cream p-4">
                  <div className="flex items-start gap-3">
                    <ShieldCheck size={19} className="mt-0.5 shrink-0 text-gold" />

                    <p className="text-xs leading-6 text-muted">
                      Digital products will be available through your account
                      after successful payment processing.
                    </p>
                  </div>
                </div>
              </section>

              <Link
                href="/explore"
                className="flex items-center justify-center gap-2 text-sm text-muted transition hover:text-charcoal"
              >
                <ShoppingBag size={16} />
                Continue exploring products
              </Link>
            </aside>
          </div>
        </form>
      </div>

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
