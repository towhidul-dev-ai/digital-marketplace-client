
"use client";

import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  showRetry?: boolean;
  showHome?: boolean;
}

export default function ErrorState({
  title = "Something went wrong",
  description =
    "We couldn't complete your request. Please try again.",
  onRetry,
  showRetry = true,
  showHome = true,
}: ErrorStateProps) {
  return (
    <main className="flex min-h-[65vh] w-full items-center justify-center bg-[#F8FAF8] px-5 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-[#E6EBE7] bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50">
          <AlertTriangle className="h-8 w-8 text-red-500" />
        </div>

        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-red-500">
          Something went wrong
        </p>

        <h1 className="text-2xl font-bold tracking-tight text-[#394740] sm:text-3xl">
          {title}
        </h1>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-gray-500">
          {description}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {showRetry && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#607E6A] focus:outline-none focus:ring-2 focus:ring-[#607E6A] focus:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          )}

          {showHome && (
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6EBE7] px-6 py-3 text-sm font-semibold text-[#394740] transition hover:bg-[#F0F3F0]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to home
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
