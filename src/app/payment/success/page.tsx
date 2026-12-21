
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Download,
  ArrowRight,
  ShoppingBag,
  ShieldCheck,
  Package,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import { useCart } from "@/app/context/CartContext";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

type PaymentStatus = "pending" | "paid" | "failed" | "cancelled";

type PaymentResponse = {
  success: boolean;
  message?: string;
  data?: {
    orderId: string;
    status: PaymentStatus;
    amount: number;
    currency: string;
  };
};

type PageStatus =
  | "checking"
  | "paid"
  | "pending"
  | "failed"
  | "cancelled"
  | "error";

const MAX_ATTEMPTS = 15;
const RETRY_DELAY = 2000;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export default function PaymentSuccessPage() {
  const { clearCart } = useCart();

  const [status, setStatus] = useState<PageStatus>("checking");
  const [orderId, setOrderId] = useState("");
  const [amount, setAmount] = useState<number | null>(null);
  const [currency, setCurrency] = useState("usd");
  const [message, setMessage] = useState("");

  async function verifyPayment(
    currentOrderId: string,
    signal?: AbortSignal
  ) {
    if (!API_URL) {
      throw new Error("API URL is not configured.");
    }

    const tokenResult = await authClient.token();
    const token = tokenResult.data?.token;

    if (!token) {
      throw new Error("Please log in again to verify your payment.");
    }

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      if (signal?.aborted) return;

      const response = await fetch(
        `${API_URL}/api/payments/${encodeURIComponent(currentOrderId)}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          cache: "no-store",
          signal,
        }
      );

      const result: PaymentResponse = await response.json();

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Unable to verify payment status."
        );
      }

      const payment = result.data;

      if (payment.status === "paid") {
        if (signal?.aborted) return;

        setAmount(payment.amount);
        setCurrency(payment.currency || "usd");
        setStatus("paid");

        // Clear the cart only after backend confirms payment.
        clearCart();

        toast.success("Payment confirmed successfully!");
        return;
      }

      if (payment.status === "failed") {
        setStatus("failed");
        setMessage("Your payment was not successful.");
        return;
      }

      if (payment.status === "cancelled") {
        setStatus("cancelled");
        setMessage("This payment session was cancelled or expired.");
        return;
      }

      // Payment is still pending. Wait for Stripe webhook processing.
      if (attempt < MAX_ATTEMPTS - 1) {
        await wait(RETRY_DELAY);
      }
    }

    if (!signal?.aborted) {
      setStatus("pending");
      setMessage(
        "Your payment is still being processed. Please check your purchases again shortly."
      );
    }
  }

  useEffect(() => {
  const controller = new AbortController();

  const currentOrderId = new URLSearchParams(
    window.location.search
  ).get("orderId");

  Promise.resolve().then(() => {
    if (controller.signal.aborted) return;

    if (!currentOrderId) {
      setStatus("error");
      setMessage(
        "Order ID was not found in the payment confirmation URL."
      );
      return;
    }

    verifyPayment(currentOrderId, controller.signal);
  });

  return () => {
    controller.abort();
  };
}, []);

  const isPaid = status === "paid";

  const heading =
    status === "checking"
      ? "Verifying payment"
      : status === "paid"
        ? "Thank you!"
        : status === "pending"
          ? "Payment processing"
          : status === "failed"
            ? "Payment failed"
            : status === "cancelled"
              ? "Payment cancelled"
              : "Unable to verify payment";

  const description =
    status === "checking"
      ? "Please wait while we confirm your payment with our server."
      : status === "paid"
        ? "Your payment has been confirmed. Your order is now marked as completed."
        : message;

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
          <div
            className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${
              isPaid
                ? "bg-[#E8F3E9]"
                : status === "checking"
                  ? "bg-soft"
                  : "bg-[#FFF2E5]"
            }`}
          >
            {status === "checking" ? (
              <Loader2 size={38} className="animate-spin text-gold" />
            ) : isPaid ? (
              <CheckCircle2 size={42} className="text-[#3D8750]" />
            ) : (
              <AlertCircle size={40} className="text-[#B7791F]" />
            )}
          </div>

          <p className="mt-8 text-xs font-semibold tracking-[0.22em] text-gold">
            PAYMENT CONFIRMATION
          </p>

          <h1 className="mt-4 font-serif text-4xl text-charcoal sm:text-5xl">
            {heading}
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-8 text-muted">
            {description}
          </p>

          <div className="my-9 rounded-2xl bg-cream p-6 text-left">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs text-muted">Payment status</span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  isPaid
                    ? "bg-[#E8F3E9] text-[#3D8750]"
                    : "bg-soft text-charcoal"
                }`}
              >
                {status === "checking"
                  ? "Verifying..."
                  : status === "paid"
                    ? "Paid"
                    : status === "pending"
                      ? "Pending"
                      : status === "failed"
                        ? "Failed"
                        : status === "cancelled"
                          ? "Cancelled"
                          : "Unverified"}
              </span>
            </div>

            <div className="my-5 border-t border-border" />

            {orderId && (
              <div className="mb-5">
                <p className="text-xs text-muted">Order ID</p>
                <p className="mt-1 break-all text-sm font-medium text-charcoal">
                  {orderId}
                </p>
              </div>
            )}

            {isPaid && amount !== null && (
              <div className="mb-5">
                <p className="text-xs text-muted">Paid amount</p>
                <p className="mt-1 text-lg font-semibold text-charcoal">
                  {currency.toUpperCase()} {amount.toFixed(2)}
                </p>
              </div>
            )}

            <div className="flex items-center gap-3">
              <Package size={20} className="text-gold" />

              <div>
                <p className="text-sm font-semibold text-charcoal">
                  Your digital order
                </p>

                <p className="mt-1 text-xs text-muted">
                  {isPaid
                    ? "Your order has been confirmed."
                    : "Your order will be confirmed after payment verification."}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            {isPaid ? (
              <>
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
              </>
            ) : (
              <>
                <Link
                  href="/profile"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-charcoal px-6 py-4 text-sm font-semibold text-white transition hover:bg-gold"
                >
                  View my orders
                  <ArrowRight size={17} />
                </Link>

                <Link
                  href="/cart"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-border px-6 py-4 text-sm font-semibold text-charcoal transition hover:bg-cream"
                >
                  <ShoppingBag size={17} />
                  Return to cart
                </Link>
              </>
            )}
          </div>

          {status === "checking" && (
            <p className="mt-8 text-xs text-muted">
              Please do not close this page while payment is being verified.
            </p>
          )}

          {status === "pending" && (
            <p className="mt-8 text-xs leading-6 text-muted">
              Your cart has not been cleared. You can revisit this page or
              check your order status later.
            </p>
          )}

          {status === "error" && (
            <p className="mt-8 text-xs leading-6 text-muted">
              Your cart has been preserved. Please check your account before
              attempting another payment.
            </p>
          )}

          {isPaid && (
            <p className="mt-8 flex items-center justify-center gap-2 text-xs text-muted">
              <Download size={14} />
              Download access will be available after order confirmation.
            </p>
          )}
        </div>
      </section>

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
