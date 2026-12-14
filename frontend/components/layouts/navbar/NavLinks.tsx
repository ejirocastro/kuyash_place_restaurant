"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { label: "Menu",           href: "/menu",         highlight: false },
  { label: "Catering",       href: "/catering",     highlight: false },
  { label: "Gallery",        href: "/gallery",      highlight: false },
  { label: "About",          href: "/about",        highlight: false },
  { label: "Contact",        href: "/contact",      highlight: false },
  { label: "Kuyash Academy", href: "/academy",      highlight: true  },
];

export default function NavLinks() {
  const pathname = usePathname();

  return (
    <ul className="hidden lg:flex items-center gap-4 xl:gap-6 2xl:gap-8 absolute left-1/2 -translate-x-1/2">
      {NAV_LINKS.map((link) => {
        const isActive = pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href));

        if (link.highlight) {
          return (
            <li key={link.label}>
              <Link
                href={link.href}
                aria-current={isActive ? "page" : undefined}
                className="text-xs xl:text-sm font-bold tracking-wide px-3 xl:px-4 py-1.5 rounded-full text-white bg-red shadow-[0_4px_14px_rgba(217,4,41,0.35)] transition-all duration-200 hover:opacity-90 hover:scale-105 whitespace-nowrap"
              >
                {link.label}
              </Link>
            </li>
          );
        }

        return (
          <li key={link.label}>
            <Link
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className="text-xs xl:text-sm font-semibold tracking-wide text-white transition-colors duration-200 relative group whitespace-nowrap"
            >
              {link.label}
              {/* Underline: full width when active, grows on hover otherwise */}
              <span
                className={`absolute -bottom-1 left-0 h-0.5 rounded-full bg-red transition-all duration-300 ${
                  isActive ? "w-full" : "w-0 group-hover:w-full"
                }`}
              />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
