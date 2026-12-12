"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Package, User } from "lucide-react";

const NAV_LINKS = [
  { label: "Home",             href: "/",              highlight: false },
  { label: "Menu",             href: "/menu",          highlight: false },
  { label: "Catering",         href: "/catering",      highlight: false },
  { label: "Reservations",     href: "/reservations",  highlight: false },
  { label: "Gallery",          href: "/gallery",       highlight: false },
  { label: "About",            href: "/about",         highlight: false },
  { label: "Contact",          href: "/contact",       highlight: false },
  { label: "Kuyash Academy",   href: "/academy",       highlight: true  },
];

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onAuth: (view: "login" | "signup") => void;
  wishlistCount: number;
}

export default function MobileMenu({ isOpen, onClose, onAuth, wishlistCount }: MobileMenuProps) {
  const pathname = usePathname();

  const quickLinks = [
    { label: "Wishlist",  href: "/wishlist", icon: Heart,   badge: wishlistCount },
    { label: "My Orders", href: "/orders",   icon: Package, badge: 0 },
    { label: "Account",   href: "/account",  icon: User,    badge: 0 },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="absolute top-full left-0 right-0 lg:hidden shadow-xl overflow-y-auto overscroll-contain"
          style={{
            background: "rgba(255,255,255,0.98)",
            backdropFilter: "blur(16px)",
            borderTop: "1px solid var(--gray-mid)",
            maxHeight: "calc(100svh - 64px)",
          }}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          <div className="flex flex-col px-5 sm:px-8 pt-3 pb-6">
            {NAV_LINKS.map((link) => {
              const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.label}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className="flex items-center justify-between py-3.5 text-base transition-colors hover:text-red"
                  style={{
                    color: link.highlight || active ? "var(--red)" : "var(--black)",
                    borderBottom: "1px solid var(--gray-mid)",
                    fontWeight: link.highlight ? 800 : active ? 700 : 600,
                  }}
                  onClick={onClose}
                >
                  {link.label}
                  {active && <span className="w-1.5 h-1.5 rounded-full" style={{ background: "var(--red)" }} />}
                </Link>
              );
            })}

            {/* Account shortcuts — the desktop icon buttons are hidden on small screens */}
            <div className="grid grid-cols-3 gap-2 mt-4">
              {quickLinks.map(({ label, href, icon: Icon, badge }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={onClose}
                  className="relative flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl text-xs font-semibold"
                  style={{ background: "var(--off-white)", color: "var(--black)", border: "1px solid var(--gray-mid)" }}
                >
                  <Icon className="w-5 h-5" style={{ color: "var(--red)" }} />
                  {label}
                  {badge > 0 && (
                    <span
                      className="absolute top-1.5 right-1.5 min-w-4.5 h-4.5 px-1 rounded-full flex items-center justify-center text-[10px] font-bold text-white"
                      style={{ background: "var(--red)" }}
                    >
                      {badge > 9 ? "9+" : badge}
                    </span>
                  )}
                </Link>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 mt-3">
              <button
                type="button"
                onClick={() => onAuth("login")}
                className="py-3 rounded-full text-sm font-bold"
                style={{ border: "2px solid var(--gray-mid)", color: "var(--black)" }}
              >
                Log In
              </button>
              <button
                type="button"
                onClick={() => onAuth("signup")}
                className="py-3 rounded-full text-sm font-bold"
                style={{ border: "2px solid var(--black)", color: "var(--black)" }}
              >
                Sign Up
              </button>
            </div>

            <Link
              href="/menu"
              onClick={onClose}
              className="mt-3 text-center py-3.5 rounded-full text-sm font-bold text-white"
              style={{ background: "var(--red)" }}
            >
              Order Online
            </Link>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
