"use client";

import Link from "next/link";
import { CalendarDays, Heart, UtensilsCrossed, User } from "lucide-react";

const NAV_LINKS = [
  { label: "Menu",             href: "/menu",          highlight: false },
  { label: "Catering",         href: "/catering",      highlight: false },
  { label: "Gallery",          href: "/gallery",       highlight: false },
  { label: "About",            href: "/about",         highlight: false },
  { label: "Contact",          href: "/contact",       highlight: false },
  { label: "Kuyash Academy",   href: "/academy",       highlight: true  },
];

interface MobileMenuProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
  wishlistCount: number;
  onSignIn: () => void;
  onSignUp: () => void;
}

export default function MobileMenu({ id, isOpen, onClose, wishlistCount, onSignIn, onSignUp }: MobileMenuProps) {
  return (
    <>
      {isOpen && (
        <div
          id={id}
          className="absolute top-full left-0 right-0 flex flex-col gap-1 px-6 py-5 lg:hidden shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto bg-white/96 backdrop-blur-lg border-t border-gray-mid motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 [--tw-animation-duration:200ms]"
        >
          {/* Primary action first */}
          <Link
            href="/reservations"
            onClick={onClose}
            className="mb-2 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold text-white bg-red"
          >
            <CalendarDays className="w-4 h-4" />
            Reserve a Table
          </Link>

          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              className={`py-3 text-base transition-colors hover:text-red border-b border-gray-mid ${
                link.highlight ? "text-red font-extrabold" : "text-black font-semibold"
              }`}
              onClick={onClose}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href="/wishlist"
            onClick={onClose}
            className="py-3 flex items-center justify-between text-base font-semibold text-black transition-colors hover:text-red border-b border-gray-mid"
          >
            <span className="flex items-center gap-2">
              <Heart className="w-4 h-4 text-red" />
              Wishlist
            </span>
            {wishlistCount > 0 && (
              <span
                className="min-w-6 h-6 px-1.5 rounded-full flex items-center justify-center text-xs font-bold text-white bg-red"
              >
                {wishlistCount > 9 ? "9+" : wishlistCount}
              </span>
            )}
          </Link>

          <Link
            href="/menu"
            onClick={onClose}
            className="mt-3 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold border-[1.5px] border-black text-black"
          >
            <UtensilsCrossed className="w-4 h-4" />
            Order Online
          </Link>

          {/* Account */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onSignIn}
              className="flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold bg-gray-light text-black"
            >
              <User className="w-4 h-4" />
              Sign in
            </button>
            <button
              type="button"
              onClick={onSignUp}
              className="py-3 rounded-full text-sm font-bold text-white bg-black"
            >
              Create account
            </button>
          </div>
        </div>
      )}
    </>
  );
}
