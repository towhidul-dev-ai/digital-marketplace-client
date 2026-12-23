
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Products", href: "/explore" },
  { name: "Become a Seller", href: "/become-a-seller" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#E5E9E4] bg-white/95 backdrop-blur-md">
      <nav className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenu}
          className="group flex items-center gap-2.5"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F0E9] text-[#394740] transition-colors group-hover:bg-[#A8BFAE]">
            <ShoppingBag size={22} strokeWidth={2} />
          </div>

          <div className="flex flex-col">
            <span className="text-xl font-bold tracking-tight text-[#394740]">
              Pixel<span className="text-[#7895A8]">Mart</span>
            </span>
            <span className="text-[10px] font-medium tracking-[0.16em] text-gray-400">
              DIGITAL MARKETPLACE
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-7 lg:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`relative py-2 text-sm font-medium transition-colors ${
                isActive(link.href)
                  ? "text-[#7895A8]"
                  : "text-[#394740] hover:text-[#7895A8]"
              }`}
            >
              {link.name}

              {isActive(link.href) && (
                <span className="absolute -bottom-1 left-0 h-0.5 w-full rounded-full bg-[#A8BFAE]" />
              )}
            </Link>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/signin"
            className="rounded-lg px-4 py-2.5 text-sm font-semibold text-[#394740] transition-colors hover:bg-[#F8F7F2]"
          >
            Log in
          </Link>

          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-lg bg-[#A8BFAE] px-5 py-2.5 text-sm font-semibold text-[#29332F] transition-all hover:bg-[#91AD99] hover:shadow-md"
          >
            Get Started
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-[#394740] transition-colors hover:bg-[#E8F0E9] lg:hidden"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-navigation"
        >
          {isOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-[#E5E9E4] bg-white px-4 pb-5 pt-3 shadow-lg lg:hidden sm:px-6"
        >
          <div className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={closeMenu}
                className={`rounded-lg px-4 py-3 text-sm font-medium transition-colors ${
                  isActive(link.href)
                    ? "bg-[#E8F0E9] text-[#394740]"
                    : "text-[#394740] hover:bg-[#F8F7F2]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#E5E9E4] pt-4">
            <Link
              href="/signin"
              onClick={closeMenu}
              className="rounded-lg border border-[#E5E9E4] px-4 py-3 text-center text-sm font-semibold text-[#394740] transition-colors hover:bg-[#F8F7F2]"
            >
              Log in
            </Link>

            <Link
              href="/register"
              onClick={closeMenu}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#A8BFAE] px-4 py-3 text-sm font-semibold text-[#29332F] transition-colors hover:bg-[#91AD99]"
            >
              Get Started
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
