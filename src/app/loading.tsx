
import { Loader2, Sparkles } from "lucide-react";

export default function Loading() {
  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-[#F7F3EA] px-6">
      <div className="flex flex-col items-center text-center">
        {/* Logo */}
        <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#25241F] shadow-lg">
          <Sparkles className="h-8 w-8 text-[#C5A77B]" />
        </div>

        {/* Brand */}
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#25241F]">
          PixelMart
        </h1>

        <p className="mt-2 text-sm tracking-wide text-[#777167]">
          Your Digital Marketplace
        </p>

        {/* Loader */}
        <div className="mt-10 flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-[#A58B65]" />

          <p className="text-sm font-medium text-[#777167]">
            Preparing something amazing...
          </p>
        </div>

        {/* Loading bar */}
        <div className="mt-6 h-1 w-48 overflow-hidden rounded-full bg-[#E7E0D4]">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-[#A58B65]" />
        </div>
      </div>
    </main>
  );
}
