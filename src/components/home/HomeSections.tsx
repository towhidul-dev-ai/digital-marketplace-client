"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  CloudDownload,
  CreditCard,
  HeartHandshake,
  Layers3,
  PackageOpen,
  Palette,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  UploadCloud,
  Wallet,
  Zap,
} from "lucide-react";

import { homepageApi } from "@/lib/homepage-api";
import type {
  HomepageCreator,
  HomepageProduct,
  HomepageReview,
  HomepageSectionsResponse,
} from "@/types/homepage";

const sectionReveal = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      ease: "easeOut" as const,
    },
  },
};

const staggerContainer = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.09,
    },
  },
};

function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(price);
}

function getInitial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || "P";
}

function SectionHeading({
  eyebrow,
  title,
  description,
  centered = false,
}: {
  eyebrow: string;
  title: string;
  description: string;
  centered?: boolean;
}) {
  return (
    <motion.div
      variants={sectionReveal}
      className={`mb-10 ${
        centered ? "mx-auto max-w-2xl text-center" : "max-w-2xl"
      }`}
    >
      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#607E6A]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#607E6A]" />
        {eyebrow}
      </span>

      <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#26372D] sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 text-sm leading-7 text-[#78857C] sm:text-base">
        {description}
      </p>
    </motion.div>
  );
}

function Avatar({
  image,
  name,
  size = 48,
}: {
  image: string;
  name: string;
  size?: number;
}) {
  if (image) {
    return (
      <Image
        src={image}
        alt={name}
        width={size}
        height={size}
        unoptimized
        className="rounded-full border border-[#E5EBE6] object-cover"
        style={{
          width: size,
          height: size,
        }}
      />
    );
  }

  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-full bg-[#E8EFEA] font-bold text-[#496B55]"
      style={{
        width: size,
        height: size,
      }}
    >
      {getInitial(name)}
    </div>
  );
}

function ProductCard({
  product,
  index,
  reducedMotion,
}: {
  product: HomepageProduct;
  index: number;
  reducedMotion: boolean | null;
}) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice >= 0 &&
    product.discountPrice < product.regularPrice;

  const displayPrice = hasDiscount
    ? product.discountPrice!
    : product.regularPrice;

  return (
    <motion.article
      variants={sectionReveal}
      whileHover={
        reducedMotion
          ? undefined
          : {
              y: -6,
              transition: { duration: 0.2 },
            }
      }
      className="group overflow-hidden rounded-2xl border border-[#E7ECE8] bg-white transition-shadow duration-300 hover:shadow-xl hover:shadow-[#26372D]/[0.07]"
    >
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#F0F3F0]"
      >
        {product.thumbnail ? (
          <Image
            src={product.thumbnail}
            alt={product.productName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            unoptimized
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <PackageOpen
              size={42}
              className="text-[#9AA99E]"
            />
          </div>
        )}

        <span className="absolute left-3 top-3 rounded-full border border-white/70 bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-[#496B55] shadow-sm">
          {product.category}
        </span>

        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-full bg-[#496B55] px-3 py-1.5 text-[11px] font-bold text-white">
            Special price
          </span>
        )}
      </Link>

      <div className="p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="truncate text-xs font-medium text-[#829087]">
            {product.category}
          </span>

          <span className="flex shrink-0 items-center gap-1 text-xs font-semibold text-[#394740]">
            <Star
              size={13}
              className="fill-[#E8AD45] text-[#E8AD45]"
            />
            {product.averageRating > 0
              ? product.averageRating.toFixed(1)
              : "New"}
            {product.totalReviews > 0 && (
              <span className="font-normal text-[#9AA49D]">
                ({product.totalReviews})
              </span>
            )}
          </span>
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="mt-2 line-clamp-1 text-base font-bold text-[#2F4035] transition-colors group-hover:text-[#607E6A]">
            {product.productName}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-[#829087]">
          {product.shortDescription ||
            "Discover this digital product on PixelMart."}
        </p>

        <div className="mt-4 flex items-center gap-2">
          <Avatar
            image={product.sellerImage}
            name={product.sellerName}
            size={27}
          />
          <span className="truncate text-xs text-[#829087]">
            By{" "}
            <span className="font-semibold text-[#496B55]">
              {product.sellerName}
            </span>
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#EDF0ED] pt-4">
          <div>
            <p className="text-lg font-extrabold text-[#2F4035]">
              {formatPrice(displayPrice)}
            </p>
            {hasDiscount && (
              <p className="text-xs text-[#9AA49D] line-through">
                {formatPrice(product.regularPrice)}
              </p>
            )}
          </div>

          <Link
            href={`/products/${product.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#394F40] px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#607E6A]"
          >
            View Details
            <ArrowUpRight size={14} />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

function ProductGrid({
  products,
  reducedMotion,
  emptyTitle,
}: {
  products: HomepageProduct[];
  reducedMotion: boolean | null;
  emptyTitle: string;
}) {
  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#D5E0D7] bg-white px-6 py-12 text-center">
        <PackageOpen
          size={35}
          className="mx-auto text-[#9AA99E]"
        />
        <p className="mt-3 text-sm font-semibold text-[#496B55]">
          {emptyTitle}
        </p>
        <p className="mt-1 text-xs text-[#89958C]">
          Approved products will appear here when available.
        </p>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.12 }}
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {products.map((product, index) => (
        <ProductCard
          key={product.id}
          product={product}
          index={index}
          reducedMotion={reducedMotion}
        />
      ))}
    </motion.div>
  );
}

function FeaturedCreators({
  creators,
  reducedMotion,
}: {
  creators: HomepageCreator[];
  reducedMotion: boolean | null;
}) {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Meet the community"
          title="Creators behind the creativity"
          description="Discover talented sellers sharing useful digital resources and creative work on PixelMart."
          centered
        />

        {creators.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D5E0D7] py-12 text-center text-sm text-[#829087]">
            Our featured creators will appear here soon.
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {creators.map((creator) => (
              <motion.div
                key={creator.id}
                variants={sectionReveal}
                whileHover={
                  reducedMotion
                    ? undefined
                    : { y: -5, transition: { duration: 0.2 } }
                }
                className="flex items-center gap-4 rounded-2xl border border-[#E7ECE8] bg-[#FBFCFB] p-5 transition-shadow hover:shadow-lg hover:shadow-[#26372D]/[0.05]"
              >
                <Avatar
                  image={creator.image}
                  name={creator.name}
                  size={58}
                />

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate font-bold text-[#2F4035]">
                      {creator.name}
                    </h3>
                    <BadgeCheck
                      size={16}
                      className="shrink-0 text-[#607E6A]"
                    />
                  </div>

                  <p className="mt-1 text-xs text-[#829087]">
                    {creator.publishedProductCount} published{" "}
                    {creator.publishedProductCount === 1
                      ? "product"
                      : "products"}
                  </p>
                </div>

                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#EAF0EB] text-[#607E6A]">
                  <Store size={17} />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

function WhyChoosePixelMart() {
  const benefits = [
    {
      icon: ShieldCheck,
      title: "Secure Purchases",
      description:
        "A checkout experience designed to protect purchase transactions and keep payment processing separate from public product browsing.",
    },
    {
      icon: CloudDownload,
      title: "Convenient Downloads",
      description:
        "Access your purchased digital resources through your buyer account when the order and download are available.",
    },
    {
      icon: Store,
      title: "Creator-Friendly Tools",
      description:
        "Sellers can submit products, manage listings, monitor sales, and present their digital work in one marketplace.",
    },
    {
      icon: BadgeCheck,
      title: "Clear Product Information",
      description:
        "Explore product descriptions, categories, previews, prices, file details, and creator information before purchasing.",
    },
  ];

  return (
    <section className="relative overflow-hidden bg-[#F2F6F2] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="pointer-events-none absolute -right-28 -top-28 h-72 w-72 rounded-full bg-[#DCE9DE]/70 blur-3xl" />

      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="The PixelMart difference"
          title="A better way to discover and sell digital products"
          description="Everything you need for a clearer, more convenient digital marketplace experience."
          centered
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.title}
                variants={sectionReveal}
                whileHover={{
                  y: -5,
                  transition: { duration: 0.2 },
                }}
                className="rounded-2xl border border-[#E1E9E2] bg-white p-6 shadow-sm transition-shadow hover:shadow-lg hover:shadow-[#26372D]/[0.05]"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0EB] text-[#55745D]">
                  <Icon size={23} />
                </div>

                <h3 className="mt-5 font-bold text-[#2F4035]">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[#829087]">
                  {benefit.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

function CustomerReviews({
  reviews,
}: {
  reviews: HomepageReview[];
}) {
  return (
    <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Customer feedback"
          title="Experiences from our customers"
          description="Read feedback shared by customers about products available on PixelMart."
          centered
        />

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D5E0D7] bg-[#FBFCFB] px-6 py-12 text-center">
            <Star
              size={34}
              className="mx-auto text-[#B9C8BC]"
            />
            <h3 className="mt-3 font-bold text-[#496B55]">
              Reviews are coming soon
            </h3>
            <p className="mt-2 text-sm text-[#829087]">
              Verified customer feedback will appear here when
              customers submit reviews.
            </p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.1 }}
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {reviews.map((review) => (
              <motion.article
                key={review.id}
                variants={sectionReveal}
                className="flex h-full flex-col rounded-2xl border border-[#E7ECE8] bg-[#FBFCFB] p-6 transition-shadow hover:shadow-lg hover:shadow-[#26372D]/[0.05]"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        size={15}
                        className={
                          index < review.rating
                            ? "fill-[#E8AD45] text-[#E8AD45]"
                            : "text-[#D6DED8]"
                        }
                      />
                    ))}
                  </div>

                  <span className="text-xs font-medium text-[#98A39A]">
                    {review.rating}/5
                  </span>
                </div>

                <p className="mt-5 flex-1 text-sm leading-7 text-[#66756A]">
                  “{review.comment}”
                </p>

                <div className="mt-6 border-t border-[#E9EEEA] pt-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      image={review.reviewerImage}
                      name={review.reviewerName}
                      size={39}
                    />

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#34483A]">
                        {review.reviewerName}
                      </p>
                      <p className="text-xs text-[#98A39A]">
                        Customer review
                      </p>
                    </div>
                  </div>

                  <Link
                    href={`/products/${review.productId}`}
                    className="mt-4 flex items-center gap-3 rounded-xl bg-[#F0F4F0] p-3 transition-colors hover:bg-[#E6EEE7]"
                  >
                    {review.productImage ? (
                      <Image
                        src={review.productImage}
                        alt={review.productName}
                        width={42}
                        height={42}
                        unoptimized
                        className="h-[42px] w-[42px] rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-[42px] w-[42px] items-center justify-center rounded-lg bg-[#E0E9E1] text-[#607E6A]">
                        <Layers3 size={18} />
                      </div>
                    )}

                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#91A095]">
                        Reviewed product
                      </p>
                      <p className="mt-0.5 truncate text-xs font-bold text-[#496B55]">
                        {review.productName}
                      </p>
                    </div>

                    <ArrowUpRight
                      size={15}
                      className="shrink-0 text-[#607E6A]"
                    />
                  </Link>
                </div>
              </motion.article>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      number: "01",
      icon: Sparkles,
      title: "Discover",
      description:
        "Explore digital products, compare product details, and find resources that match your needs.",
    },
    {
      number: "02",
      icon: CreditCard,
      title: "Purchase",
      description:
        "Sign in to your buyer account and complete your purchase through the available checkout process.",
    },
    {
      number: "03",
      icon: CloudDownload,
      title: "Access",
      description:
        "Find your purchased resources through your account when payment is confirmed and the download is available.",
    },
  ];

  return (
    <section className="bg-[#F8FAF8] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Simple by design"
          title="How PixelMart works"
          description="From finding the right resource to accessing your purchase, the process is straightforward."
          centered
        />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
          className="grid gap-6 md:grid-cols-3"
        >
          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <motion.div
                key={step.number}
                variants={sectionReveal}
                className="relative rounded-2xl border border-[#E5EBE6] bg-white p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold tracking-widest text-[#A8B9AB]">
                    {step.number}
                  </span>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#EAF0EB] text-[#55745D]">
                    <Icon size={23} />
                  </div>
                </div>

                <h3 className="mt-6 text-xl font-bold text-[#2F4035]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-[#829087]">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

function BecomeSeller() {
  return (
    <section className="bg-white px-4 pb-16 sm:px-6 lg:px-8 lg:pb-20">
      <motion.div
        variants={sectionReveal}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#344B3B] px-6 py-12 sm:px-10 lg:px-16 lg:py-16"
      >
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/[0.05]" />
        <div className="pointer-events-none absolute -bottom-36 right-44 h-72 w-72 rounded-full bg-[#789B7D]/20 blur-3xl" />

        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-[#D9E8DB]">
              <HeartHandshake size={14} />
              For digital creators
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight text-white sm:text-4xl">
              Turn your creativity into something more.
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-7 text-[#D1DED3]">
              Share your digital work, build your creator presence,
              and manage your products with PixelMart's seller tools.
            </p>
          </div>

          <Link
            href="/become-a-seller"
            className="group inline-flex shrink-0 items-center gap-3 rounded-xl bg-white px-6 py-4 text-sm font-bold text-[#344B3B] transition-colors hover:bg-[#E8F0E9]"
          >
            Become a Seller
            <ArrowRight
              size={18}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}

function HomeSectionsLoading() {
  return (
    <div className="space-y-12 bg-[#F8FAF8] px-4 py-16">
      <div className="mx-auto grid max-w-7xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-64 animate-pulse rounded-2xl bg-[#E9EFEA]"
          />
        ))}
      </div>
    </div>
  );
}

export default function HomeSections() {
  const reducedMotion = useReducedMotion();

  const [data, setData] =
    useState<HomepageSectionsResponse | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadHomepageSections() {
      try {
        setLoading(true);
        setError(null);

        const result = await homepageApi.getSections();

        if (active) {
          setData(result);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load homepage sections."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadHomepageSections();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <HomeSectionsLoading />;
  }

  if (error || !data) {
    return (
      <section className="bg-[#F8FAF8] px-4 py-12 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-2xl border border-[#E5EBE6] bg-white px-6 py-10 text-center">
          <PackageOpen
            size={35}
            className="mx-auto text-[#829087]"
          />
          <h2 className="mt-4 text-lg font-bold text-[#344B3B]">
            Homepage content is temporarily unavailable
          </h2>
          <p className="mt-2 text-sm text-[#829087]">
            {error || "Please try again later."}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-5 rounded-xl bg-[#394F40] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#607E6A]"
          >
            Refresh page
          </button>
        </div>
      </section>
    );
  }

  return (
    <>
      <FeaturedCreators
        creators={data.creators}
        reducedMotion={reducedMotion}
      />

      <WhyChoosePixelMart />

      <section className="bg-[#F8FAF8] px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#607E6A]">
                Fresh from creators
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#26372D] sm:text-4xl">
                Recently Added
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#829087]">
                Explore the latest approved digital resources
                published on PixelMart.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#55745D] transition-colors hover:text-[#344B3B]"
            >
              Explore products
              <ArrowRight size={17} />
            </Link>
          </div>

          <ProductGrid
            products={data.recentProducts}
            reducedMotion={reducedMotion}
            emptyTitle="No recently added products yet"
          />
        </div>
      </section>

      <CustomerReviews reviews={data.reviews} />

      <section className="bg-white px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#607E6A]">
                Popular with customers
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[#26372D] sm:text-4xl">
                Best-Selling Assets
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#829087]">
                Discover products with the highest recorded sales
                in the marketplace.
              </p>
            </div>

            <Link
              href="/explore"
              className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#55745D] transition-colors hover:text-[#344B3B]"
            >
              Browse marketplace
              <ArrowRight size={17} />
            </Link>
          </div>

          <ProductGrid
            products={data.bestSellingProducts}
            reducedMotion={reducedMotion}
            emptyTitle="No best-selling products yet"
          />
        </div>
      </section>

      <HowItWorks />

      <BecomeSeller />
    </>
  );
}