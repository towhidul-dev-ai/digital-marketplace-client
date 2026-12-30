
"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";

import {
  Search,
  X,
  ArrowRight,
} from "lucide-react";

interface ProductSearchProps {
  initialQuery?: string;
  placeholder?: string;
  variant?: "hero" | "page";
}

export default function ProductSearch({
  initialQuery = "",
  placeholder = "Search products, creators, software, and digital assets...",
  variant = "hero",
}: ProductSearchProps) {
  const router = useRouter();

  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const handleSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // Preserve existing Explore filters.
    const params = new URLSearchParams(window.location.search);

    const keyword = query.trim();

    if (keyword) {
      params.set("search", keyword);
    } else {
      params.delete("search");
    }

    // New search starts from the first page.
    params.delete("page");

    const queryString = params.toString();

    router.push(
      queryString ? `/explore?${queryString}` : "/explore"
    );
  };

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSearch}
      className={`flex w-full items-center gap-2 rounded-2xl border bg-white transition-all duration-200 ${
        isHero
          ? "border-[#DCE5DD] p-2 shadow-[0_12px_35px_rgba(57,71,64,0.10)] focus-within:border-[#7895A8] focus-within:ring-4 focus-within:ring-[#7895A8]/10"
          : "border-[#E1E8E1] p-1.5 shadow-sm focus-within:border-[#7895A8] focus-within:ring-4 focus-within:ring-[#7895A8]/10"
      }`}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 pl-3">
        <Search
          size={isHero ? 21 : 19}
          className="shrink-0 text-[#7895A8]"
        />

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label="Search digital products"
          className={`w-full min-w-0 border-0 bg-transparent text-[#394740] outline-none placeholder:text-[#A0AAA2] focus:ring-0 ${
            isHero
              ? "py-3 text-sm sm:text-base"
              : "py-2.5 text-sm"
          }`}
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#89938C] transition hover:bg-[#F1F5F1] hover:text-[#394740]"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <button
        type="submit"
        className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#394740] font-semibold text-white transition-all duration-200 hover:bg-[#607E6A] ${
          isHero
            ? "px-5 py-3 text-sm sm:px-7"
            : "px-4 py-2.5 text-sm"
        }`}
      >
        <span>Search</span>
        <ArrowRight size={16} />
      </button>
    </form>
  );
}
