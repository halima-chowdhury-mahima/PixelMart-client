
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const faqs = [
  {
    question: "How can I purchase a digital product?",
    answer:
      "Browse the Explore page, select a product, and follow the checkout process to complete your purchase.",
  },
  {
    question: "How can I become a seller?",
    answer:
      "Visit our Become a Seller page and complete the seller application. Your application will be reviewed before approval.",
  },
  {
    question: "How much commission does PixelMart charge?",
    answer:
      "Our marketplace commission is 10% of each successful sale. Sellers receive the remaining 90%.",
  },
  {
    question: "How do I get help with an order?",
    answer:
      "Contact our support team with your order details so we can help you with your issue.",
  },
];

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (name.trim().length < 2) {
      setError("Name must contain at least 2 characters.");
      return;
    }

    if (message.trim().length < 10) {
      setError("Message must contain at least 10 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
          website,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            "Unable to send your message. Please try again."
        );
      }

      setSubmitted(true);
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
      setWebsite("");
    } catch (err) {
      console.error("Contact form submission error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setError("");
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
            <Link href="/about" className="transition hover:text-gold">
              About
            </Link>
            <Link href="/contact" className="font-semibold text-charcoal">
              Contact
            </Link>
          </nav>

          <Link
            href="/register"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#7f6e1c] px-7 py-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#A58B65]"
          >
            Get Started
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold uppercase tracking-widest text-gold">
            <MessageCircle size={14} />
            Get in touch
          </span>

          <h1 className="mt-7 font-serif text-5xl leading-tight sm:text-6xl">
            We&apos;d love to{" "}
            <span className="italic text-gold">hear</span> from you.
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-muted">
            Have a question, need support, or want to share an idea?
            Send us a message. We&apos;re happy to help.
          </p>
        </div>
      </section>

      {/* Contact Information and Form */}
      <section className="border-y border-border bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          {/* Contact Information */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
              Contact information
            </p>

            <h2 className="mt-4 font-serif text-4xl leading-tight">
              Let&apos;s start a conversation.
            </h2>

            <p className="mt-5 leading-8 text-muted">
              Whether you&apos;re a buyer, creator, or simply curious
              about PixelMart, our team is here to help.
            </p>

            <div className="mt-10 space-y-7">
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream">
                  <Mail size={21} className="text-gold" />
                </div>

                <div>
                  <h3 className="font-semibold">Email support</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Submit your message through our contact form.
                    Our team will review your request.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream">
                  <Clock size={21} className="text-gold" />
                </div>

                <div>
                  <h3 className="font-semibold">Support hours</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Monday – Friday
                  </p>
                  <p className="mt-2 text-sm font-medium">
                    9:00 AM – 6:00 PM
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-cream">
                  <MapPin size={21} className="text-gold" />
                </div>

                <div>
                  <h3 className="font-semibold">Our platform</h3>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    A digital marketplace connecting creators and buyers
                    from anywhere.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-12 rounded-2xl bg-cream p-6">
              <h3 className="font-serif text-xl">
                Need quick answers?
              </h3>

              <p className="mt-2 text-sm leading-6 text-muted">
                Check our frequently asked questions for helpful
                information about the marketplace.
              </p>

              <a
                href="#faq"
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold transition hover:text-gold"
              >
                Visit FAQs
                <ArrowRight size={16} />
              </a>
            </div>
          </div>

          {/* Contact Form */}
          <div className="rounded-3xl border border-border bg-cream p-6 sm:p-9">
            {submitted ? (
              <div className="flex min-h-[450px] flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white">
                  <CheckCircle2 size={30} className="text-green-600" />
                </div>

                <h3 className="mt-6 font-serif text-3xl">
                  Message sent successfully!
                </h3>

                <p className="mt-4 max-w-sm text-sm leading-7 text-muted">
                  Thank you for contacting PixelMart. Your message has
                  been received and saved. Our support team will review
                  your request.
                </p>

                <p className="mt-4 rounded-full border border-border bg-white px-4 py-2 text-xs font-semibold text-gold">
                  Status: New
                </p>

                <button
                  type="button"
                  onClick={handleReset}
                  className="mt-7 rounded-full bg-charcoal px-7 py-3 text-sm font-semibold text-white transition hover:bg-gold"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-serif text-3xl">
                  Send us a message
                </h2>

                <p className="mt-3 text-sm leading-6 text-muted">
                  Fill out the form below and tell us how we can help.
                </p>

                {error && (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                  {/* Honeypot */}
                  <div
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-px w-px overflow-hidden"
                  >
                    <label htmlFor="contact-website">
                      Leave this field empty
                    </label>
                    <input
                      id="contact-website"
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(event) => setWebsite(event.target.value)}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block text-sm font-medium"
                    >
                      Your name
                    </label>

                    <input
                      id="contact-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Enter your name"
                      minLength={2}
                      maxLength={100}
                      autoComplete="name"
                      required
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block text-sm font-medium"
                    >
                      Email address
                    </label>

                    <input
                      id="contact-email"
                      type="email"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      placeholder="you@example.com"
                      maxLength={254}
                      autoComplete="email"
                      required
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold disabled:opacity-60"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="mb-2 block text-sm font-medium"
                    >
                      Subject
                    </label>

                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(event) => setSubject(event.target.value)}
                      required
                      disabled={loading}
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold disabled:opacity-60"
                    >
                      <option value="">Select a subject</option>
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Order Support">Order Support</option>
                      <option value="Seller Application">
                        Seller Application
                      </option>
                      <option value="Payment Issue">Payment Issue</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 block text-sm font-medium"
                    >
                      Your message
                    </label>

                    <textarea
                      id="contact-message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Write your message here..."
                      rows={6}
                      minLength={10}
                      maxLength={5000}
                      required
                      disabled={loading}
                      className="w-full resize-y rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold disabled:opacity-60"
                    />

                    <p className="mt-2 text-right text-xs text-muted">
                      {message.length}/5000
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-3 rounded-full bg-charcoal px-6 py-4 text-sm font-semibold text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Sending Message...
                      </>
                    ) : (
                      <>
                        Send Message
                        <ArrowUpRight size={18} />
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs leading-5 text-muted">
                    By submitting this form, you agree to our{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-charcoal underline underline-offset-4"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="mx-auto max-w-4xl px-5 py-20 sm:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Frequently asked questions
          </p>

          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
            Got questions?
          </h2>

          <p className="mt-4 text-sm leading-7 text-muted">
            Here are some answers to help you get started.
          </p>
        </div>

        <div className="mt-12 space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={faq.question}
              className="group rounded-2xl border border-border bg-white p-6"
              open={index === 0}
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                {faq.question}

                <span className="text-xl text-gold transition group-open:rotate-45">
                  +
                </span>
              </summary>

              <p className="mt-4 border-t border-border pt-4 text-sm leading-7 text-muted">
                {faq.answer}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-[#EAE2D4] px-5 py-16 text-center sm:px-8">
        <div className="mx-auto max-w-2xl">
          <h2 className="font-serif text-4xl sm:text-5xl">
            Still need a hand?
          </h2>

          <p className="mt-5 leading-7 text-muted">
            Explore our marketplace or learn how to start selling
            your own digital products.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/explore"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#877724] px-7 py-4 text-sm font-semibold text-white transition-colors duration-200 hover:bg-[#A58B65]"
            >
              Explore Products
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/become-seller"
              className="inline-flex items-center gap-2 rounded-full border border-charcoal px-7 py-4 text-sm font-semibold transition hover:bg-white"
            >
              Become a Seller
            </Link>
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
            <Link href="/about" className="transition hover:text-gold">
              About
            </Link>

            <Link href="/contact" className="transition hover:text-gold">
              Contact
            </Link>

            <Link href="/privacy" className="transition hover:text-gold">
              Privacy
            </Link>

            <Link href="/terms" className="transition hover:text-gold">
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
