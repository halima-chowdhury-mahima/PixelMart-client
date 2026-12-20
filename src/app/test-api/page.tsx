
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

type TestResult = {
  status: number;
  data: unknown;
};

export default function TestApiPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, TestResult>>({});
  const [jwtToken, setJwtToken] = useState("");
  const [tokenLoading, setTokenLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const getJwtToken = async () => {
    setTokenLoading(true);
    setCopied(false);

    try {
      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error(
          tokenResult.error?.message || "Could not retrieve JWT token."
        );
      }

      setJwtToken(tokenResult.data.token);
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Could not retrieve JWT token."
      );
    } finally {
      setTokenLoading(false);
    }
  };

  const copyToken = async () => {
    if (!jwtToken) return;

    try {
      await navigator.clipboard.writeText(jwtToken);
      setCopied(true);
    } catch {
      alert("Could not copy token. Please copy it manually.");
    }
  };

  const testApi = async (endpoint: string) => {
    setLoading(endpoint);

    try {
      const tokenResult = await authClient.token();

      if (tokenResult.error || !tokenResult.data?.token) {
        throw new Error(
          tokenResult.error?.message || "Could not retrieve JWT token."
        );
      }

      const token = tokenResult.data.token;
      setJwtToken(token);

      const response = await fetch(`http://localhost:5000${endpoint}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      setResults((previous) => ({
        ...previous,
        [endpoint]: {
          status: response.status,
          data,
        },
      }));
    } catch (error) {
      setResults((previous) => ({
        ...previous,
        [endpoint]: {
          status: 0,
          data: {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : "Something went wrong.",
          },
        },
      }));
    } finally {
      setLoading(null);
    }
  };

  const endpoints = [
    {
      path: "/api/protected/me",
      title: "Buyer / My Profile API",
      description: "Accessible to authenticated users.",
    },
    {
      path: "/api/protected/seller",
      title: "Seller API",
      description: "Only Seller can access this endpoint.",
    },
    {
      path: "/api/protected/admin",
      title: "Admin API",
      description: "Only Admin can access this endpoint.",
    },
  ];

  return (
    <main className="min-h-screen bg-cream px-5 py-16">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            PixelMart Developer Tools
          </p>

          <h1 className="mt-3 font-serif text-4xl text-charcoal">
            Authentication & RBAC Test
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">
            Test JWT authentication and role-based API permissions.
          </p>
        </div>

        <section className="mb-8 rounded-2xl border border-border bg-white p-6">
          <h2 className="font-serif text-xl text-charcoal">
            JWT Access Token
          </h2>

          <p className="mt-2 text-sm text-muted">
            Generate your current authentication token and copy it to Postman.
          </p>

          <button
            onClick={getJwtToken}
            disabled={tokenLoading}
            className="mt-5 rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition hover:bg-gold disabled:opacity-50"
          >
            {tokenLoading ? "Generating..." : "Generate JWT Token"}
          </button>

          {jwtToken && (
            <div className="mt-5">
              <textarea
                readOnly
                value={jwtToken}
                rows={5}
                className="w-full resize-y rounded-xl border border-border bg-cream p-4 text-xs leading-6 text-charcoal outline-none"
              />

              <button
                onClick={copyToken}
                className="mt-3 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white transition hover:bg-charcoal"
              >
                {copied ? "Copied!" : "Copy JWT Token"}
              </button>

              <p className="mt-3 text-xs text-muted">
                Keep this token private. Anyone with this token may access
                resources allowed by your account.
              </p>
            </div>
          )}
        </section>

        <div className="space-y-5">
          {endpoints.map((endpoint) => {
            const result = results[endpoint.path];

            return (
              <section
                key={endpoint.path}
                className="rounded-2xl border border-border bg-white p-6"
              >
                <h2 className="font-serif text-xl text-charcoal">
                  {endpoint.title}
                </h2>

                <p className="mt-2 text-sm text-muted">
                  {endpoint.description}
                </p>

                <button
                  onClick={() => testApi(endpoint.path)}
                  disabled={loading !== null}
                  className="mt-5 rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading === endpoint.path ? "Testing..." : "Test API"}
                </button>

                {result && (
                  <div className="mt-5 border-t border-border pt-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-charcoal">
                        HTTP Status:
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          result.status === 200
                            ? "bg-green-100 text-green-700"
                            : result.status === 403
                              ? "bg-amber-100 text-amber-700"
                              : "bg-red-100 text-red-700"
                        }`}
                      >
                        {result.status || "Network Error"}
                      </span>

                      {result.status === 200 && (
                        <span className="text-xs text-green-700">
                          Access granted
                        </span>
                      )}

                      {result.status === 403 && (
                        <span className="text-xs text-amber-700">
                          Access denied correctly
                        </span>
                      )}
                    </div>

                    <pre className="mt-4 overflow-x-auto rounded-xl bg-[#25241F] p-5 text-xs leading-6 text-green-300">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs text-muted">
          PixelMart • Secure Role-Based Access Control
        </p>
      </div>
    </main>
  );
}
