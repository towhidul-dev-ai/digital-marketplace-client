
import Link from "next/link";

import {
  ArrowRight,
  Sparkles,
  Palette,
  Code2,
  FileText,
  Music2,
  Video,
  Camera,
  Layers3,
  CheckCircle2,
} from "lucide-react";

import ProductSearch from "@/components/shared/ProductSearch";

const assetTypes = [
  {
    name: "Graphics & Design",
    description: "Creative assets",
    icon: Palette,
    color: "bg-[#E8F0E9]",
    iconColor: "text-[#607E6A]",
    size: "large",
  },
  {
    name: "Website Templates",
    description: "Ready-to-use layouts",
    icon: Code2,
    color: "bg-[#E9EFF4]",
    iconColor: "text-[#64849B]",
    size: "small",
  },
  {
    name: "E-books & Documents",
    description: "Digital resources",
    icon: FileText,
    color: "bg-[#F4EEE5]",
    iconColor: "text-[#A17C50]",
    size: "small",
  },
  {
    name: "Audio & Music",
    description: "Sounds and tracks",
    icon: Music2,
    color: "bg-[#F0EAF5]",
    iconColor: "text-[#8B6BA5]",
    size: "small",
  },
  {
    name: "Video & Animation",
    description: "Motion resources",
    icon: Video,
    color: "bg-[#F7EBE8]",
    iconColor: "text-[#B47769]",
    size: "small",
  },
  {
    name: "Photography",
    description: "Photo collections",
    icon: Camera,
    color: "bg-[#EAF0F0]",
    iconColor: "text-[#63898B]",
    size: "large",
  },
];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-[#F8FAF8]">
      {/* Background Decoration */}
      <div className="pointer-events-none absolute -left-32 top-10 h-72 w-72 rounded-full bg-[#DCE9DE]/50 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 bottom-0 h-80 w-80 rounded-full bg-[#DFE9F0]/60 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12 lg:px-8 lg:py-24">
        {/* Left Content */}
        <div className="max-w-2xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#DCE5DD] bg-white/80 px-3.5 py-2 text-xs font-semibold text-[#607E6A] shadow-sm">
            <Sparkles size={15} />
            Your creative resources, all in one place
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-[#394740] sm:text-5xl lg:text-[58px]">
            Discover Digital
            <span className="mt-1 block text-[#7895A8]">
              Resources That
            </span>
            <span className="block">Move Ideas Forward.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-[#77837A] sm:text-lg">
            Explore a growing collection of digital products, creative
            resources, templates, software, and tools. Find what you need
            and bring your next idea to life with PixelMart.
          </p>

          {/* Search */}
          <div className="mt-9 max-w-xl">
            <ProductSearch
              variant="hero"
              placeholder="Search products, creators, software..."
            />

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#89938C]">
              <span className="font-semibold text-[#607E6A]">
                Popular searches:
              </span>

              {["Templates", "UI Kits", "E-books", "Graphics"].map(
                (keyword) => (
                  <Link
                    key={keyword}
                    href={`/explore?search=${encodeURIComponent(keyword)}`}
                    className="transition-colors hover:text-[#394740]"
                  >
                    {keyword}
                  </Link>
                ),
              )}
            </div>
          </div>

          {/* CTA */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/explore"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#394740] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#607E6A] hover:shadow-lg"
            >
              Explore Products

              <ArrowRight
                size={17}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>

            <Link
              href="/become-a-seller"
              className="inline-flex items-center gap-2 rounded-xl border border-[#DCE5DD] bg-white px-6 py-3.5 text-sm font-semibold text-[#394740] transition hover:border-[#A8BFAE] hover:bg-[#F1F5F1]"
            >
              Start Selling
            </Link>
          </div>

          {/* Small Trust Message */}
          <div className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-[#E3E9E3] pt-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#77837A]">
              <CheckCircle2 size={16} className="text-[#7895A8]" />
              Curated digital resources
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-[#77837A]">
              <CheckCircle2 size={16} className="text-[#7895A8]" />
              Creator-focused marketplace
            </div>
          </div>
        </div>

        {/* Right Visual Asset Preview */}
        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full border border-[#DCE5DD] opacity-70" />
          <div className="absolute -bottom-5 -left-5 h-28 w-28 rounded-full border border-[#DCE5DD] opacity-70" />

          <div className="relative rounded-[28px] border border-[#E1E8E1] bg-white/80 p-4 shadow-[0_25px_70px_rgba(57,71,64,0.10)] backdrop-blur-sm sm:p-6">
            {/* Preview Header */}
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#91A098]">
                  Explore collections
                </p>

                <h2 className="mt-1 text-xl font-bold text-[#394740]">
                  Creative digital assets
                </h2>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0E9] text-[#607E6A]">
                <Layers3 size={20} />
              </div>
            </div>

            {/* Asset Grid */}
            <div className="grid grid-cols-2 gap-3">
              {assetTypes.map((asset) => {
                const Icon = asset.icon;
                const isLarge = asset.size === "large";

                return (
                  <Link
                    key={asset.name}
                    href={`/explore?search=${encodeURIComponent(asset.name)}`}
                    className={`group relative overflow-hidden rounded-2xl border border-[#E9EEE9] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#B9CCBD] hover:shadow-md ${
                      isLarge ? "min-h-[150px]" : "min-h-[130px]"
                    } ${asset.color}`}
                  >
                    <div className="flex items-start justify-between">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 ${asset.iconColor}`}
                      >
                        <Icon size={21} />
                      </div>

                      <ArrowRight
                        size={16}
                        className={`${asset.iconColor} opacity-50 transition-all group-hover:translate-x-1 group-hover:opacity-100`}
                      />
                    </div>

                    <div className="mt-5">
                      <p className="text-sm font-bold leading-5 text-[#394740]">
                        {asset.name}
                      </p>

                      <p className="mt-1 text-[11px] text-[#77837A]">
                        {asset.description}
                      </p>
                    </div>

                    <div className="pointer-events-none absolute -bottom-8 -right-5 h-20 w-20 rounded-full border border-white/60" />
                  </Link>
                );
              })}
            </div>

            {/* Bottom Preview Message */}
            <div className="mt-4 flex items-center justify-between rounded-xl border border-[#E5E9E4] bg-white px-4 py-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#394740] text-white">
                  <ShoppingBagIcon />
                </div>

                <div>
                  <p className="text-xs font-bold text-[#394740]">
                    Everything you need
                  </p>

                  <p className="text-[10px] text-[#89938C]">
                    Discover your next resource
                  </p>
                </div>
              </div>

              <Sparkles size={19} className="text-[#7895A8]" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ShoppingBagIcon() {
  return <Layers3 size={18} />;
}
