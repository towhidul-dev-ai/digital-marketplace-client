
"use client";

import { useEffect } from "react";
import ErrorState from "@/components/ui/error-state";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({
  error,
  reset,
}: ErrorPageProps) {
  useEffect(() => {
    console.error("PixelMart application error:", error);
  }, [error]);

  return (
    <ErrorState
      title="We encountered an issue"
      description="Something unexpected happened while loading this page. Please try again."
      onRetry={reset}
    />
  );
}
