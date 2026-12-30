
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  XCircle,
  ArrowLeft,
  ShoppingBag,
  Home,
} from "lucide-react";

export default function CancelPage() {
  const router = useRouter();

  return (
    <main className="min-h-[75vh] bg-[#F8FAF8] px-4 py-16">
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
          <XCircle className="h-11 w-11 text-red-500" />
        </div>

        <h1 className="text-3xl font-bold text-[#394740]">
          Checkout Cancelled
        </h1>

        <p className="mt-4 text-sm leading-7 text-gray-500">
          Your checkout was cancelled before completion. No successful
          payment has been confirmed for this order.
        </p>

        <div className="mt-7 w-full rounded-xl bg-[#F0F3F0] p-5 text-left">
          <h2 className="font-semibold text-[#394740]">
            What happens next?
          </h2>

          <ul className="mt-3 space-y-2 text-sm text-gray-600">
            <li>• Your order may remain pending temporarily.</li>
            <li>• You can return to PixelMart and continue browsing.</li>
            <li>• Check your purchases before attempting another payment.</li>
          </ul>
        </div>

        <div className="mt-8 flex w-full flex-col gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-3 font-semibold text-white transition hover:bg-[#607E6A]"
          >
            <ShoppingBag className="h-5 w-5" />
            Return to Previous Page
          </button>

          <Link
            href="/dashboard/buyer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#607E6A] px-6 py-3 font-semibold text-[#394740] transition hover:bg-[#F0F3F0]"
          >
            View My Purchases
          </Link>

          <Link
            href="/"
            className="mt-2 flex items-center justify-center gap-2 text-sm text-gray-500 transition hover:text-[#394740]"
          >
            <Home className="h-4 w-4" />
            Back to Home
          </Link>
        </div>

        <p className="mt-6 text-xs text-gray-400">
          Thank you for visiting PixelMart.
        </p>
      </div>
    </main>
  );
}
