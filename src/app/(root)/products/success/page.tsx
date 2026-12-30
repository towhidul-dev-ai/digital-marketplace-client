
"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Clock3,
  AlertCircle,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import { paymentApi } from "@/lib/payment-api";

type PaymentStatus =
  | "pending"
  | "paid"
  | "failed"
  | "cancelled";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("orderId");

  const [status, setStatus] = useState<PaymentStatus>("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!orderId) {
      setError("Order ID was not provided.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    const checkPayment = async () => {
      try {
        // Retry briefly while Stripe's webhook is processing.
        for (let attempt = 0; attempt < 15; attempt += 1) {
          const result = await paymentApi.getOrderStatus(orderId);

          if (cancelled) return;

          setStatus(result.paymentStatus);

          if (result.paymentStatus !== "pending") {
            setLoading(false);
            return;
          }

          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, 2000);
          });

          if (cancelled) return;
        }

        if (!cancelled) {
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to verify your payment."
          );
          setLoading(false);
        }
      }
    };

    void checkPayment();

    return () => {
      cancelled = true;
    };
  }, [orderId]);

  return (
    <main className="min-h-[75vh] bg-[#F8FAF8] px-4 py-16">
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm sm:p-12">
        {loading ? (
          <>
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
              <Clock3 className="h-10 w-10 animate-pulse text-blue-600" />
            </div>

            <h1 className="text-2xl font-bold text-[#394740]">
              Verifying your payment
            </h1>

            <p className="mt-3 text-sm leading-6 text-gray-500">
              Your checkout has returned successfully. We are waiting
              for the payment confirmation from Stripe.
            </p>

            <p className="mt-5 text-xs text-gray-400">
              Please don't close this page.
            </p>
          </>
        ) : error ? (
          <>
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>

            <h1 className="text-2xl font-bold text-[#394740]">
              Unable to verify payment
            </h1>

            <p className="mt-3 text-sm text-gray-500">{error}</p>

            <p className="mt-3 text-sm text-gray-500">
              Your payment status has not been confirmed. Please check
              your purchases before attempting another payment.
            </p>
          </>
        ) : status === "paid" ? (
          <>
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
              <CheckCircle2 className="h-11 w-11 text-green-600" />
            </div>

            <h1 className="text-3xl font-bold text-[#394740]">
              Payment Successful!
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              Your payment has been verified successfully. Thank you
              for purchasing from PixelMart.
            </p>

            <div className="mt-6 w-full rounded-xl bg-[#F0F3F0] p-4 text-left">
              <p className="text-xs font-medium text-gray-500">
                Order ID
              </p>
              <p className="mt-1 break-all text-sm font-semibold text-[#394740]">
                {orderId}
              </p>
              <p className="mt-3 text-sm font-semibold text-green-700">
                Payment status: Paid
              </p>
            </div>

            <Link
              href="/dashboard/buyer"
              className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#394740] px-6 py-3 font-semibold text-white transition hover:bg-[#607E6A]"
            >
              <ShoppingBag className="h-5 w-5" />
              Go to Buyer Dashboard
            </Link>
          </>
        ) : (
          <>
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-yellow-50">
              <Clock3 className="h-10 w-10 text-yellow-600" />
            </div>

            <h1 className="text-2xl font-bold text-[#394740]">
              Payment is still processing
            </h1>

            <p className="mt-3 text-sm leading-7 text-gray-500">
              We haven't received final payment confirmation yet.
              Please check your buyer dashboard later before trying
              another payment.
            </p>

            <Link
              href="/dashboard/buyer"
              className="mt-8 rounded-xl bg-[#394740] px-6 py-3 font-semibold text-white transition hover:bg-[#607E6A]"
            >
              Go to Buyer Dashboard
            </Link>
          </>
        )}

        <Link
          href="/"
          className="mt-5 flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#394740]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[70vh] items-center justify-center">
          Verifying payment...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
