
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  PackageSearch,
  WandSparkles,
} from "lucide-react";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

interface RecommendedProduct {
  _id: string;
  title: string;
  slug: string;
  category: string;
  price: number;
  thumbnail: string;
  averageRating: number;
  reviewCount: number;
}

interface Recommendation {
  product: RecommendedProduct;
  reason: string;
}

interface RecommendationResponse {
  success: boolean;
  message?: string;
  data: Recommendation[];
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

export default function AIRecommendations() {
  const [preferences, setPreferences] = useState("");
  const [recommendations, setRecommendations] = useState<
    Recommendation[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!preferences.trim()) {
      setError("Please describe what kind of digital product you need.");
      return;
    }

    if (preferences.trim().length > 500) {
      setError("Your preferences must be within 500 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setRecommendations([]);
    setSearched(false);

    try {
      const response = await fetch(
        `${API_URL}/api/recommendations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            preferences: preferences.trim(),
          }),
        }
      );

      const result: RecommendationResponse =
        await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to generate recommendations."
        );
      }

      setRecommendations(
        Array.isArray(result.data) ? result.data : []
      );
      setSearched(true);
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

  return (
    <section className="bg-[#F1EDE4] px-6 py-20 lg:px-12 lg:py-28">
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          {/* Intro and preference form */}
          <div>
            <div className="inline-flex items-center gap-2 border border-[#D8CBB5] bg-[#F8F6F1] px-4 py-2.5">
              <Sparkles size={15} className="text-[#A58B65]" />
              <span className="text-[9px] font-semibold tracking-[0.2em] text-[#77746B]">
                POWERED BY ARTIFICIAL INTELLIGENCE
              </span>
            </div>

            <h2 className="mt-6 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
              Find your perfect
              <span className="italic text-[#A58B65]">
                {" "}digital match.
              </span>
            </h2>

            <p className="mt-5 max-w-lg text-[12px] leading-7 text-[#77746B]">
              Tell us what you are looking for. Our AI assistant
              will explore the available marketplace products
              and recommend options that match your needs.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 border border-[#DED6C9] bg-white p-5 shadow-[0_12px_35px_rgba(41,40,33,0.04)] sm:p-6"
            >
              <label
                htmlFor="ai-preferences"
                className="mb-3 block text-[10px] font-semibold tracking-[0.15em] text-[#77746B]"
              >
                WHAT ARE YOU LOOKING FOR?
              </label>

              <textarea
                id="ai-preferences"
                value={preferences}
                onChange={(event) =>
                  setPreferences(event.target.value)
                }
                maxLength={500}
                rows={4}
                placeholder="Example: I need a modern portfolio website template with a clean design..."
                className="w-full resize-none border border-[#E8E2D7] bg-[#F8F6F1] p-4 text-[12px] leading-6 text-[#292821] outline-none transition placeholder:text-[#A7A195] focus:border-[#A58B65]"
              />

              <div className="mt-2 flex justify-between text-[9px] text-[#898478]">
                <span>Describe your needs in a few words.</span>
                <span>{preferences.length}/500</span>
              </div>

              <button
                type="submit"
                disabled={loading || !preferences.trim()}
                className="mt-5 flex w-full items-center justify-center gap-3 bg-[#292821] px-6 py-4 text-[10px] font-semibold tracking-[0.12em] text-white transition hover:bg-[#A58B65] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    FINDING YOUR MATCH...
                  </>
                ) : (
                  <>
                    <WandSparkles size={16} />
                    GENERATE AI RECOMMENDATIONS
                  </>
                )}
              </button>
            </form>

            {error && (
              <div className="mt-5 flex items-start gap-3 border border-red-200 bg-red-50 p-4 text-xs leading-6 text-red-700">
                <AlertCircle size={18} className="mt-0.5 shrink-0" />
                <p>{error}</p>
              </div>
            )}

            <p className="mt-5 text-[10px] leading-6 text-[#898478]">
              Recommendations are generated from actual approved
              products available in the PixelMart marketplace.
            </p>
          </div>

          {/* Results */}
          <div className="min-w-0">
            <div className="mb-6 flex items-center justify-between border-b border-[#DED6C9] pb-5">
              <div>
                <p className="text-[9px] font-semibold tracking-[0.2em] text-[#A58B65]">
                  YOUR PERSONALIZED COLLECTION
                </p>
                <h3 className="mt-2 font-serif text-2xl">
                  AI picks for you
                </h3>
              </div>

              <Sparkles
                size={25}
                strokeWidth={1.3}
                className="text-[#A58B65]"
              />
            </div>

            {loading ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#DED6C9] bg-[#F8F6F1] p-8 text-center">
                <Loader2
                  size={36}
                  className="animate-spin text-[#A58B65]"
                />
                <p className="mt-5 font-serif text-2xl">
                  Finding your perfect match...
                </p>
                <p className="mt-3 text-[11px] text-[#77746B]">
                  Our AI is analyzing the available products.
                </p>
              </div>
            ) : recommendations.length > 0 ? (
              <div className="grid gap-5 sm:grid-cols-2">
                {recommendations.map((item) => (
                  <article
                    key={item.product._id}
                    className="group border border-[#DED6C9] bg-[#F8F6F1] p-4 transition hover:border-[#B9A17D] hover:shadow-[0_12px_30px_rgba(41,40,33,0.06)]"
                  >
                    <Link
                      href={`/products/${item.product._id}`}
                      className="block overflow-hidden bg-[#EAE2D4]"
                    >
                      {item.product.thumbnail ? (
                        <img
                          src={item.product.thumbnail}
                          alt={item.product.title}
                          loading="lazy"
                          className="h-[190px] w-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-[190px] items-center justify-center">
                          <PackageSearch
                            size={35}
                            className="text-[#A58B65]"
                          />
                        </div>
                      )}
                    </Link>

                    <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A58B65]">
                      {item.product.category}
                    </p>

                    <Link
                      href={`/products/${item.product._id}`}
                    >
                      <h4 className="mt-2 font-serif text-xl transition group-hover:text-[#A58B65]">
                        {item.product.title}
                      </h4>
                    </Link>

                    <p className="mt-3 text-[11px] leading-6 text-[#77746B]">
                      {item.reason}
                    </p>

                    <div className="mt-5 flex items-center justify-between border-t border-[#E8E2D7] pt-4">
                      <span className="text-base font-semibold">
                        {formatPrice(item.product.price)}
                      </span>

                      <Link
                        href={`/products/${item.product._id}`}
                        className="inline-flex items-center gap-1 text-[9px] font-semibold hover:text-[#A58B65]"
                      >
                        VIEW PRODUCT
                        <ArrowUpRight size={13} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            ) : searched ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#DED6C9] bg-[#F8F6F1] p-8 text-center">
                <PackageSearch
                  size={38}
                  className="text-[#A58B65]"
                />
                <h4 className="mt-5 font-serif text-2xl">
                  No matching products found.
                </h4>
                <p className="mt-3 max-w-sm text-[11px] leading-6 text-[#77746B]">
                  Try describing your needs differently or
                  explore all available products.
                </p>
                <Link
                  href="/explore"
                  className="mt-6 inline-flex items-center gap-2 bg-[#292821] px-6 py-3 text-[10px] font-semibold text-white hover:bg-[#A58B65]"
                >
                  EXPLORE PRODUCTS
                  <ArrowUpRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="flex min-h-[320px] flex-col items-center justify-center border border-[#DED6C9] bg-[#F8F6F1] p-8 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#EAE2D4]">
                  <Sparkles
                    size={27}
                    className="text-[#A58B65]"
                  />
                </div>
                <h4 className="mt-5 font-serif text-2xl">
                  Your next discovery awaits.
                </h4>
                <p className="mt-3 max-w-sm text-[11px] leading-6 text-[#77746B]">
                  Describe the digital product you need and let
                  AI find relevant products from PixelMart.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
