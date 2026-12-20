
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Search,
  ShoppingBag,
  Menu,
  X,
  Sparkles,
  Palette,
  Code2,
  BookOpen,
  Layers,
  ShieldCheck,
  Download,
  Heart,
  Star,
  MoveUpRight,
} from "lucide-react";
import Link from "next/link";

const categories = [
  {
    name: "Website Templates",
    icon: Code2,
    count: "120+ Assets",
    number: "01",
    description: "Beautifully designed websites, ready to make your own.",
  },
  {
    name: "UI Kits",
    icon: Layers,
    count: "85+ Assets",
    number: "02",
    description: "Thoughtful components for exceptional digital experiences.",
  },
  {
    name: "Graphics & Illustrations",
    icon: Palette,
    count: "200+ Assets",
    number: "03",
    description: "Visual details that make every creative project stand out.",
  },
  {
    name: "E-books & Guides",
    icon: BookOpen,
    count: "60+ Assets",
    number: "04",
    description: "Ideas, knowledge and inspiration worth keeping.",
  },
];


const products = [
  {
    id: 1,
    name: "Minimal Portfolio Template",
    category: "Website Templates",
    price: "$29",
    image:
      "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=900&q=85",
    seller: "Studio North",
    tag: "BESTSELLER",
    rating: "4.9",
  },
  {
    id: 2,
    name: "Creative Brand Identity Kit",
    category: "Graphics & Illustrations",
    price: "$19",
    image:
      "https://images.unsplash.com/photo-1558655146-9f40138edfeb?auto=format&fit=crop&w=900&q=85",
    seller: "The Design Room",
    tag: "POPULAR",
    rating: "4.8",
  },
  {
    id: 3,
    name: "Modern Dashboard UI Kit",
    category: "UI Kits",
    price: "$35",
    image:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=85",
    seller: "Pixel Studio",
    tag: "NEW ARRIVAL",
    rating: "5.0",
  },
];


const benefits = [
  {
    number: "01",
    icon: ShieldCheck,
    title: "A trusted marketplace",
    description:
      "Discover digital products in a marketplace designed around quality, transparency and secure shopping.",
  },
  {
    number: "02",
    icon: Download,
    title: "Instant digital access",
    description:
      "Get access to your purchased digital resources without unnecessary waiting.",
  },
  {
    number: "03",
    icon: Heart,
    title: "Made for creators",
    description:
      "A space where independent designers and makers can share their work with the world.",
  },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="min-h-screen overflow-hidden bg-[#F8F6F1] text-[#292821]">
      {/* Announcement */}
      <div className="bg-[#292821] px-4 py-2.5 text-center text-[9px] font-medium tracking-[0.22em] text-[#E9DDC8] sm:text-[10px]">
        DISCOVER SOMETHING EXTRAORDINARY — MADE FOR CREATORS
      </div>

      {/* Navbar */}
      <header className="sticky top-0 z-50 border-b border-[#E8E2D7] bg-[#F8F6F1]/95 backdrop-blur-xl">
        <nav className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 lg:px-12">
          <Link
            href="/"
            className="group flex items-center gap-3"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex h-10 w-10 items-center justify-center bg-[#292821] font-serif text-xl text-white transition group-hover:bg-[#A58B65]">
              P.
            </span>
            <span className="text-[23px] font-semibold tracking-[-0.07em]">
              pixelmart<span className="text-[#A58B65]">.</span>
            </span>
          </Link>

          <div className="hidden items-center gap-9 text-[12px] font-medium text-[#77746B] lg:flex">
            <Link href="/" className="text-[#292821]">
              Home
            </Link>
            <Link href="/explore" className="transition hover:text-[#A58B65]">
              Explore Products
            </Link>
            <Link
              href="/become-seller"
              className="transition hover:text-[#A58B65]"
            >
              Become a Seller
            </Link>
            <Link href="/about" className="transition hover:text-[#A58B65]">
              Our Story
            </Link>
          </div>

          <div className="hidden items-center gap-6 lg:flex">
            <Link
              href="/login"
              className="text-[12px] font-medium transition hover:text-[#A58B65]"
            >
              Log in
            </Link>
            <Link
              href="/register"
              className="bg-[#665e2b] px-6 py-3.5 text-[11px] font-medium text-white transition duration-300 hover:bg-[#A58B65]"
            >
              Get Started
              <ArrowUpRight className="ml-2 inline" size={14} />
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="flex h-10 w-10 items-center justify-center border border-[#E8E2D7] lg:hidden"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-[#E8E2D7] bg-[#F8F6F1] lg:hidden"
            >
              <div className="flex flex-col gap-1 px-6 py-5 text-sm">
                {[
                  ["Home", "/"],
                  ["Explore Products", "/explore"],
                  ["Become a Seller", "/become-seller"],
                  ["Our Story", "/about"],
                  ["Log in", "/login"],
                  ["Create Account", "/register"],
                ].map(([label, href]) => (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMenuOpen(false)}
                    className="border-b border-[#E8E2D7] py-4 transition hover:text-[#A58B65]"
                  >
                    {label}
                  </Link>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative mx-auto max-w-[1440px] px-6 pb-20 pt-16 lg:px-12 lg:pb-28 lg:pt-24">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="mb-8 inline-flex items-center gap-3 border border-[#DED5C5] px-4 py-2.5">
              <Sparkles size={14} className="text-[#A58B65]" />
              <span className="text-[9px] font-semibold tracking-[0.2em] text-[#77746B]">
                THE CREATIVE MARKETPLACE
              </span>
            </div>

            <h1 className="max-w-3xl font-serif text-[52px] leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[86px]">
              Ideas deserve
              <br />
              <span className="italic text-[#A58B65]">beautiful</span>{" "}
              execution.
            </h1>

            <p className="mt-8 max-w-lg text-[13px] leading-8 text-[#77746B] sm:text-[14px]">
              Discover exceptional digital assets crafted by independent
              creators. Find the tools, resources and inspiration that bring
              your next big idea to life.
            </p>

            <form
              action="/explore"
              method="GET"
              className="mt-9 flex max-w-xl items-center border border-[#DED6C9] bg-white p-1.5 shadow-[0_12px_35px_rgba(41,40,33,0.04)]"
            >
              <Search
                className="ml-3 shrink-0 text-[#A58B65]"
                size={19}
              />
              <input
                type="search"
                name="search"
                placeholder="Search templates, graphics, UI kits..."
                className="min-w-0 flex-1 bg-transparent px-3 py-3.5 text-[11px] outline-none placeholder:text-[#A7A195] sm:text-[12px]"
              />
              <button
                type="submit"
                className="bg-[#292821] px-5 py-3.5 text-[11px] text-white transition hover:bg-[#A58B65] sm:px-7"
              >
                Search
              </button>
            </form>

            <div className="mt-7 flex flex-wrap gap-x-6 gap-y-3 text-[10px] text-[#77746B]">
              <span>✓ Instant Downloads</span>
              <span>✓ Secure Checkout</span>
              <span>✓ Creator Friendly</span>
            </div>

            <div className="mt-12 flex items-center gap-5 border-t border-[#E7E0D4] pt-7">
              <div className="flex -space-x-3">
                {[
                  "photo-1534528741775-53994a69daeb",
                  "photo-1500648767791-00dcc994a43e",
                  "photo-1531123897727-8f129e1688ce",
                ].map((photo) => (
                  <img
                    key={photo}
                    src={`https://images.unsplash.com/${photo}?w=80`}
                    alt="Creative community member"
                    className="h-9 w-9 rounded-full border-2 border-[#F8F6F1] object-cover"
                  />
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((item) => (
                    <Star
                      key={item}
                      size={10}
                      fill="#A58B65"
                      strokeWidth={0}
                    />
                  ))}
                  <span className="ml-1 text-[10px] font-semibold">
                    Creative inspiration
                  </span>
                </div>
                <p className="mt-1 text-[9px] text-[#898478]">
                  A marketplace made for discovering ideas
                </p>
              </div>
            </div>
          </motion.div>

          {/* Hero Image Composition */}
          <motion.div
            initial={{ opacity: 0, x: 35 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9 }}
            className="relative mx-auto w-full max-w-[590px]"
          >
            <div className="grid grid-cols-[0.92fr_1.08fr] items-start gap-3 sm:gap-5">
              <div className="space-y-3 pt-12 sm:space-y-5 sm:pt-16">
                <div className="relative overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1467232004584-a241de8bcf5d?w=800"
                    alt="Modern website design"
                    className="h-[220px] w-full object-cover sm:h-[290px]"
                  />
                  <div className="absolute inset-0 bg-[#292821]/5" />
                </div>

                <div className="bg-[#EAE2D4] p-5 sm:p-7">
                  <p className="text-[9px] tracking-[0.2em] text-[#77746B]">
                    CURATED COLLECTION
                  </p>
                  <p className="mt-3 font-serif text-xl leading-tight sm:text-3xl">
                    Design with purpose.
                  </p>
                  <ArrowUpRight
                    className="mt-5 text-[#A58B65]"
                    size={20}
                  />
                </div>
              </div>

              <div className="space-y-3 sm:space-y-5">
                <div className="relative overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=800"
                    alt="Creative graphic design"
                    className="h-[270px] w-full object-cover sm:h-[350px]"
                  />
                </div>

                <div className="relative overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1559028006-448665bd7c7f?w=800"
                    alt="Creative design workspace"
                    className="h-[150px] w-full object-cover sm:h-[190px]"
                  />
                </div>
              </div>
            </div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute -bottom-5 left-0 border border-[#E8E2D7] bg-white p-4 shadow-[0_15px_40px_rgba(41,40,33,0.09)] sm:-left-7 sm:p-6"
            >
              <p className="text-[8px] tracking-[0.2em] text-[#898478] sm:text-[9px]">
                A WORLD OF CREATIVITY
              </p>
              <p className="mt-1 font-serif text-xl sm:text-2xl">
                Made to inspire.
              </p>
            </motion.div>

            <div className="absolute -right-2 -top-6 -z-10 h-32 w-32 rounded-full border border-[#D8CBB5] sm:-right-8 sm:h-44 sm:w-44" />
          </motion.div>
        </div>
      </section>

      {/* Editorial divider */}
      <div className="border-y border-[#E8E2D7] bg-[#F1EDE4] px-6 py-5">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center text-[9px] tracking-[0.2em] text-[#77746B] sm:justify-between lg:px-6">
          <span>THOUGHTFULLY CURATED</span>
          <span className="hidden text-[#A58B65] sm:block">✳</span>
          <span>CREATED WITH PURPOSE</span>
          <span className="hidden text-[#A58B65] sm:block">✳</span>
          <span>MADE FOR YOUR NEXT IDEA</span>
        </div>
      </div>

      {/* Categories */}
      <section className="bg-[#F1EDE4] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
                EXPLORE BY CATEGORY
              </p>
              <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
                Find your creative spark.
              </h2>
              <p className="mt-4 max-w-md text-[12px] leading-7 text-[#77746B]">
                From digital experiences to thoughtful resources, find
                everything you need to create something remarkable.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex items-center gap-2 text-[11px] font-semibold transition hover:text-[#A58B65]"
            >
              VIEW ALL CATEGORIES <ArrowRight size={15} />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {categories.map((category, index) => {
              const Icon = category.icon;

              return (
                <motion.div
                  key={category.name}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  whileHover={{ y: -7 }}
                  className="group flex min-h-[260px] flex-col border border-[#E0D9CD] bg-[#F8F6F1] p-7 transition duration-300 hover:border-[#B9A17D] hover:shadow-[0_15px_35px_rgba(41,40,33,0.06)]"
                >
                  <div className="flex items-center justify-between">
                    <Icon
                      size={27}
                      strokeWidth={1.3}
                      className="text-[#A58B65]"
                    />
                    <span className="text-[10px] tracking-widest text-[#B4AA99]">
                      {category.number}
                    </span>
                  </div>

                  <div className="mt-auto">
                    <p className="mb-3 text-[9px] tracking-wide text-[#A58B65]">
                      {category.count}
                    </p>
                    <h3 className="font-serif text-[22px] leading-tight">
                      {category.name}
                    </h3>
                    <p className="mt-3 text-[11px] leading-6 text-[#898478]">
                      {category.description}
                    </p>
                    <Link
                      href="/explore"
                      className="mt-6 inline-flex items-center gap-2 text-[10px] font-semibold transition group-hover:text-[#A58B65]"
                    >
                      EXPLORE COLLECTION
                      <ArrowUpRight size={14} />
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mb-12 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
              HANDPICKED FOR YOU
            </p>
            <h2 className="mt-4 font-serif text-4xl tracking-tight sm:text-5xl">
              The featured collection.
            </h2>
            <p className="mt-4 text-[12px] leading-7 text-[#77746B]">
              Exceptional resources from independent creators.
            </p>
          </div>

          <Link
            href="/explore"
            className="inline-flex items-center gap-2 text-[11px] font-semibold transition hover:text-[#A58B65]"
          >
            EXPLORE ALL PRODUCTS <ArrowRight size={15} />
          </Link>
        </div>

        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product, index) => (
            <motion.article
              key={product.name}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="group"
            >
              <Link
                href={`/products/${product.id}`}
                className="relative block overflow-hidden bg-[#EAE2D4]"
              >
                <div className="overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-[310px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[350px]"
                  />
                </div>

                <span className="absolute left-4 top-4 bg-[#F8F6F1] px-3 py-2 text-[9px] font-semibold tracking-[0.15em]">
                  {product.tag}
                </span>

                <span className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center bg-[#F8F6F1] transition duration-300 group-hover:bg-[#292821] group-hover:text-white">
                  <MoveUpRight size={18} />
                </span>
              </Link>

              <div className="flex items-start justify-between gap-4 pt-5">
                <div>
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A58B65]">
                    {product.category}
                  </p>
                  <Link href={`/products/${product.id}`}>
                    <h3 className="mt-3 font-serif text-[22px] transition group-hover:text-[#A58B65]">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="mt-2 text-[11px] text-[#77746B]">
                    By {product.seller}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-lg font-semibold">{product.price}</p>
                  <p className="mt-2 flex items-center justify-end gap-1 text-[10px] text-[#77746B]">
                    <Star
                      size={11}
                      fill="#A58B65"
                      strokeWidth={0}
                    />
                    {product.rating}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E8E2D7] pt-4">
                <span className="text-[9px] tracking-wide text-[#898478]">
                  DIGITAL PRODUCT
                </span>
                <Link
                  href={`/products/${product.id}`}
                  className="flex items-center gap-2 text-[10px] font-semibold transition hover:text-[#A58B65]"
                >
                  VIEW DETAILS <ArrowUpRight size={14} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Why PixelMart */}
      <section className="bg-[#292821] px-6 py-20 text-white lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div>
              <p className="text-[10px] font-semibold tracking-[0.24em] text-[#C5AD87]">
                THE PIXELMART DIFFERENCE
              </p>
              <h2 className="mt-5 max-w-xl font-serif text-4xl leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl">
                More than a marketplace.
                <span className="italic text-[#C5AD87]">
                  {" "}A place to create.
                </span>
              </h2>
              <p className="mt-6 max-w-md text-[12px] leading-8 text-white/55">
                We believe great ideas deserve great resources. PixelMart
                brings creators and curious minds together through thoughtfully
                made digital products.
              </p>
              <Link
                href="/about"
                className="mt-8 inline-flex items-center gap-3 border-b border-[#C5AD87] pb-2 text-[10px] font-semibold tracking-wide text-[#E9DDC8] transition hover:text-white"
              >
                DISCOVER OUR STORY <ArrowUpRight size={15} />
              </Link>
            </div>

            <div className="grid gap-8 sm:grid-cols-3 lg:gap-7">
              {benefits.map((benefit, index) => {
                const Icon = benefit.icon;

                return (
                  <motion.div
                    key={benefit.title}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="border-t border-white/20 pt-6"
                  >
                    <div className="flex items-center justify-between">
                      <Icon
                        size={25}
                        strokeWidth={1.3}
                        className="text-[#C5AD87]"
                      />
                      <span className="text-[10px] text-white/35">
                        {benefit.number}
                      </span>
                    </div>
                    <h3 className="mt-7 font-serif text-[23px] leading-tight">
                      {benefit.title}
                    </h3>
                    <p className="mt-4 text-[11px] leading-7 text-white/50">
                      {benefit.description}
                    </p>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Creator CTA */}
      <section className="relative overflow-hidden bg-[#EAE2D4] px-6 py-20 text-center lg:py-28">
        <div className="absolute -left-16 -top-20 h-64 w-64 rounded-full border border-[#D6C7B0]" />
        <div className="absolute -bottom-24 -right-12 h-72 w-72 rounded-full border border-[#D6C7B0]" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mx-auto max-w-2xl"
        >
          <p className="text-[10px] font-semibold tracking-[0.23em] text-[#A58B65]">
            FOR INDEPENDENT CREATORS
          </p>
          <h2 className="mt-5 font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
            Your creativity deserves a place.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[12px] leading-7 text-[#77746B]">
            Turn your ideas into digital products. Share your work, reach new
            audiences and grow your creative journey with PixelMart.
          </p>
          <Link
            href="/become-seller"
            className="mt-9 inline-flex items-center gap-3 bg-[#645e32] px-8 py-4 text-[10px] font-semibold tracking-wide text-white transition hover:bg-[#A58B65]"
          >
            BECOME A SELLER <ArrowUpRight size={16} />
          </Link>
        </motion.div>
      </section>

      {/* Newsletter-style CTA */}
      <section className="px-6 py-20 text-center lg:py-24">
        <p className="text-[10px] font-semibold tracking-[0.24em] text-[#A58B65]">
          STAY INSPIRED
        </p>
        <h2 className="mx-auto mt-5 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">
          Your next great idea starts here.
        </h2>
        <p className="mx-auto mt-5 max-w-lg text-[12px] leading-7 text-[#77746B]">
          Explore thoughtfully crafted digital resources and discover
          something worth creating.
        </p>
        <Link
          href="/explore"
          className="mt-8 inline-flex items-center gap-3 border border-[#292821] px-8 py-4 text-[10px] font-semibold tracking-wide transition hover:bg-[#5f5932] hover:text-white"
        >
          DISCOVER PIXELMART <ArrowUpRight size={16} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E5DED2] bg-[#F1EDE4] px-6 py-14 lg:px-12">
        <div className="mx-auto grid max-w-[1440px] gap-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center bg-[#292821] font-serif text-xl text-white">
                P.
              </span>
              <span className="font-serif text-3xl font-semibold tracking-tight">
                pixelmart<span className="text-[#A58B65]">.</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-[11px] leading-7 text-[#77746B]">
              A curated destination for digital products, creative resources
              and independent creators. Discover ideas worth bringing to life.
            </p>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.12em]">
              EXPLORE
            </h3>
            <div className="mt-6 flex flex-col gap-4 text-[11px] text-[#77746B]">
              <Link href="/" className="hover:text-[#A58B65]">
                Home
              </Link>
              <Link href="/explore" className="hover:text-[#A58B65]">
                Explore Products
              </Link>
              <Link href="/about" className="hover:text-[#A58B65]">
                About Us
              </Link>
              <Link href="/become-seller" className="hover:text-[#A58B65]">
                Become a Seller
              </Link>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] font-semibold tracking-[0.12em]">
              INFORMATION
            </h3>
            <div className="mt-6 flex flex-col gap-4 text-[11px] text-[#77746B]">
              <Link href="/contact" className="hover:text-[#A58B65]">
                Contact
              </Link>
              <Link href="/privacy" className="hover:text-[#A58B65]">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-[#A58B65]">
                Terms & Conditions
              </Link>
              <Link href="/login" className="hover:text-[#A58B65]">
                My Account
              </Link>
            </div>
          </div>
        </div>

        <div className="mx-auto mt-14 flex max-w-[1440px] flex-col justify-between gap-4 border-t border-[#DCD4C7] pt-6 text-[10px] text-[#898478] sm:flex-row">
          <p>© 2026 PixelMart. All rights reserved.</p>
          <p>Thoughtfully made for creators.</p>
        </div>
      </footer>
    </main>
  );
}
