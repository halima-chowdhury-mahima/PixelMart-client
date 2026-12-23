
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";

export default function LoginPage() {
  const router = useRouter();
  const oauthHandled = useRef(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const googleStatus = params.get("google");

    if (!googleStatus || oauthHandled.current) return;

    oauthHandled.current = true;

    if (googleStatus === "error") {
      toast.error("Google sign-in failed. Please try again.");
      router.replace("/login");
      return;
    }

    if (googleStatus === "success") {
      const verifyGoogleLogin = async () => {
        try {
          const result = await authClient.getSession();

          if (result.error || !result.data?.user) {
            toast.error("Unable to verify your Google login. Please try again.");
            router.replace("/login");
            return;
          }

          const role = result.data.user.role;

          toast.success("Google login successful! Welcome to PixelMart.");

          const dashboard =
            role === "Admin"
              ? "/dashboard/admin"
              : role === "Seller"
                ? "/dashboard/seller"
                : "/dashboard/buyer";

          router.replace(dashboard);
          router.refresh();
        } catch {
          toast.error("Something went wrong during Google login.");
          router.replace("/login");
        }
      };

      void verifyGoogleLogin();
    }
  }, [router]);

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

  const handleGoogleLogin = async () => {
    setError("");

    try {
      setGoogleLoading(true);

      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/login?google=success",
        errorCallbackURL: "/login?google=error",
      });
    } catch {
      setGoogleLoading(false);
      showValidationError("Unable to connect with Google. Please try again.");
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

              <form
                onSubmit={handleSubmit}
                noValidate
                className="mt-9 space-y-6"
              >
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
                  disabled={loading || googleLoading}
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

              <div className="my-6 flex items-center gap-4">
                <div className="h-px flex-1 bg-[#E7E0D4]" />
                <span className="text-xs text-[#AAA398]">OR</span>
                <div className="h-px flex-1 bg-[#E7E0D4]" />
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                disabled={googleLoading || loading}
                className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#E7E0D4] bg-white px-5 py-3.5 text-sm font-medium text-[#25241F] transition hover:bg-[#F7F3EA] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {googleLoading ? (
                  <Loader2 size={19} className="animate-spin" />
                ) : (
                  <svg viewBox="0 0 48 48" className="h-5 w-5">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                      transform="translate(0 4)"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.73 7.18l7.64 5.93c4.46-4.12 7.13-10.2 7.13-17.58Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.19A23.9 23.9 0 0 0 0 24c0 3.87.93 7.52 2.56 10.78l7.97-6.19Z"
                      transform="translate(0 4)"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.9-5.77l-7.64-5.93c-2.12 1.42-4.84 2.25-8.26 2.25-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                    />
                  </svg>
                )}
                {googleLoading ? "Connecting to Google..." : "Continue with Google"}
              </button>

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
