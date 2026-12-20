"use client";

import Link from "next/link";

const QUICK_LINKS = [
  { label: "About Us",       href: "/about" },
  { label: "Menu",           href: "/menu" },
  { label: "Reservations",   href: "/reservations" },
  { label: "Gallery",        href: "/gallery" },
  { label: "Contact",        href: "/contact" },
  { label: "Kuyash Academy", href: "/academy", highlight: true },
];

export default function FooterNavigation() {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] mb-5 text-red-light">
        Quick Links
      </p>
      <ul className="flex flex-col -my-1.5">
        {QUICK_LINKS.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              className={`inline-block py-1.5 text-sm transition-colors duration-200 hover:text-white font-medium ${
                link.highlight ? "text-red-light" : "text-white/55"
              }`}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
