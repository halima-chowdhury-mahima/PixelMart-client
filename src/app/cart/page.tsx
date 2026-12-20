
"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const {
    items,
    cartCount,
    subtotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const handleQuantityChange = (
    id: string,
    title: string,
    quantity: number,
  ) => {
    updateQuantity(id, quantity);
    toast.success(`${title} quantity updated.`);
  };

  const handleRemove = (id: string, title: string) => {
    removeFromCart(id);
    toast.success(`${title} removed from cart.`);
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.warning("Your cart is empty.");
      return;
    }

    toast.info("Preparing your secure checkout...");
  };

  return (
    <main className="min-h-screen bg-cream">
      <nav className="border-b border-border bg-surface">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
          <Link href="/" className="font-serif text-2xl font-semibold text-charcoal">
            PixelMart.
          </Link>
          <span className="flex items-center gap-2 text-sm text-muted">
            <ShoppingBag size={17} />
            Your Cart
          </span>
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
        <Link
          href="/explore"
          className="mb-7 inline-flex items-center gap-2 text-sm text-muted hover:text-charcoal"
        >
          <ArrowLeft size={16} />
          Continue shopping
        </Link>

        <div className="mb-10">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold">
            YOUR SELECTION
          </p>
          <h1 className="mt-3 font-serif text-4xl text-charcoal sm:text-5xl">
            Shopping Cart
          </h1>
          <p className="mt-3 text-sm text-muted">
            {cartCount} {cartCount === 1 ? "item" : "items"} in your cart
          </p>
        </div>

        {items.length === 0 ? (
          <section className="rounded-2xl border border-border bg-surface px-6 py-20 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-soft text-gold">
              <ShoppingBag size={30} />
            </div>
            <h2 className="mt-6 font-serif text-2xl text-charcoal">
              Your cart is empty
            </h2>
            <p className="mt-3 text-sm text-muted">
              Discover creative digital products and add your favourites.
            </p>
            <Link
              href="/explore"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-gold"
            >
              Explore products
              <ArrowRight size={17} />
            </Link>
          </section>
        ) : (
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
            <section className="space-y-4">
              {items.map((item) => (
                <article
                  key={item.id}
                  className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 sm:flex-row sm:items-center"
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-soft sm:w-36">
                    {item.thumbnail ? (
                      <Image
                        src={item.thumbnail}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 144px"
                        className="object-cover"
                        unoptimized
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-gold">
                        <ShoppingBag size={28} />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-gold">{item.category}</p>
                    <h2 className="mt-2 font-serif text-xl text-charcoal">
                      {item.title}
                    </h2>
                    <p className="mt-2 text-sm font-semibold text-charcoal">
                      ${item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    <div className="flex items-center gap-3 rounded-xl border border-border px-3 py-2">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.title,
                            item.quantity - 1,
                          )
                        }
                        className="text-muted hover:text-charcoal disabled:opacity-30"
                      >
                        <Minus size={15} />
                      </button>

                      <span className="min-w-5 text-center text-sm font-semibold text-charcoal">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        aria-label="Increase quantity"
                        disabled={item.quantity >= 10}
                        onClick={() =>
                          handleQuantityChange(
                            item.id,
                            item.title,
                            item.quantity + 1,
                          )
                        }
                        className="text-muted hover:text-charcoal disabled:opacity-30"
                      >
                        <Plus size={15} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="text-sm font-semibold text-charcoal">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>

                      <button
                        type="button"
                        onClick={() => handleRemove(item.id, item.title)}
                        aria-label={`Remove ${item.title}`}
                        className="text-muted transition hover:text-red-600"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </section>

            <aside className="rounded-2xl border border-border bg-surface p-6 lg:sticky lg:top-8">
              <h2 className="font-serif text-2xl text-charcoal">
                Order Summary
              </h2>

              <div className="my-6 space-y-4 border-b border-border pb-6 text-sm">
                <div className="flex justify-between text-muted">
                  <span>Items</span>
                  <span>{cartCount}</span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>Subtotal</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>

                <div className="flex justify-between text-muted">
                  <span>Platform fee</span>
                  <span>Included in product pricing</span>
                </div>
              </div>

              <div className="flex justify-between text-lg font-semibold text-charcoal">
                <span>Total</span>
                <span>${subtotal.toFixed(2)} USD</span>
              </div>

              <Link
                href="/checkout"
                onClick={handleCheckout}
                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal py-4 text-sm font-semibold text-white transition hover:bg-gold"
              >
                Proceed to checkout
                <ArrowRight size={17} />
              </Link>

              <p className="mt-5 text-center text-xs leading-6 text-muted">
                Secure payment will be processed through Stripe.
              </p>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
