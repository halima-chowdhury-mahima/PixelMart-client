
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Headphones,
  Send,
  CheckCircle2,
  AlertCircle,
  Mail,
  MessageSquare,
  User,
  Loader2,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const subjects = [
  "General Inquiry",
  "Order Support",
  "Seller Application",
  "Payment Issue",
  "Other",
];

export default function SupportPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "General Inquiry",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setSuccess("");
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }

    if (form.message.trim().length < 10) {
      setError("Your message must contain at least 10 characters.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/support`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          subject: form.subject,
          message: form.message.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Unable to submit your request.");
      }

      setSuccess(
        `Your support request has been submitted successfully! Reference ID: ${result.data.id}`
      );

      setForm({
        name: "",
        email: "",
        subject: "General Inquiry",
        message: "",
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E7E0D4] bg-white px-4 py-3.5 text-sm text-[#25241F] outline-none transition placeholder:text-[#AAA49A] focus:border-[#A58B65] focus:ring-2 focus:ring-[#A58B65]/10";

  return (
    <main className="min-h-screen bg-[#F7F3EA] text-[#25241F]">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-16">
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-[#777167] transition hover:text-[#A58B65]"
        >
          <ArrowLeft size={16} />
          Back to Home
        </Link>

        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <section className="pt-2">
            <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#A58B65]/10 text-[#A58B65]">
              <Headphones size={27} />
            </div>

            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-[#A58B65]">
              PixelMart Support
            </p>

            <h1 className="font-serif text-4xl leading-tight sm:text-5xl">
              How can we
              <br />
              help you?
            </h1>

            <p className="mt-6 max-w-md text-sm leading-7 text-[#777167]">
              Have a question about an order, payment, seller application, or
              anything else? Send us a message. Our team will review your
              request and get back to you.
            </p>

            <div className="mt-10 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#A58B65]">
                  <Mail size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Email Support</h3>
                  <p className="mt-1 text-sm text-[#777167]">
                    Submit your question through the support form.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#A58B65]">
                  <MessageSquare size={19} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold">Dedicated Assistance</h3>
                  <p className="mt-1 text-sm text-[#777167]">
                    Your request will be recorded for our support team.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-[#E7E0D4] bg-white p-6 shadow-sm sm:p-9">
            <div className="mb-8">
              <h2 className="font-serif text-2xl">Send us a message</h2>
              <p className="mt-2 text-sm text-[#777167]">
                Fill in the details below to submit your support request.
              </p>
            </div>

            {success && (
              <div className="mb-6 flex gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                <CheckCircle2 className="mt-0.5 shrink-0" size={19} />
                <p className="break-all">{success}</p>
              </div>
            )}

            {error && (
              <div className="mb-6 flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle className="mt-0.5 shrink-0" size={19} />
                <p>{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA49A]"
                  />
                  <input
                    required
                    minLength={2}
                    maxLength={120}
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="Enter your full name"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Email Address
                </label>
                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-[#AAA49A]"
                  />
                  <input
                    required
                    type="email"
                    maxLength={254}
                    value={form.email}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                    placeholder="you@example.com"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium">
                  Subject
                </label>
                <select
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  className={inputClass}
                >
                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-medium">Your Message</label>
                  <span className="text-xs text-[#AAA49A]">
                    {form.message.length}/5000
                  </span>
                </div>
                <textarea
                  required
                  minLength={10}
                  maxLength={5000}
                  rows={6}
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder="Describe how we can help you..."
                  className={`${inputClass} resize-y`}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25241F] px-6 py-4 text-sm font-semibold text-white transition hover:bg-[#A58B65] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    Submit Support Request
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
