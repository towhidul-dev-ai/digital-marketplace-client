
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  Home,
  Search,
  ShoppingBag,
} from "lucide-react";

export default function NotFoundState() {
  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-[#F8FAF8] px-5 py-20">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[#607E6A]/5 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-32 h-[30rem] w-[30rem] rounded-full bg-[#7895A8]/10 blur-3xl" />

      <div className="relative z-10 mx-auto w-full max-w-2xl text-center">
        {/* Brand indicator */}
        <div className="mb-10 inline-flex items-center gap-2 rounded-full border border-[#E6EBE7] bg-white px-4 py-2 shadow-sm">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#394740]">
            <ShoppingBag className="h-4 w-4 text-white" />
          </span>

          <span className="text-sm font-bold tracking-tight text-[#394740]">
            PixelMart
          </span>

          <span className="mx-1 h-4 w-px bg-[#E6EBE7]" />

          <span className="text-xs font-medium text-gray-500">
            Page not found
          </span>
        </div>

        {/* 404 illustration */}
        <div className="relative mx-auto mb-8 flex items-center justify-center">
          <div className="absolute h-64 w-64 rounded-full border border-dashed border-[#607E6A]/20 sm:h-72 sm:w-72" />

          <div className="relative flex items-center justify-center">
            <span className="select-none text-[112px] font-black leading-none tracking-[-0.09em] text-[#394740]/10 sm:text-[160px]">
              404
            </span>

            <div className="absolute flex h-24 w-24 items-center justify-center rounded-[2rem] border border-[#E6EBE7] bg-white shadow-xl shadow-[#394740]/5 sm:h-28 sm:w-28">
              <Compass
                className="h-12 w-12 text-[#607E6A] sm:h-14 sm:w-14"
                strokeWidth={1.4}
              />
            </div>
          </div>

          <span className="absolute right-[16%] top-2 h-3 w-3 rounded-full bg-[#7895A8]/60" />
          <span className="absolute bottom-2 left-[17%] h-2 w-2 rounded-full bg-[#607E6A]/50" />
        </div>

        {/* Main content */}
        <div className="mx-auto max-w-lg">
          <div className="mb-4 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[#607E6A]">
            <span className="h-px w-6 bg-[#607E6A]/50" />
            Lost in the marketplace?
            <span className="h-px w-6 bg-[#607E6A]/50" />
          </div>

          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#394740] sm:text-5xl">
            Oops! This page
            <span className="block text-[#607E6A]">
              doesn't exist.
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-md text-sm leading-7 text-gray-500 sm:text-base">
            The page you're looking for may have been moved,
            deleted, or the link might be incorrect.
            Don't worry, there's plenty more to explore on PixelMart.
          </p>
        </div>

        {/* Action buttons */}
        <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#394740]/10 transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#52685A] hover:shadow-xl sm:w-auto"
          >
            <Home className="h-4 w-4" />
            Back to Homepage
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>

          <Link
            href="/products"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#DCE4DE] bg-white px-7 py-3.5 text-sm font-semibold text-[#394740] transition-all duration-300 hover:-translate-y-0.5 hover:border-[#607E6A] hover:bg-[#F0F3F0] sm:w-auto"
          >
            <Search className="h-4 w-4" />
            Explore Products
          </Link>
        </div>

        {/* Bottom information */}
        <div className="mt-14 border-t border-[#E6EBE7] pt-6">
          <p className="text-xs text-gray-400">
            Need help finding something?
            <Link
              href="/"
              className="ml-1 font-semibold text-[#607E6A] transition hover:text-[#394740]"
            >
              Return to PixelMart
              <ArrowLeft className="ml-1 inline h-3 w-3 rotate-180" />
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
