
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Heart,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const values = [
  {
    icon: Sparkles,
    title: "Quality First",
    description:
      "We believe great digital products should be useful, thoughtfully designed, and easy to use.",
  },
  {
    icon: Heart,
    title: "Creator Focused",
    description:
      "We want independent creators to have a welcoming place to share their work and grow.",
  },
  {
    icon: ShieldCheck,
    title: "Trust & Transparency",
    description:
      "We aim to make discovering and purchasing digital resources simple and transparent.",
  },
  {
    icon: Lightbulb,
    title: "Creative Freedom",
    description:
      "We celebrate new ideas, different perspectives, and the people who bring them to life.",
  },
];

const categories = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
  "Presentation Templates",
];

export default function AboutPage() {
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
            <Link href="/about" className="font-semibold text-charcoal">
              About
            </Link>
            <Link href="/contact" className="transition hover:text-gold">
              Contact
            </Link>
          </nav>

          <Link
            href="/register"
            className="rounded-full bg-[#84762c] px-5 py-2.5 text-sm font-medium text-white transition-colors duration-200 hover:bg-[#A58B65]"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              About PixelMart
            </p>

            <h1 className="mt-6 font-serif text-5xl leading-[1.12] sm:text-6xl lg:text-7xl">
              A home for{" "}
              <span className="italic text-gold">creative ideas.</span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-muted">
              PixelMart is a digital marketplace concept built to
              connect independent creators with people looking for
              thoughtful digital products. We bring creative resources
              together in one place.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/explore"
                className="inline-flex items-center gap-3 rounded-full bg-[#978111] px-7 py-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#A58B65]"
              >
                Explore Products
                <ArrowUpRight size={17} />
              </Link>

              <Link
                href="/become-seller"
                className="inline-flex items-center gap-2 rounded-full border border-[#d8ad62] px-7 py-4 text-sm font-semibold transition-colors duration-200 hover:border-[#585440]"
              >
                Become a Seller
              </Link>
            </div>
          </div>

          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200"
              alt="Creative workspace"
              className="aspect-[4/3] w-full rounded-3xl object-cover"
            />

            <div className="absolute -bottom-6 -left-3 max-w-[230px] rounded-2xl border border-border bg-white p-5 shadow-lg sm:-left-6">
              <Sparkles size={23} className="text-gold" />
              <p className="mt-3 font-serif text-xl">
                Made for creativity.
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                A place where ideas become useful digital resources.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Mission */}
      <section className="border-y border-border bg-white py-20">
        <div className="mx-auto max-w-4xl px-5 text-center sm:px-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Our mission
          </p>

          <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl">
            Making creativity easier to discover, share, and support.
          </h2>

          <p className="mt-7 text-base leading-8 text-muted">
            We believe creative work deserves a place where it can be
            discovered and appreciated. PixelMart is designed to make
            digital resources accessible while giving independent
            creators an opportunity to showcase their products.
          </p>
        </div>
      </section>

      {/* Values */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            What matters to us
          </p>

          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
            The values behind everything we do.
          </h2>

          <p className="mt-5 leading-7 text-muted">
            These principles guide the experience we want to create
            for buyers and creators.
          </p>
        </div>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((value) => {
            const Icon = value.icon;

            return (
              <article
                key={value.title}
                className="rounded-2xl border border-border bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-md"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cream">
                  <Icon size={23} className="text-gold" />
                </div>

                <h3 className="mt-6 font-serif text-xl">
                  {value.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-muted">
                  {value.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* Marketplace categories */}
      <section className="bg-[#EAE2D4] px-5 py-20 sm:px-8">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Explore the marketplace
            </p>

            <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl">
              Discover resources for your next big idea.
            </h2>

            <p className="mt-5 max-w-lg leading-8 text-muted">
              From website templates to illustrations, PixelMart
              brings different types of digital products together
              to help people create with confidence.
            </p>

            <Link
              href="/explore"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#937f18] px-7 py-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#A58B65]"
            >
              Browse Marketplace
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {categories.map((category, index) => (
              <div
                key={category}
                className={`flex min-h-28 items-end rounded-2xl p-5 ${
                  index % 2 === 0
                    ? "bg-white"
                    : "border border-white/60 bg-[#F7F3EA]"
                }`}
              >
                <span className="font-serif text-lg">
                  {category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Creator section */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="overflow-hidden rounded-3xl bg-charcoal px-7 py-14 text-white sm:px-12 lg:px-16">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10">
                <Users size={24} className="text-[#D8CBB5]" />
              </div>

              <h2 className="mt-6 font-serif text-4xl leading-tight sm:text-5xl">
                Have something wonderful to share?
              </h2>

              <p className="mt-5 max-w-lg leading-8 text-white/60">
                Bring your digital products to PixelMart. Build your
                creator presence, reach potential customers, and
                grow your business.
              </p>

              <Link
                href="/become-seller"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#D8CBB5] px-7 py-4 text-sm font-semibold text-charcoal transition hover:bg-white"
              >
                Become a Seller
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <div className="hidden justify-center lg:flex">
              <div className="flex h-64 w-64 items-center justify-center rounded-full border border-white/20">
                <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/30">
                  <Sparkles size={70} className="text-[#D8CBB5]" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-white px-5 py-8 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Link href="/" className="font-serif text-xl font-bold">
            PixelMart<span className="text-gold">.</span>
          </Link>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted">
            <Link href="/about" className="hover:text-gold">
              About
            </Link>
            <Link href="/contact" className="hover:text-gold">
              Contact
            </Link>
            <Link href="/privacy" className="hover:text-gold">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-gold">
              Terms
            </Link>
          </div>

          <p className="text-xs text-muted">
            © 2026 PixelMart. All rights reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}
