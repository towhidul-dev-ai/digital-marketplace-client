
"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({
  error,
  reset,
}: GlobalErrorProps) {
  useEffect(() => {
    console.error("PixelMart global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#F8FAF8]">
        <main className="flex min-h-screen items-center justify-center px-5 py-16">
          <div className="w-full max-w-lg rounded-3xl border border-[#E6EBE7] bg-white p-8 text-center shadow-sm sm:p-12">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-red-500">
              Application error
            </p>

            <h1 className="mt-3 text-2xl font-bold text-[#394740] sm:text-3xl">
              Something went wrong
            </h1>

            <p className="mt-4 text-sm leading-7 text-gray-500">
              PixelMart encountered an unexpected problem.
              Please reload the application.
            </p>

            <button
              type="button"
              onClick={reset}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#394740] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#607E6A]"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
