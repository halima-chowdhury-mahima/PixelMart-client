
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleDollarSign,
  CloudUpload,
  Headphones,
  ShieldCheck,
  Store,
  TrendingUp,
  Users,
} from "lucide-react";

const benefits = [
  {
    icon: CircleDollarSign,
    title: "Keep 90% of every sale",
    description:
      "Earn 90% of each successful sale while PixelMart handles the marketplace experience.",
  },
  {
    icon: Users,
    title: "Reach more customers",
    description:
      "Showcase your digital products to buyers looking for quality creative resources.",
  },
  {
    icon: TrendingUp,
    title: "Grow your business",
    description:
      "Build your creator brand and turn your digital skills into a growing business.",
  },
  {
    icon: Headphones,
    title: "Creator support",
    description:
      "Get help and guidance as you build your presence in the marketplace.",
  },
];

const steps = [
  {
    number: "01",
    title: "Create your account",
    description:
      "Register for a free PixelMart account to get started.",
  },
  {
    number: "02",
    title: "Apply as a seller",
    description:
      "Complete your seller application with your creator details.",
  },
  {
    number: "03",
    title: "Get approved",
    description:
      "Our admin team will review your application.",
  },
  {
    number: "04",
    title: "Start selling",
    description:
      "Upload your digital products and start reaching buyers.",
  },
];

export default function BecomeSellerPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [storeName, setStoreName] = useState("");
  const [category, setCategory] = useState("");
  const [portfolio, setPortfolio] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="min-h-screen bg-cream text-charcoal">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-border bg-cream/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="font-serif text-2xl font-bold">
            PixelMart<span className="text-gold">.</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
            <Link href="/" className="transition hover:text-gold">
              Home
            </Link>
            <Link href="/explore" className="transition hover:text-gold">
              Explore
            </Link>
            <Link
              href="/become-seller"
              className="font-semibold text-charcoal"
            >
              Become a Seller
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden text-sm font-medium sm:block"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="rounded-full bg-charcoal px-5 py-2.5 text-sm font-medium text-white transition hover:bg-gold"
            >
              Join PixelMart
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:py-28">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gold">
              <Store size={14} />
              For Independent Creators
            </span>

            <h1 className="mt-7 max-w-xl font-serif text-5xl leading-[1.12] sm:text-6xl lg:text-7xl">
              Your creativity deserves a{" "}
              <span className="italic text-gold">marketplace.</span>
            </h1>

            <p className="mt-6 max-w-lg text-base leading-8 text-muted">
              Turn your creative skills into income. Share your digital
              products, reach new customers, and grow your business
              with PixelMart.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a
                href="#application"
                className="inline-flex items-center gap-3 rounded-full bg-charcoal px-7 py-4 text-sm font-semibold text-white transition hover:bg-gold"
              >
                Become a Seller
                <ArrowUpRight size={18} />
              </a>

              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-4 text-sm font-semibold transition hover:border-charcoal"
              >
                Explore Marketplace
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-border pt-7">
              <div>
                <p className="font-serif text-3xl">90%</p>
                <p className="mt-1 text-xs text-muted">Your earnings</p>
              </div>
              <div className="h-10 w-px bg-border" />
              <div>
                <p className="font-serif text-3xl">10%</p>
                <p className="mt-1 text-xs text-muted">Marketplace fee</p>
              </div>
              <div className="h-10 w-px bg-border" />
              <div>
                <p className="font-serif text-3xl">24/7</p>
                <p className="mt-1 text-xs text-muted">Online storefront</p>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl bg-[#EAE2D4] p-5 sm:p-8">
              <img
                src="https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=1200"
                alt="Creative workspace with digital design resources"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />

              <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted">
                      Seller earnings
                    </p>
                    <p className="mt-1 font-serif text-3xl">$900.00</p>
                  </div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#EAE2D4]">
                    <TrendingUp className="text-gold" size={23} />
                  </div>
                </div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-[#EAE2D4]">
                  <div className="h-full w-[90%] rounded-full bg-gold" />
                </div>
                <p className="mt-3 text-xs text-muted">
                  Illustrative example: $1,000 sale, $900 seller share.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-5 -left-3 hidden rounded-2xl border border-border bg-white p-4 shadow-lg sm:block">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#EAE2D4]">
                  <ShieldCheck size={20} className="text-gold" />
                </div>
                <div>
                  <p className="text-sm font-semibold">Creator first</p>
                  <p className="text-xs text-muted">
                    Your work, your growth
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-border bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Why PixelMart
            </p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
              More than just a place to sell.
            </h2>
            <p className="mt-5 leading-7 text-muted">
              Everything you need to share your work and build your
              digital product business.
            </p>
          </div>

          <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border border-border bg-cream p-7 transition duration-300 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white">
                    <Icon size={23} className="text-gold" />
                  </div>

                  <h3 className="mt-6 font-serif text-xl">
                    {benefit.title}
                  </h3>

                  <p className="mt-3 text-sm leading-7 text-muted">
                    {benefit.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Simple process
            </p>
            <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
              Start your journey in four steps.
            </h2>
          </div>

          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step) => (
              <div key={step.number} className="border-t border-border pt-6">
                <span className="font-serif text-4xl text-gold">
                  {step.number}
                </span>
                <h3 className="mt-5 text-lg font-semibold">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seller commission */}
      <section className="bg-charcoal px-5 py-20 text-white sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D8CBB5]">
              Fair and transparent
            </p>
            <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl">
              Your hard work should pay off.
            </h2>
            <p className="mt-5 max-w-lg leading-8 text-white/60">
              PixelMart uses a simple commission structure. Sellers
              receive 90% of each successful sale, while the
              marketplace retains a 10% commission.
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/5 p-7 sm:p-10">
            <p className="text-sm text-white/60">
              Example breakdown
            </p>

            <div className="mt-6 flex items-end justify-between">
              <span className="text-sm text-white/70">
                Product sale
              </span>
              <span className="font-serif text-3xl">$100</span>
            </div>

            <div className="mt-6 h-4 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[90%] rounded-full bg-[#D8CBB5]" />
            </div>

            <div className="mt-7 flex justify-between border-b border-white/10 pb-5">
              <span className="text-sm text-white/60">
                Seller receives
              </span>
              <span className="font-semibold text-[#D8CBB5]">
                $90 (90%)
              </span>
            </div>

            <div className="mt-5 flex justify-between">
              <span className="text-sm text-white/60">
                Marketplace commission
              </span>
              <span className="font-semibold">$10 (10%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Application Form */}
      <section id="application" className="bg-white px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Seller application
            </p>

            <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl">
              Let&apos;s build something together.
            </h2>

            <p className="mt-5 leading-8 text-muted">
              Interested in selling on PixelMart? Start by preparing
              your creator information. Our team will review seller
              applications before approval.
            </p>

            <div className="mt-9 space-y-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-1 shrink-0 text-gold" size={20} />
                <div>
                  <p className="font-semibold">Application review</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Seller accounts require admin approval.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CloudUpload className="mt-1 shrink-0 text-gold" size={20} />
                <div>
                  <p className="font-semibold">Upload your products</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Approved sellers can submit digital products for
                    marketplace review.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-cream p-6 sm:p-9">
            {submitted ? (
              <div className="py-10 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white">
                  <Check size={30} className="text-green-600" />
                </div>

                <h3 className="mt-6 font-serif text-3xl">
                  Application form completed!
                </h3>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-muted">
                  This is currently a frontend preview. Your
                  application has not been sent to the server yet.
                  We will connect it to the backend later.
                </p>

                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="mt-7 rounded-full bg-charcoal px-7 py-3 text-sm font-semibold text-white transition hover:bg-gold"
                >
                  Back to form
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-serif text-2xl">
                  Tell us about yourself
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Fill in your details to preview the seller
                  application.
                </p>

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  <div>
                    <label
                      htmlFor="seller-name"
                      className="mb-2 block text-sm font-medium"
                    >
                      Full name
                    </label>
                    <input
                      id="seller-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your full name"
                      required
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-email"
                      className="mb-2 block text-sm font-medium"
                    >
                      Email address
                    </label>
                    <input
                      id="seller-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      required
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="store-name"
                      className="mb-2 block text-sm font-medium"
                    >
                      Store name
                    </label>
                    <input
                      id="store-name"
                      type="text"
                      value={storeName}
                      onChange={(event) =>
                        setStoreName(event.target.value)
                      }
                      placeholder="Your creative store name"
                      required
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-category"
                      className="mb-2 block text-sm font-medium"
                    >
                      What do you want to sell?
                    </label>
                    <select
                      id="seller-category"
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      required
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm text-charcoal outline-none transition focus:border-gold"
                    >
                      <option value="">Select a category</option>
                      <option value="Website Templates">
                        Website Templates
                      </option>
                      <option value="UI Kits">UI Kits</option>
                      <option value="Source Code">Source Code</option>
                      <option value="Graphics">Graphics & Illustrations</option>
                      <option value="E-books">E-books</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="portfolio"
                      className="mb-2 block text-sm font-medium"
                    >
                      Portfolio URL (optional)
                    </label>
                    <input
                      id="portfolio"
                      type="url"
                      value={portfolio}
                      onChange={(event) =>
                        setPortfolio(event.target.value)
                      }
                      placeholder="https://yourportfolio.com"
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-message"
                      className="mb-2 block text-sm font-medium"
                    >
                      Tell us about your products
                    </label>
                    <textarea
                      id="seller-message"
                      value={message}
                      onChange={(event) =>
                        setMessage(event.target.value)
                      }
                      placeholder="Describe the digital products you plan to sell..."
                      rows={4}
                      required
                      className="w-full resize-y rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-4 text-sm font-semibold text-white transition hover:bg-gold"
                  >
                    Preview Application
                    <ArrowRight size={17} />
                  </button>

                  <p className="text-center text-xs leading-5 text-muted">
                    Already have an account?{" "}
                    <Link
                      href="/login"
                      className="font-semibold text-charcoal underline underline-offset-4"
                    >
                      Log in here
                    </Link>
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-cream px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Your next chapter starts here
          </p>
          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
            Ready to share what you create?
          </h2>
          <p className="mt-5 leading-7 text-muted">
            Join a marketplace built to celebrate independent
            creators and great digital products.
          </p>
          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-charcoal px-8 py-4 text-sm font-semibold text-white transition hover:bg-gold"
          >
            Create Your Account
            <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" className="font-serif text-xl font-bold">
            PixelMart<span className="text-gold">.</span>
          </Link>

          <p className="text-xs text-muted">
            © 2026 PixelMart. All rights reserved.
          </p>

          <Link
            href="/explore"
            className="text-sm text-muted transition hover:text-gold"
          >
            Explore Marketplace
          </Link>
        </div>
      </footer>
    </main>
  );
}
