"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, Heart, Package, UtensilsCrossed, User } from "lucide-react";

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
  /** Set when a customer is signed in */
  customerName: string | null;
  onSignOut: () => void;
}

export default function MobileMenu({ id, isOpen, onClose, wishlistCount, onSignIn, onSignUp, customerName, onSignOut }: MobileMenuProps) {
  const pathname = usePathname();

  // Account shortcuts: the desktop icon buttons are hidden on small screens
  const accountLinks = [
    { label: "Wishlist",  href: "/wishlist", icon: Heart,   badge: wishlistCount },
    { label: "My Orders", href: "/orders",   icon: Package, badge: 0 },
    { label: "Account",   href: "/account",  icon: User,    badge: 0 },
  ];

  return (
    <>
      {isOpen && (
        <div
          id={id}
          className="absolute top-full left-0 right-0 flex flex-col gap-1 px-6 py-5 lg:hidden shadow-xl max-h-[calc(100dvh-64px)] overflow-y-auto overscroll-contain bg-white/96 backdrop-blur-lg border-t border-gray-mid motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-2 [--tw-animation-duration:200ms]"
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

          {NAV_LINKS.map((link) => {
            const active = pathname.startsWith(link.href);
            return (
              <Link
                key={link.label}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`py-3 text-base transition-colors hover:text-red border-b border-gray-mid ${
                  link.highlight || active ? "text-red font-extrabold" : "text-black font-semibold"
                }`}
                onClick={onClose}
              >
                {link.label}
              </Link>
            );
          })}

          {accountLinks.map(({ label, href, icon: Icon, badge }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                aria-current={active ? "page" : undefined}
                className={`py-3 flex items-center justify-between text-base transition-colors hover:text-red border-b border-gray-mid ${
                  active ? "text-red font-extrabold" : "text-black font-semibold"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-red" />
                  {label}
                </span>
                {badge > 0 && (
                  <span className="min-w-6 h-6 px-1.5 rounded-full flex items-center justify-center text-xs font-bold text-white bg-red">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </Link>
            );
          })}

          <Link
            href="/menu"
            onClick={onClose}
            className="mt-3 flex items-center justify-center gap-2 py-3 rounded-full text-sm font-bold border-[1.5px] border-black text-black"
          >
            <UtensilsCrossed className="w-4 h-4" />
            Order Online
          </Link>

          {/* Account */}
          {customerName ? (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-full bg-gray-light pl-5 pr-1.5 py-1.5">
              <span className="text-sm font-semibold text-black truncate">Signed in as {customerName}</span>
              <button type="button" onClick={onSignOut} className="shrink-0 px-4 py-2 rounded-full text-sm font-bold text-white bg-black">
                Sign out
              </button>
            </div>
          ) : (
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
          )}
        </div>
      )}
    </>
  );
}
