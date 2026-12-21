
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  LockKeyhole,
  Package,
  ShieldCheck,
  ShoppingBag,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../context/CartContext";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

type CreateOrderResponse = {
  _id: string;
  total: number;
  paymentStatus: string;
  status: string;
};

type CheckoutSessionResponse = {
  orderId: string;
  sessionId: string;
  checkoutUrl: string;
};

async function readApiResponse<T>(response: Response): Promise<ApiResponse<T>> {
  const result: unknown = await response.json().catch(() => null);

  if (!result || typeof result !== "object") {
    throw new Error("The server returned an invalid response.");
  }

  return result as ApiResponse<T>;
}

export default function CheckoutPage() {
  const { items, subtotal, cartCount } = useCart();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (loading) return;

    if (!items.length) {
      toast.error("Your cart is empty. Add products before checkout.");
      return;
    }

    if (!API_URL) {
      toast.error("API URL is not configured.");
      return;
    }

    const invalidItem = items.some(
      (item) =>
        !item.id ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > 10
    );

    if (invalidItem) {
      toast.error("Your cart contains an invalid product or quantity.");
      return;
    }

    setLoading(true);

    try {
      const tokenResult = await authClient.token();
      const token = tokenResult.data?.token;

      if (!token) {
        toast.info("Please log in to continue checkout.");
        window.location.assign(
          `/login?callbackURL=${encodeURIComponent("/checkout")}`
        );
        return;
      }

      // Step 1: Create an order.
      // The backend fetches approved products and calculates real prices.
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

      const orderResult =
        await readApiResponse<CreateOrderResponse>(orderResponse);

      if (!orderResponse.ok || !orderResult.success || !orderResult.data?._id) {
        throw new Error(
          orderResult.message || "Unable to create your order."
        );
      }

      const orderId = orderResult.data._id;

      // Step 2: Create a Stripe Checkout Session.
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

      const paymentResult =
        await readApiResponse<CheckoutSessionResponse>(paymentResponse);

      if (
        !paymentResponse.ok ||
        !paymentResult.success ||
        !paymentResult.data?.checkoutUrl
      ) {
        throw new Error(
          paymentResult.message || "Unable to start Stripe payment."
        );
      }

      const checkoutUrl = paymentResult.data.checkoutUrl;

      // Only redirect to a Stripe-hosted HTTPS checkout URL.
      const stripeUrl = new URL(checkoutUrl);

      if (
        stripeUrl.protocol !== "https:" ||
        !stripeUrl.hostname.endsWith("stripe.com")
      ) {
        throw new Error("The payment provider returned an invalid URL.");
      }

      toast.success("Order created. Redirecting to secure payment...");

      window.location.assign(stripeUrl.toString());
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

          <div className="flex items-center gap-2 text-xs text-muted sm:text-sm">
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
            Review your products and continue to secure payment.
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_390px]">
            <div className="space-y-7">
              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="mb-7 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-soft text-gold">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <h2 className="font-serif text-2xl text-charcoal">
                      Buyer information
                    </h2>
                    <p className="mt-1 text-xs text-muted">
                      Your order will be associated with your signed-in account.
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-border bg-cream p-5">
                  <div className="flex items-start gap-3">
                    <CheckCircle2
                      size={20}
                      className="mt-0.5 shrink-0 text-gold"
                    />
                    <div>
                      <p className="text-sm font-semibold text-charcoal">
                        Account-based checkout
                      </p>
                      <p className="mt-2 text-xs leading-6 text-muted">
                        Sign in with your PixelMart Buyer account. Your order
                        and payment status will be linked to that account.
                      </p>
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
                      Secure online card payment.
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
                        Secure hosted checkout
                      </p>
                    </div>

                    <CheckCircle2 size={21} className="text-gold" />
                  </div>
                </div>

                <p className="mt-5 text-xs leading-6 text-muted">
                  You will be redirected to Stripe&apos;s secure checkout page.
                  PixelMart does not collect or store your card details.
                </p>
              </section>

              <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    size={19}
                    className="mt-0.5 shrink-0 text-gold"
                  />
                  <p className="text-xs leading-6 text-muted">
                    Product prices are recalculated by the server when your
                    order is created. The displayed cart subtotal is an
                    estimate until the server confirms the order total.
                  </p>
                </div>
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

                <div className="space-y-4 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>Subtotal (cart estimate)</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-muted">
                    <span>Platform fee</span>
                    <span>Included</span>
                  </div>

                  <p className="text-xs leading-5 text-muted">
                    Final amount will be confirmed by the server before
                    payment.
                  </p>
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
                    <ShieldCheck
                      size={19}
                      className="mt-0.5 shrink-0 text-gold"
                    />
                    <p className="text-xs leading-6 text-muted">
                      Digital products become available through your account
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
          <Link
            href="/"
            className="font-serif text-lg font-semibold text-charcoal"
          >
            PixelMart.
          </Link>
          <p>© 2026 PixelMart. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
