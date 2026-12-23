
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const showValidationError = (message: string) => {
    setError(message);
    toast.error(message);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      showValidationError("Please enter your email and password.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      showValidationError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        showValidationError(
          result.error.message || "Invalid email or password."
        );
        return;
      }

      const role = result.data?.user?.role;

      toast.success("Login successful! Welcome back to PixelMart.");

      const dashboard =
        role === "Admin"
          ? "/dashboard/admin"
          : role === "Seller"
            ? "/dashboard/seller"
            : "/dashboard/buyer";

      window.setTimeout(() => {
        router.push(dashboard);
        router.refresh();
      }, 1000);
    } catch {
      showValidationError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F3EA] px-5 py-10">
      <div className="mx-auto flex min-h-[85vh] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-2xl border border-[#E7E0D4] bg-white shadow-sm lg:grid-cols-2">
          <div className="flex flex-col justify-between bg-[#292821] p-8 text-white sm:p-12">
            <Link href="/" className="font-serif text-3xl font-semibold tracking-tight">
              PixelMart<span className="text-[#C9AA79]">.</span>
            </Link>

            <div className="my-16">
              <p className="mb-5 text-xs uppercase tracking-[0.3em] text-[#C9AA79]">
                A marketplace for creators
              </p>

              <h1 className="max-w-md font-serif text-4xl leading-tight sm:text-5xl">
                Your creative journey starts here.
              </h1>

              <p className="mt-6 max-w-sm text-sm leading-7 text-white/65">
                Discover exceptional digital resources and connect with
                independent creators around the world.
              </p>
            </div>

            <p className="text-xs text-white/45">
              © 2026 PixelMart. All rights reserved.
            </p>
          </div>

          <div className="flex items-center justify-center px-6 py-12 sm:px-12 lg:py-16">
            <div className="w-full max-w-md">
              <Link
                href="/"
                className="mb-10 inline-block text-sm text-[#777167] transition hover:text-[#25241F]"
              >
                ← Back to marketplace
              </Link>

              <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-[#A58B65]">
                Welcome back
              </p>

              <h2 className="font-serif text-4xl text-[#25241F]">
                Sign in
              </h2>

              <p className="mt-3 text-sm text-[#777167]">
                Enter your details to access your PixelMart account.
              </p>

              <form onSubmit={handleSubmit} noValidate className="mt-9 space-y-6">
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
                  <div className="mb-2 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-[#25241F]"
                    >
                      Password
                    </label>
                  </div>

                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      placeholder="Enter your password"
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
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight size={17} />
                    </>
                  )}
                </button>
              </form>

              <p className="mt-8 text-center text-sm text-[#777167]">
                Don&apos;t have an account?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-[#A58B65] transition hover:text-[#292821]"
                >
                  Create an account
                </Link>
              </p>

              <div className="mt-8 border-t border-[#E7E0D4] pt-6 text-center">
                <Link
                  href="/explore"
                  className="text-xs text-[#777167] transition hover:text-[#A58B65]"
                >
                  Continue exploring PixelMart
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
