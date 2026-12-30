
import { LoaderCircle } from "lucide-react";

interface PageLoaderProps {
  title?: string;
  description?: string;
  fullScreen?: boolean;
}

export default function PageLoader({
  title = "Loading PixelMart",
  description = "Please wait while we prepare everything for you.",
  fullScreen = false,
}: PageLoaderProps) {
  return (
    <main
      className={`flex w-full items-center justify-center bg-[#F8FAF8] px-5 ${
        fullScreen ? "min-h-screen" : "min-h-[65vh]"
      }`}
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex w-full max-w-md flex-col items-center text-center">
        <div className="relative mb-7 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E6EBE7] bg-white shadow-sm">
          <div className="absolute inset-0 animate-pulse rounded-3xl bg-[#607E6A]/5" />

          <LoaderCircle
            className="relative h-9 w-9 animate-spin text-[#607E6A]"
            strokeWidth={1.8}
          />
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-[#394740]">
          {title}
        </h2>

        <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
          {description}
        </p>

        <div className="mt-8 flex w-full max-w-[220px] gap-2">
          <div className="h-1.5 flex-1 animate-pulse rounded-full bg-[#607E6A]" />
          <div className="h-1.5 flex-1 animate-pulse rounded-full bg-[#607E6A]/40 [animation-delay:150ms]" />
          <div className="h-1.5 flex-1 animate-pulse rounded-full bg-[#607E6A]/20 [animation-delay:300ms]" />
        </div>
      </div>
    </main>
  );
}
