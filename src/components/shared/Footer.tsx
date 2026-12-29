
import Link from "next/link";

import {
  ShoppingBag,
  Mail,
  MapPin,
  ArrowUpRight,
  Heart,
} from "lucide-react";

const quickLinks = [
  { name: "Home", href: "/" },
  { name: "Explore Products", href: "/explore" },
  { name: "Become a Seller", href: "/become-a-seller" },
  { name: "About Us", href: "/about" },
  { name: "Contact Us", href: "/contact" },
];

const supportLinks = [
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Terms & Conditions", href: "/terms-and-conditions" },
  { name: "Help & Support", href: "/contact" },
];

const socialLinks = [
  {
    name: "Facebook",
    href: "https://facebook.com",
    shortName: "f",
  },
  {
    name: "Instagram",
    href: "https://instagram.com",
    shortName: "ig",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com",
    shortName: "in",
  },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[#E5E9E4] bg-[#F8FAF8]">
      {/* Main Footer */}
      <div className="mx-auto max-w-7xl px-4 pb-12 pt-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

          {/* Brand Section */}
          <div>
            <Link
              href="/"
              className="group inline-flex items-center gap-2.5"
              aria-label="PixelMart home"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#394740] text-white shadow-sm transition-colors duration-200 group-hover:bg-[#607E6A]">
                <ShoppingBag size={23} strokeWidth={2.1} />
              </div>

              <div>
                <span className="block text-[22px] font-extrabold leading-tight tracking-tight text-[#394740]">
                  Pixel<span className="text-[#7895A8]">Mart</span>
                </span>

                <span className="text-[9px] font-semibold tracking-[0.18em] text-[#87938B]">
                  DIGITAL MARKETPLACE
                </span>
              </div>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-[#77837A]">
              Discover, buy, and sell high-quality digital products in one
              convenient marketplace. PixelMart connects creators with
              customers through a simple and accessible experience.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.name}
                  title={social.name}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E1E8E1] bg-white text-sm font-bold text-[#607E6A] transition-all duration-200 hover:-translate-y-1 hover:border-[#A8BFAE] hover:bg-[#E8F0E9] hover:text-[#394740]"
                >
                  {social.shortName}
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#394740]">
              Quick Links
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {quickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex w-fit items-center gap-1 text-sm text-[#77837A] transition-colors hover:text-[#607E6A]"
                >
                  <span>{link.name}</span>

                  <ArrowUpRight
                    size={13}
                    className="opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100"
                  />
                </Link>
              ))}
            </div>
          </div>

          {/* Support and Legal */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#394740]">
              Legal & Support
            </h3>

            <div className="mt-5 flex flex-col gap-3.5">
              {supportLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm text-[#77837A] transition-colors hover:text-[#607E6A]"
                >
                  {link.name}
                </Link>
              ))}
            </div>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-sm font-bold tracking-wide text-[#394740]">
              Get in Touch
            </h3>

            <p className="mt-5 text-sm leading-6 text-[#77837A]">
              Have a question or need assistance? Our team is here to help.
            </p>

            <div className="mt-5 space-y-4">
              <a
                href="mailto:support@pixelmart.com"
                className="flex items-start gap-3 text-sm text-[#77837A] transition-colors hover:text-[#607E6A]"
              >
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F0E9] text-[#607E6A]">
                  <Mail size={16} />
                </span>

                <span className="break-all pt-1.5">
                  support@pixelmart.com
                </span>
              </a>

              <div className="flex items-start gap-3 text-sm text-[#77837A]">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#E8F0E9] text-[#607E6A]">
                  <MapPin size={16} />
                </span>

                <span className="pt-1.5">Bangladesh</span>
              </div>

              <Link
                href="/contact"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#607E6A] transition-colors hover:text-[#394740]"
              >
                Contact our team
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="border-t border-[#E3E9E3] bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 sm:px-6 md:flex-row lg:px-8">
          <p className="text-center text-xs text-[#89938C]">
            © {currentYear} PixelMart. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link
              href="/privacy-policy"
              className="text-xs font-medium text-[#77837A] transition-colors hover:text-[#607E6A]"
            >
              Privacy Policy
            </Link>

            <span className="h-3 w-px bg-[#DCE5DD]" />

            <Link
              href="/terms-and-conditions"
              className="text-xs font-medium text-[#77837A] transition-colors hover:text-[#607E6A]"
            >
              Terms & Conditions
            </Link>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-[#89938C]">
            Made with
            <Heart
              size={13}
              className="fill-[#7895A8] text-[#7895A8]"
            />
            for creators
          </p>
        </div>
      </div>
    </footer>
  );
}
