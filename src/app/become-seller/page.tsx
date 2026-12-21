
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Loader2,
  AlertCircle,
  Clock,
  XCircle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type ApplicationStatus = "pending" | "approved" | "rejected";

type SellerApplication = {
  _id: string;
  userId: string;
  fullName: string;
  storeName: string;
  category: string;
  portfolioUrl?: string;
  message: string;
  status: ApplicationStatus;
  createdAt?: string;
  updatedAt?: string;
};

type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

type UserInfo = {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  image?: string;
};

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
    description: "Register for a free PixelMart account to get started.",
  },
  {
    number: "02",
    title: "Apply as a seller",
    description: "Complete your seller application with your creator details.",
  },
  {
    number: "03",
    title: "Get approved",
    description: "Our admin team will review your application.",
  },
  {
    number: "04",
    title: "Start selling",
    description: "Upload your digital products and start reaching buyers.",
  },
];

const categories = [
  "Website Templates",
  "UI Kits",
  "Source Code",
  "Graphics & Illustrations",
  "E-books",
  "Presentation Templates",
  "Other",
];

function formatDate(date?: string) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "Not available";
  }

  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const config = {
    pending: {
      label: "Pending Review",
      className: "bg-amber-100 text-amber-800",
      icon: Clock,
    },
    approved: {
      label: "Approved",
      className: "bg-green-100 text-green-800",
      icon: Check,
    },
    rejected: {
      label: "Rejected",
      className: "bg-red-100 text-red-800",
      icon: XCircle,
    },
  };

  const item = config[status];
  const Icon = item.icon;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold ${item.className}`}
    >
      <Icon size={14} />
      {item.label}
    </span>
  );
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const session = authClient.useSession();

  const user = session.data?.user as UserInfo | undefined;
  const isAuthenticated = Boolean(session.data?.user);
  const userRole = user?.role || "Buyer";

  const [fullNameOverride, setFullNameOverride] = useState<string | null>(
    null
  );

  const fullName = fullNameOverride ?? user?.name ?? "";

  const [storeName, setStoreName] = useState("");
  const [category, setCategory] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [message, setMessage] = useState("");

  const [application, setApplication] =
    useState<SellerApplication | null>(null);

  const [loadingApplication, setLoadingApplication] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const getAccessToken = useCallback(async () => {
    const result = await authClient.token();

    if (result.error || !result.data?.token) {
      throw new Error(
        result.error?.message || "Unable to obtain authentication token."
      );
    }

    return result.data.token;
  }, []);

  // Fetch application data without updating React state here.
  const fetchMyApplication = useCallback(async (): Promise<
    SellerApplication | null
  > => {
    if (!isAuthenticated) return null;

    const token = await getAccessToken();

    const response = await fetch(
      `${API_URL}/api/seller-applications/my`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        cache: "no-store",
      }
    );

    const result =
      (await response.json()) as ApiResponse<SellerApplication>;

    if (response.status === 404) {
      return null;
    }

    if (!response.ok || !result.success) {
      throw new Error(
        result.message || "Unable to load your seller application."
      );
    }

    return result.data ?? null;
  }, [getAccessToken, isAuthenticated]);

  // Load application after authentication is ready.
  useEffect(() => {
    if (session.isPending || !isAuthenticated) return;

    if (userRole === "Seller") {
      router.replace("/dashboard/seller");
      return;
    }

    if (userRole === "Admin") {
      router.replace("/dashboard/admin");
      return;
    }

    let isActive = true;

    fetchMyApplication()
      .then((data) => {
        if (!isActive) return;

        setApplication(data);
        setError("");
      })
      .catch((err: unknown) => {
        if (!isActive) return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to load your application."
        );
      })
      .finally(() => {
        if (!isActive) return;

        setLoadingApplication(false);
      });

    return () => {
      isActive = false;
    };
  }, [
    session.isPending,
    isAuthenticated,
    userRole,
    router,
    fetchMyApplication,
  ]);

  const handleRefreshApplication = async () => {
    setLoadingApplication(true);
    setError("");
    setSuccess("");

    try {
      const data = await fetchMyApplication();
      setApplication(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to refresh your application."
      );
    } finally {
      setLoadingApplication(false);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!isAuthenticated) {
      router.push("/login?callbackUrl=/become-seller");
      return;
    }

    if (userRole !== "Buyer") {
      setError("Only Buyer accounts can submit seller applications.");
      return;
    }

    if (
      !fullName.trim() ||
      !storeName.trim() ||
      !category ||
      !message.trim()
    ) {
      setError("Please complete all required fields.");
      return;
    }

    if (message.trim().length < 20) {
      setError("Please describe your products in at least 20 characters.");
      return;
    }

    if (portfolioUrl.trim()) {
      try {
        const parsedUrl = new URL(portfolioUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Invalid URL");
        }
      } catch {
        setError("Please enter a valid portfolio URL.");
        return;
      }
    }

    setSubmitting(true);

    try {
      const token = await getAccessToken();

      const response = await fetch(
        `${API_URL}/api/seller-applications`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: fullName.trim(),
            storeName: storeName.trim(),
            category,
            portfolioUrl: portfolioUrl.trim() || undefined,
            message: message.trim(),
          }),
        }
      );

      const result =
        (await response.json()) as ApiResponse<SellerApplication>;

      if (response.status === 409) {
        if (result.data) {
          setApplication(result.data);
        }

        throw new Error(
          result.message ||
            "You already have a pending or approved application."
        );
      }

      if (!response.ok || !result.success || !result.data) {
        throw new Error(
          result.message || "Failed to submit your application."
        );
      }

      setApplication(result.data);
      setSuccess(
        result.message || "Your seller application was submitted successfully."
      );

      setStoreName("");
      setCategory("");
      setPortfolioUrl("");
      setMessage("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    } catch {
      setError("Unable to sign out. Please try again.");
    }
  };

  if (session.isPending) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <div className="text-center">
          <Loader2 className="mx-auto animate-spin text-gold" size={38} />
          <p className="mt-4 text-sm text-muted">
            Checking your account...
          </p>
        </div>
      </main>
    );
  }

  if (!isAuthenticated) {
    return (
      <main className="min-h-screen bg-cream text-charcoal">
        <header className="border-b border-border bg-white">
          <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
            <Link href="/" className="font-serif text-2xl font-bold">
              PixelMart<span className="text-gold">.</span>
            </Link>

            <div className="flex items-center gap-4">
              <Link
                href="/login?callbackUrl=/become-seller"
                className="text-sm font-semibold hover:text-gold"
              >
                Log in
              </Link>

              <Link
                href="/register"
                className="rounded-full bg-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-gold"
              >
                Join PixelMart
              </Link>
            </div>
          </nav>
        </header>

        <section className="mx-auto flex max-w-3xl flex-col items-center px-5 py-24 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <Store size={30} className="text-gold" />
          </div>

          <p className="mt-7 text-xs font-bold uppercase tracking-[0.2em] text-gold">
            For Independent Creators
          </p>

          <h1 className="mt-4 font-serif text-4xl sm:text-5xl">
            Start selling on PixelMart.
          </h1>

          <p className="mt-5 max-w-xl leading-8 text-muted">
            Sign in to your Buyer account to submit a seller application.
            After admin approval, your account will receive Seller access.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link
              href="/login?callbackUrl=/become-seller"
              className="inline-flex items-center gap-3 rounded-full bg-charcoal px-7 py-4 text-sm font-semibold text-white transition hover:bg-gold"
            >
              Log in to apply
              <ArrowRight size={17} />
            </Link>

            <Link
              href="/register"
              className="rounded-full border border-border px-7 py-4 text-sm font-semibold transition hover:border-gold"
            >
              Create an account
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (userRole === "Seller" || userRole === "Admin") {
    return (
      <main className="flex min-h-screen items-center justify-center bg-cream">
        <Loader2 className="animate-spin text-gold" size={36} />
      </main>
    );
  }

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
            <Link href="/about" className="transition hover:text-gold">
              About
            </Link>
          </nav>

          <div className="hidden items-center gap-4 sm:flex">
            <Link
              href="/dashboard/buyer"
              className="text-sm font-semibold transition hover:text-gold"
            >
              Dashboard
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold transition hover:border-gold"
            >
              Sign out
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="rounded-lg border border-border p-2 sm:hidden"
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            <Store size={20} />
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-border bg-white px-5 py-4 sm:hidden">
            <div className="flex flex-col gap-4 text-sm">
              <Link href="/" onClick={() => setMobileMenuOpen(false)}>
                Home
              </Link>
              <Link
                href="/explore"
                onClick={() => setMobileMenuOpen(false)}
              >
                Explore Products
              </Link>
              <Link href="/about" onClick={() => setMobileMenuOpen(false)}>
                About
              </Link>
              <Link
                href="/dashboard/buyer"
                onClick={() => setMobileMenuOpen(false)}
              >
                Buyer Dashboard
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="text-left font-semibold text-red-600"
              >
                Sign out
              </button>
            </div>
          </div>
        )}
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
                Apply Now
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
                      Seller earnings example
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
                  Example: $1,000 sale, $900 seller share.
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

      {/* Steps */}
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

      {/* Commission */}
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
            <p className="text-sm text-white/60">Example breakdown</p>

            <div className="mt-6 flex items-end justify-between">
              <span className="text-sm text-white/70">Product sale</span>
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

      {/* Application */}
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
              Tell us about your store and digital products. Our admin
              team will review your application before granting Seller
              access.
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

              <div className="flex items-start gap-3">
                <CircleDollarSign className="mt-1 shrink-0 text-gold" size={20} />
                <div>
                  <p className="font-semibold">Transparent commission</p>
                  <p className="mt-1 text-sm leading-6 text-muted">
                    Keep 90% of successful product sales.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-border bg-cream p-6 sm:p-9">
            {error && (
              <div
                role="alert"
                className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
              >
                <AlertCircle className="mt-0.5 shrink-0" size={18} />
                <p>{error}</p>
              </div>
            )}

            {success && (
              <div
                role="status"
                className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800"
              >
                <Check className="mt-0.5 shrink-0" size={18} />
                <p>{success}</p>
              </div>
            )}

            {loadingApplication ? (
              <div className="flex min-h-64 flex-col items-center justify-center text-center">
                <Loader2 className="animate-spin text-gold" size={35} />
                <p className="mt-4 text-sm text-muted">
                  Loading your application...
                </p>
              </div>
            ) : application ? (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-serif text-2xl">
                    Your application
                  </h3>

                  <StatusBadge status={application.status} />
                </div>

                <p className="mt-3 text-sm leading-7 text-muted">
                  Your seller application is saved. You can check its
                  current review status below.
                </p>

                <div className="mt-7 space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-6">
                  <div>
                    <p className="text-xs text-muted">Applicant name</p>
                    <p className="mt-1 font-semibold">
                      {application.fullName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Store name</p>
                    <p className="mt-1 font-semibold">
                      {application.storeName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Category</p>
                    <p className="mt-1 font-semibold">
                      {application.category}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Store description</p>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-7">
                      {application.message}
                    </p>
                  </div>

                  {application.portfolioUrl && (
                    <div>
                      <p className="text-xs text-muted">Portfolio</p>
                      <a
                        href={application.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-2 break-all text-sm font-semibold text-gold hover:underline"
                      >
                        {application.portfolioUrl}
                        <ExternalLink size={14} />
                      </a>
                    </div>
                  )}

                  <div>
                    <p className="text-xs text-muted">Submitted on</p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatDate(application.createdAt)}
                    </p>
                  </div>
                </div>

                {application.status === "pending" && (
                  <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                      Your application is under review.
                    </p>
                    <p className="mt-1 text-sm leading-6 text-amber-800">
                      Please wait for the admin team to review your
                      application. You cannot access Seller Dashboard
                      features until approval.
                    </p>
                  </div>
                )}

                {application.status === "rejected" && (
                  <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4">
                    <p className="text-sm font-semibold text-red-900">
                      Your application was not approved.
                    </p>
                    <p className="mt-1 text-sm leading-6 text-red-800">
                      You can contact the PixelMart team if you need
                      clarification about the decision.
                    </p>
                  </div>
                )}

                {application.status === "approved" && (
                  <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-4">
                    <p className="text-sm font-semibold text-green-900">
                      Congratulations! Your application was approved.
                    </p>
                    <p className="mt-1 text-sm leading-6 text-green-800">
                      Your account has been approved for Seller access.
                    </p>

                    <Link
                      href="/dashboard/seller"
                      className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800"
                    >
                      Go to Seller Dashboard
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleRefreshApplication}
                  disabled={loadingApplication}
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-5 py-3 text-sm font-semibold transition hover:border-gold disabled:opacity-50"
                >
                  <RefreshCw
                    size={15}
                    className={loadingApplication ? "animate-spin" : ""}
                  />
                  Refresh application status
                </button>
              </div>
            ) : (
              <>
                <h3 className="font-serif text-2xl">
                  Tell us about your store
                </h3>

                <p className="mt-2 text-sm text-muted">
                  Your application will be sent to the PixelMart admin
                  team for review.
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
                      value={fullName}
                      onChange={(event) =>
                        setFullNameOverride(event.target.value)
                      }
                      placeholder="Enter your full name"
                      required
                      maxLength={100}
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-email"
                      className="mb-2 block text-sm font-medium"
                    >
                      Account email
                    </label>

                    <input
                      id="seller-email"
                      type="email"
                      value={user?.email || ""}
                      readOnly
                      className="w-full cursor-not-allowed rounded-xl border border-border bg-[#f5f1e8] px-4 py-3.5 text-sm text-muted outline-none"
                    />

                    <p className="mt-2 text-xs text-muted">
                      This email comes from your authenticated account.
                    </p>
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
                      minLength={2}
                      maxLength={80}
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="seller-category"
                      className="mb-2 block text-sm font-medium"
                    >
                      Product category
                    </label>

                    <select
                      id="seller-category"
                      value={category}
                      onChange={(event) => setCategory(event.target.value)}
                      required
                      className="w-full rounded-xl border border-border bg-white px-4 py-3.5 text-sm text-charcoal outline-none transition focus:border-gold"
                    >
                      <option value="">Select a category</option>
                      {categories.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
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
                      value={portfolioUrl}
                      onChange={(event) =>
                        setPortfolioUrl(event.target.value)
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
                      Store description
                    </label>

                    <textarea
                      id="seller-message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Describe your store, the digital products you create, and what customers can expect..."
                      rows={5}
                      required
                      minLength={20}
                      maxLength={2000}
                      className="w-full resize-y rounded-xl border border-border bg-white px-4 py-3.5 text-sm outline-none transition focus:border-gold"
                    />

                    <p className="mt-2 text-right text-xs text-muted">
                      {message.length}/2000 characters
                    </p>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-charcoal px-6 py-4 text-sm font-semibold text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="animate-spin" size={18} />
                        Submitting application...
                      </>
                    ) : (
                      <>
                        Submit Seller Application
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>

                  <p className="text-center text-xs leading-5 text-muted">
                    By submitting, you agree that PixelMart may review
                    your application and store information.
                  </p>
                </form>
              </>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-cream px-5 py-20 text-center sm:px-8">
        <div className="mx-auto max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
            Your next chapter starts here
          </p>

          <h2 className="mt-4 font-serif text-4xl sm:text-5xl">
            Ready to share what you create?
          </h2>

          <p className="mt-5 leading-7 text-muted">
            Join a marketplace built to celebrate independent creators
            and great digital products.
          </p>

          <Link
            href="/explore"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-charcoal px-8 py-4 text-sm font-semibold text-white transition hover:bg-gold"
          >
            Explore Marketplace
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

          <div className="flex gap-5 text-sm text-muted">
            <Link href="/privacy" className="hover:text-gold">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-gold">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-gold">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
