
"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Send,
  Loader2,
  AlertCircle,
  ShoppingBag,
  ArrowRight,
  Bot,
  User,
  RotateCcw,
} from "lucide-react";

interface RecommendedProduct {
  id: string;
  productName: string;
  shortDescription: string;
  category: string;
  thumbnail: string;
  regularPrice: number;
  discountPrice: number;
  tags: string[];
  reason: string;
}

interface RecommendationResponse {
  success: boolean;
  message: string;
  recommendations: RecommendedProduct[];
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  recommendations?: RecommendedProduct[];
}

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/+$/, "");

const WELCOME_MESSAGE =
  "Hello! Welcome to PixelMart AI Shopping Assistant. Tell me what kind of digital product you're looking for, and I'll help you discover relevant products from our marketplace.";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("en-BD", {
    style: "currency",
    currency: "BDT",
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

export default function ProductRecommendation() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: WELCOME_MESSAGE,
    },
  ]);

  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, loading]);

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (loading) return;

    if (trimmedQuery.length < 3) {
      setError("Please enter at least 3 characters.");
      return;
    }

    if (trimmedQuery.length > 500) {
      setError("Your message cannot exceed 500 characters.");
      return;
    }

    // Preserve previous conversation before adding the new message.
    const conversationHistory: ConversationMessage[] = messages
      .filter((message) => message.id !== "welcome")
      .slice(-10)
      .map((message) => ({
        role: message.role,
        content: message.content,
      }));

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmedQuery,
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
    ]);

    setQuery("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(
        `${API_URL}/api/ai/recommendations`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            query: trimmedQuery,
            history: conversationHistory,
          }),
        }
      );

      const data: RecommendationResponse =
        await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            "Failed to generate recommendations."
        );
      }

      const validRecommendations = Array.isArray(
        data.recommendations
      )
        ? data.recommendations
        : [];

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "assistant",
        content:
          data.message ||
          (validRecommendations.length > 0
            ? "Here are some products that match your requirements."
            : "I couldn't find matching products. Try describing what you need in a different way."),
        recommendations: validRecommendations,
      };

      setMessages((previous) => [
        ...previous,
        assistantMessage,
      ]);
    } catch (err) {
      console.error(
        "Product recommendation error:",
        err
      );

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );

      setMessages((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "Sorry, I couldn't process your request right now. Please try sending your message again.",
        },
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleNewChat = () => {
    if (loading) return;

    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hello! Welcome to PixelMart AI Shopping Assistant. What digital product are you looking for today?",
      },
    ]);

    setQuery("");
    setError("");

    inputRef.current?.focus();
  };

  return (
    <section className="w-full bg-[#F8FAF8] py-12 sm:py-16">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        {/* Heading */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E6EBE7] text-[#394740]">
            <Sparkles size={27} />
          </div>

          <span className="text-sm font-semibold uppercase tracking-wider text-[#607E6A]">
            Powered by Google Gemini AI
          </span>

          <h2 className="mt-3 text-3xl font-bold text-[#394740] sm:text-4xl">
            PixelMart AI Assistant
          </h2>

          <p className="mt-3 text-sm leading-7 text-gray-500 sm:text-base">
            Chat with our AI assistant to discover digital products
            that match your needs.
          </p>
        </div>

        {/* Chat Container */}
        <div className="overflow-hidden rounded-3xl border border-[#DCE5DE] bg-white shadow-sm">

          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-[#E6EBE7] bg-white px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#394740] text-white">
                <Bot size={23} />
              </div>

              <div>
                <h3 className="font-bold text-[#394740]">
                  PixelMart Assistant
                </h3>

                <div className="mt-1 flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-green-500" />
                  <span className="text-xs text-gray-500">
                    AI shopping assistant
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleNewChat}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DE] px-3 py-2 text-xs font-semibold text-[#607E6A] transition hover:bg-[#F0F3F0] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RotateCcw size={14} />
              <span className="hidden sm:inline">
                New Chat
              </span>
            </button>
          </div>

          {/* Chat Messages */}
          <div className="h-[520px] space-y-6 overflow-y-auto bg-[#F8FAF8] p-4 sm:p-6">

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex items-start gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    message.role === "user"
                      ? "bg-[#7895A8] text-white"
                      : "bg-[#394740] text-white"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={18} />
                  ) : (
                    <Bot size={19} />
                  )}
                </div>

                {/* Message */}
                <div className="min-w-0 max-w-[88%]">
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
                      message.role === "user"
                        ? "rounded-tr-sm bg-[#394740] text-white"
                        : "rounded-tl-sm border border-[#E6EBE7] bg-white text-gray-700"
                    }`}
                  >
                    {message.content}
                  </div>

                  {/* Product Recommendations */}
                  {message.recommendations &&
                    message.recommendations.length > 0 && (
                      <div className="mt-4 w-full space-y-3">
                        <div className="flex items-center gap-2 text-sm font-bold text-[#394740]">
                          <Sparkles
                            size={16}
                            className="text-[#607E6A]"
                          />
                          Recommended Products
                        </div>

                        {message.recommendations.map(
                          (product) => {
                            const hasDiscount =
                              product.discountPrice > 0 &&
                              product.discountPrice <
                                product.regularPrice;

                            const currentPrice = hasDiscount
                              ? product.discountPrice
                              : product.regularPrice;

                            return (
                              <article
                                key={product.id}
                                className="overflow-hidden rounded-2xl border border-[#E6EBE7] bg-white shadow-sm"
                              >
                                <div className="flex flex-col sm:flex-row">

                                  {/* Product Image */}
                                  <div className="relative aspect-[16/9] w-full shrink-0 bg-[#F0F3F0] sm:aspect-square sm:w-36">
                                    {product.thumbnail ? (
                                      <Image
                                        src={product.thumbnail}
                                        alt={product.productName}
                                        fill
                                        unoptimized
                                        sizes="(max-width: 640px) 100vw, 144px"
                                        className="object-cover"
                                      />
                                    ) : (
                                      <div className="flex h-full items-center justify-center text-[#7895A8]">
                                        <ShoppingBag size={35} />
                                      </div>
                                    )}
                                  </div>

                                  {/* Product Details */}
                                  <div className="min-w-0 flex-1 p-4">
                                    <span className="text-xs font-semibold text-[#607E6A]">
                                      {product.category}
                                    </span>

                                    <h4 className="mt-1 font-bold text-[#394740]">
                                      {product.productName}
                                    </h4>

                                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-gray-500">
                                      {product.shortDescription ||
                                        "Explore this digital product on PixelMart."}
                                    </p>

                                    {/* AI Reason */}
                                    <div className="mt-3 rounded-lg bg-[#F0F3F0] p-3">
                                      <p className="flex items-center gap-1.5 text-xs font-semibold text-[#607E6A]">
                                        <Sparkles size={13} />
                                        AI Recommendation
                                      </p>

                                      <p className="mt-1 text-xs leading-5 text-gray-600">
                                        {product.reason}
                                      </p>
                                    </div>

                                    {/* Price and Link */}
                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                      <div>
                                        <p className="font-bold text-[#394740]">
                                          {formatPrice(currentPrice)}
                                        </p>

                                        {hasDiscount && (
                                          <p className="text-xs text-gray-400 line-through">
                                            {formatPrice(
                                              product.regularPrice
                                            )}
                                          </p>
                                        )}
                                      </div>

                                      <Link
                                        href={`/products/${product.id}`}
                                        className="inline-flex items-center gap-2 rounded-lg bg-[#394740] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#2D3932]"
                                      >
                                        View Product
                                        <ArrowRight size={14} />
                                      </Link>
                                    </div>
                                  </div>
                                </div>
                              </article>
                            );
                          }
                        )}
                      </div>
                    )}
                </div>
              </div>
            ))}

            {/* Typing Indicator */}
            {loading && (
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#394740] text-white">
                  <Bot size={19} />
                </div>

                <div className="flex items-center gap-3 rounded-2xl rounded-tl-sm border border-[#E6EBE7] bg-white px-4 py-3">
                  <Loader2
                    size={17}
                    className="animate-spin text-[#607E6A]"
                  />

                  <span className="text-sm text-gray-500">
                    Finding products for you...
                  </span>
                </div>
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-start gap-2 border-t border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle
                size={17}
                className="mt-0.5 shrink-0"
              />
              {error}
            </div>
          )}

          {/* Message Input */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#E6EBE7] bg-white p-4 sm:p-5"
          >
            <div className="flex items-end gap-3 rounded-2xl border border-[#DCE5DE] bg-[#F8FAF8] p-2 transition focus-within:border-[#7895A8] focus-within:ring-2 focus-within:ring-[#7895A8]/10">

              <textarea
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);

                  if (error) {
                    setError("");
                  }
                }}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" &&
                    !event.shiftKey
                  ) {
                    event.preventDefault();
                    event.currentTarget.form?.requestSubmit();
                  }
                }}
                placeholder="Ask me about digital products..."
                rows={1}
                maxLength={500}
                disabled={loading}
                className="max-h-28 min-h-11 flex-1 resize-y bg-transparent px-3 py-3 text-sm text-gray-700 outline-none placeholder:text-gray-400 disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={
                  loading || query.trim().length < 3
                }
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#394740] text-white transition hover:bg-[#2D3932] disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <Loader2
                    size={19}
                    className="animate-spin"
                  />
                ) : (
                  <Send size={19} />
                )}
              </button>
            </div>

            <p className="mt-3 text-center text-xs text-gray-400">
              Press Enter to send · Shift + Enter for a new line
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
