"use client";

import Image from "next/image";
import Link from "next/link";
import { IMAGES } from "@/lib/assets/images";
import FooterBrand from "./FooterBrand";
import FooterNavigation from "./FooterNavigation";
import FooterHours from "./FooterHours";
import FooterNewsletter from "./FooterNewsletter";

const LEGAL_LINKS = [
  { label: "Privacy Policy",   href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "Refund Policy",    href: "/refunds" },
  { label: "Cookie Policy",    href: "/cookies" },
  { label: "Accessibility",    href: "/accessibility" },
];

export default function Footer() {
  return (
    <footer id="contact" className="bg-[#000] text-white">
      <div className="max-w-6xl mx-auto px-8 md:px-16 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          <FooterBrand />
          <FooterNavigation />
          <FooterHours />
          <FooterNewsletter />
        </div>
      </div>

      {/* Bottom bar */}
      <div className="max-w-6xl mx-auto px-8 md:px-16 py-5 border-t border-white/8">
        {/* Centered crown logo */}
        <div className="flex justify-center mb-4">
          <Image
            src={IMAGES.brand.logo}
            alt="Kuyash Place"
            width={60}
            height={60}
            className="object-contain opacity-40 brightness-0 invert"
          />
        </div>

        <div className="flex flex-wrap justify-center gap-x-4 -mt-2 mb-2 text-xs">
          {LEGAL_LINKS.map((link, i) => (
            <span key={link.href} className="flex items-center gap-4">
              {i > 0 && <span className="text-white/20" aria-hidden>•</span>}
              <Link href={link.href} className="inline-block py-2 text-white/60 hover:text-white transition-colors">
                {link.label}
              </Link>
            </span>
          ))}
        </div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/55">
          <span>© {new Date().getFullYear()} Kuyash Place Restaurant. All rights reserved.</span>
          <span className="text-red-light">Tastefully Classy ✦</span>
        </div>
      </div>
    </footer>
  );
}
