"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Copy,
  KeyRound,
  ShieldCheck,
  Loader2,
  RefreshCw,
  AlertCircle,
  Terminal,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type TestResult = {
  status: number;
  data: unknown;
};

type Endpoint = {
  path: string;
  title: string;
  description: string;
  expectedRole: string;
};

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

const endpoints: Endpoint[] = [
  {
    path: "/api/protected/me",
    title: "Authenticated User API",
    description: "Checks whether the current user has a valid JWT.",
    expectedRole: "Buyer / Seller / Admin",
  },
  {
    path: "/api/protected/seller",
    title: "Seller Protected API",
    description: "Only authenticated Seller accounts should access this API.",
    expectedRole: "Seller",
  },
  {
    path: "/api/protected/admin",
    title: "Admin Protected API",
    description: "Only authenticated Admin accounts should access this API.",
    expectedRole: "Admin",
  },
];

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

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      const responseText = await response.text();

      let data: unknown;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        data = {
          message: responseText || "The server returned an empty response.",
        };
      }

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

  const testAllApis = async () => {
    for (const endpoint of endpoints) {
      await testApi(endpoint.path);
    }
  };

  const getStatusStyle = (status: number) => {
    if (status >= 200 && status < 300) {
      return "bg-green-100 text-green-700";
    }

    if (status === 401) {
      return "bg-red-100 text-red-700";
    }

    if (status === 403) {
      return "bg-amber-100 text-amber-700";
    }

    return "bg-red-100 text-red-700";
  };

  const getStatusMessage = (status: number) => {
    if (status >= 200 && status < 300) {
      return "Request successful";
    }

    if (status === 401) {
      return "Authentication failed";
    }

    if (status === 403) {
      return "Role permission denied";
    }

    if (status === 0) {
      return "Network error";
    }

    return "Request failed";
  };

  return (
    <main className="min-h-screen bg-cream px-5 py-16">
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            PixelMart Developer Tools
          </p>

          <h1 className="mt-3 font-serif text-4xl text-charcoal">
            Authentication & RBAC Test
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">
            Generate JWT tokens and test authentication and role-based API
            permissions.
          </p>
        </div>

        {/* Backend Information */}
        <section className="mb-8 rounded-2xl border border-border bg-white p-6">
          <div className="flex items-center gap-3">
            <Terminal size={21} className="text-gold" />

            <h2 className="font-serif text-xl text-charcoal">
              Backend Configuration
            </h2>
          </div>

          <p className="mt-4 text-xs font-medium uppercase tracking-wider text-muted">
            Connected API Base URL
          </p>

          <p className="mt-2 break-all rounded-xl bg-cream p-4 text-sm text-charcoal">
            {API_URL}
          </p>

          <p className="mt-3 text-xs leading-6 text-muted">
            This URL is configured through NEXT_PUBLIC_API_URL. Change the
            environment variable to switch between local and deployed servers.
          </p>
        </section>

        {/* JWT Token */}
        <section className="mb-8 rounded-2xl border border-border bg-white p-6">
          <div className="flex items-center gap-3">
            <KeyRound size={21} className="text-gold" />

            <h2 className="font-serif text-xl text-charcoal">
              JWT Access Token
            </h2>
          </div>

          <p className="mt-2 text-sm leading-7 text-muted">
            Generate your current authentication token and use it to test
            protected APIs or make authenticated requests in Postman.
          </p>

          <button
            onClick={getJwtToken}
            disabled={tokenLoading}
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50"
          >
            {tokenLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <KeyRound size={16} />
                Generate JWT Token
              </>
            )}
          </button>

          {jwtToken && (
            <div className="mt-5">
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted">
                Your Authentication Token
              </label>

              <textarea
                readOnly
                value={jwtToken}
                rows={5}
                className="w-full resize-y rounded-xl border border-border bg-cream p-4 text-xs leading-6 text-charcoal outline-none"
              />

              <button
                onClick={copyToken}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-medium text-white transition hover:bg-charcoal"
              >
                {copied ? (
                  <>
                    <CheckCircle2 size={16} />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy size={16} />
                    Copy JWT Token
                  </>
                )}
              </button>

              <div className="mt-4 flex gap-3 rounded-xl bg-amber-50 p-4">
                <AlertCircle
                  size={18}
                  className="mt-0.5 shrink-0 text-amber-600"
                />

                <p className="text-xs leading-6 text-amber-800">
                  Keep this token private. Anyone who obtains it may access
                  resources permitted by your account until the token expires
                  or is otherwise invalidated.
                </p>
              </div>
            </div>
          )}
        </section>

        {/* API Tests */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-2xl text-charcoal">
              Protected API Endpoints
            </h2>

            <p className="mt-2 text-sm text-muted">
              Test your current account&apos;s permissions.
            </p>
          </div>

          <button
            onClick={testAllApis}
            disabled={loading !== null}
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-3 text-sm font-medium text-white transition hover:bg-charcoal disabled:opacity-50"
          >
            <RefreshCw size={15} />
            Test All APIs
          </button>
        </div>

        <div className="space-y-5">
          {endpoints.map((endpoint) => {
            const result = results[endpoint.path];

            return (
              <section
                key={endpoint.path}
                className="rounded-2xl border border-border bg-white p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-serif text-xl text-charcoal">
                      {endpoint.title}
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted">
                      {endpoint.description}
                    </p>
                  </div>

                  <ShieldCheck
                    size={22}
                    className="shrink-0 text-gold"
                  />
                </div>

                <div className="mt-4 rounded-xl bg-cream p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                    Endpoint
                  </p>

                  <p className="mt-2 break-all text-sm text-charcoal">
                    GET {endpoint.path}
                  </p>

                  <p className="mt-3 text-xs text-muted">
                    Allowed role: {endpoint.expectedRole}
                  </p>
                </div>

                <button
                  onClick={() => testApi(endpoint.path)}
                  disabled={loading !== null}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-white transition hover:bg-gold disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading === endpoint.path ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Testing...
                    </>
                  ) : (
                    "Test API"
                  )}
                </button>

                {result && (
                  <div className="mt-5 border-t border-border pt-5">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm font-medium text-charcoal">
                        HTTP Status:
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                          result.status
                        )}`}
                      >
                        {result.status || "Network Error"}
                      </span>

                      <span className="text-xs text-muted">
                        {getStatusMessage(result.status)}
                      </span>
                    </div>

                    <pre className="mt-4 overflow-x-auto rounded-xl bg-[#25241F] p-5 text-xs leading-6 text-green-300">
                      {JSON.stringify(result.data, null, 2)}
                    </pre>

                    {result.status === 403 && (
                      <p className="mt-3 flex items-start gap-2 text-xs leading-6 text-amber-700">
                        <AlertCircle
                          size={15}
                          className="mt-0.5 shrink-0"
                        />
                        The server rejected this request because your account
                        does not have the required role. This is expected when
                        testing an endpoint with a different role.
                      </p>
                    )}

                    {result.status === 200 && (
                      <p className="mt-3 flex items-center gap-2 text-xs text-green-700">
                        <CheckCircle2 size={15} />
                        The server accepted this request.
                      </p>
                    )}

                    {result.status === 401 && (
                      <p className="mt-3 flex items-center gap-2 text-xs text-red-700">
                        <XCircle size={15} />
                        Please check your login session and JWT configuration.
                      </p>
                    )}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* Footer */}
        <div className="mt-10 rounded-2xl border border-border bg-white p-6 text-center">
          <ShieldCheck size={24} className="mx-auto text-gold" />

          <h3 className="mt-3 font-serif text-lg text-charcoal">
            Secure Role-Based Access Control
          </h3>

          <p className="mt-2 text-xs leading-6 text-muted">
            PixelMart authentication and authorization testing tools.
          </p>
        </div>
      </div>
    </main>
  );
}