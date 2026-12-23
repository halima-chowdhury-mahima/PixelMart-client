
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    const showValidationError = (message: string) => {
      setError(message);
      toast.error(message);
    };

    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      showValidationError("Please complete all required fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      showValidationError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      showValidationError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      showValidationError("Passwords do not match.");
      return;
    }

    if (!acceptedTerms) {
      showValidationError("Please accept the Terms and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (result.error) {
        const message =
          result.error.message ||
          "Unable to create your account. Please try again.";

        setError(message);
        toast.error(message);
        return;
      }

      toast.success("Registration successful! Welcome to PixelMart.");

      window.setTimeout(() => {
        router.push("/dashboard/buyer");
        router.refresh();
      }, 1200);
    } catch {
      const message = "Something went wrong. Please try again.";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10">
      <div className="mx-auto flex min-h-[85vh] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white shadow-sm lg:grid-cols-2">
          <div className="flex flex-col justify-between bg-[#292821] p-8 text-white sm:p-12">
            <Link
              href="/"
              className="font-serif text-3xl font-semibold tracking-tight"
            >
              PixelMart<span className="text-[#C9AA79]">.</span>
            </Link>

            <div className="my-16">
              <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#C9AA79]">
                Join our creative community
              </p>

              <h1 className="max-w-md font-serif text-4xl leading-tight sm:text-5xl">
                Discover. Create. Grow.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
                Create your account to explore premium digital products
                and discover resources from independent creators.
              </p>
            </div>

            <p className="text-xs text-white/45">
              © 2026 PixelMart. All rights reserved.
            </p>
          </div>

          <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:py-14">
            <div className="w-full max-w-md">
              <Link
                href="/"
                className="mb-8 inline-block text-sm text-[#777167] transition hover:text-[#25241F]"
              >
                ← Back to marketplace
              </Link>

              <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-[#A58B65]">
                Get started
              </p>

              <h2 className="font-serif text-4xl text-[#25241F]">
                Create account
              </h2>

              <p className="mt-3 text-sm text-[#777167]">
                Join PixelMart and start exploring.
              </p>

              <form onSubmit={handleSubmit} className="mt-8 space-y-5">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-[#25241F]"
                  >
                    Full name
                  </label>

                  <input
                    id="name"
                    type="text"
                    autoComplete="name"
                    required
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-[#E7E0D4] bg-white px-4 py-3.5 text-sm text-[#25241F] outline-none transition placeholder:text-[#AAA398] focus:border-[#A58B65] focus:ring-2 focus:ring-[#A58B65]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-[#25241F]"
                  >
                    Email address
                  </label>

                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-[#E7E0D4] bg-white px-4 py-3.5 text-sm text-[#25241F] outline-none transition placeholder:text-[#AAA398] focus:border-[#A58B65] focus:ring-2 focus:ring-[#A58B65]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="password"
                    className="mb-2 block text-sm font-medium text-[#25241F]"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full rounded-lg border border-[#E7E0D4] bg-white px-4 py-3.5 pr-12 text-sm text-[#25241F] outline-none transition placeholder:text-[#AAA398] focus:border-[#A58B65] focus:ring-2 focus:ring-[#A58B65]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777167]"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="confirmPassword"
                    className="mb-2 block text-sm font-medium text-[#25241F]"
                  >
                    Confirm password
                  </label>

                  <div className="relative">
                    <input
                      id="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(event) =>
                        setConfirmPassword(event.target.value)
                      }
                      placeholder="Re-enter your password"
                      className="w-full rounded-lg border border-[#E7E0D4] bg-white px-4 py-3.5 pr-12 text-sm text-[#25241F] outline-none transition placeholder:text-[#AAA398] focus:border-[#A58B65] focus:ring-2 focus:ring-[#A58B65]/10"
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-[#777167]"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

                <label className="flex cursor-pointer items-start gap-3 text-sm text-[#777167]">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(event) =>
                      setAcceptedTerms(event.target.checked)
                    }
                    className="mt-1 h-4 w-4 accent-[#A58B65]"
                  />

                  <span className="leading-6">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      target="_blank"
                      className="font-medium text-[#A58B65] hover:underline"
                    >
                      Terms of Service
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      target="_blank"
                      className="font-medium text-[#A58B65] hover:underline"
                    >
                      Privacy Policy
                    </Link>
                    .
                  </span>
                </label>

                {error && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#292821] px-5 py-4 text-sm font-medium text-white transition hover:bg-[#A58B65] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-7 text-center text-sm text-[#777167]">
                Already have an account?{" "}
                <Link
                  href="/login"
                  className="font-semibold text-[#A58B65] transition hover:text-[#292821]"
                >
                  Sign in
                </Link>
              </p>

              <div className="mt-6 rounded-lg bg-[#F7F3EA] p-4">
                <p className="text-xs leading-5 text-[#777167]">
                  Every new account starts as a Buyer. You can apply to
                  become a Seller after registration. Seller access requires
                  admin approval.
                </p>

                <Link
                  href="/become-seller"
                  className="mt-2 inline-block text-xs font-semibold text-[#A58B65] hover:underline"
                >
                  Learn about selling on PixelMart →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
