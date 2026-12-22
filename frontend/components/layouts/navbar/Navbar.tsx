"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, User } from "lucide-react";
import { useAccount, useAccountStore } from "@/lib/store/accountStore";
import { IMAGES } from "@/lib/assets/images";
import { useCartStore } from "@/lib/store/cartStore";
import { useWishlistStore } from "@/lib/store/wishlistStore";
import dynamic from "next/dynamic";
import NavLinks from "./NavLinks";
import MobileMenu from "./MobileMenu";

// Loaded on first open, so the modal and framer-motion stay out of every page's initial bundle
const AuthModal = dynamic(() => import("@/components/features/auth/AuthModal"), { ssr: false });

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled]     = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authView, setAuthView] = useState<"login" | "register">("login");
  // Stays true after the first open so the modal remains mounted and can animate closed
  const [authRequested, setAuthRequested] = useState(false);
  const openAuth = (view: "login" | "register") => {
    setAuthView(view);
    setAuthRequested(true);
    setShowAuthModal(true);
  };
  // Count from `items`, not the store's getters: getters read localStorage data during
  // hydration, which doesn't match the server-rendered HTML
  const cartCount = useCartStore((s) => s.items.reduce((total, item) => total + item.quantity, 0));
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const pathname = usePathname();
  const { customer, ready } = useAccount();
  const signOut = useAccountStore((s) => s.signOut);

  // Only pages with a full-bleed dark hero get a transparent navbar at the top;
  // every other page gets the solid dark bar so the white links stay readable
  const TRANSPARENT_NAV_PAGES = ["/"];
  const alwaysDark = !TRANSPARENT_NAV_PAGES.includes(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-16 transition-all duration-500 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-top-20 [--tw-animation-duration:600ms] [--tw-ease:ease-out] ${
        scrolled || alwaysDark
          ? "bg-[rgba(10,10,10,0.96)] backdrop-blur-lg border-b border-white/6"
          : "bg-transparent"
      } ${scrolled ? "py-1" : "py-1.5"}`}
    >
      {/* ── Logo — far left ── */}
      <Link href="/" className="shrink-0 relative z-10 w-[110px] h-11">
        <Image
          src={IMAGES.brand.logo}
          alt="Kuyash Place"
          width={220}
          height={220}
          className="object-contain absolute top-1/2 left-0 -translate-y-1/2 w-[220px] h-[220px] drop-shadow-[0_4px_12px_rgba(217,4,41,0.25)]"
          priority
        />
      </Link>

      {/* ── Nav links — true centre ── */}
      <NavLinks />

      {/* ── Right actions ── */}
      <div className="hidden lg:flex items-center gap-3 xl:gap-4 shrink-0">
        <Link
          href="/wishlist"
          className="relative w-9 h-9 xl:w-10 xl:h-10 rounded-full flex items-center justify-center border-[1.5px] border-white/25 text-white transition-all duration-200 hover:scale-105"
          aria-label={`Wishlist (${wishlistCount} items)`}
        >
          <Heart className="w-4 h-4 xl:w-5 xl:h-5" />
          {wishlistCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-red"
            >
              {wishlistCount > 9 ? "9+" : wishlistCount}
            </span>
          )}
        </Link>
        <Link
          href="/cart"
          className="relative w-9 h-9 xl:w-10 xl:h-10 rounded-full flex items-center justify-center border-[1.5px] border-white/25 text-white transition-all duration-200 hover:scale-105"
          aria-label={`Cart (${cartCount} items)`}
        >
          <svg className="w-4 h-4 xl:w-5 xl:h-5" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {cartCount > 0 && (
            <span
              className="absolute -top-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-red"
            >
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>
        {customer ? (
          <Link
            href="/account"
            className="relative w-9 h-9 xl:w-10 xl:h-10 rounded-full flex items-center justify-center text-sm font-bold text-white bg-red transition-all duration-200 hover:scale-105"
            aria-label={`My account (${customer.name})`}
            title={customer.name}
          >
            {customer.name.trim().charAt(0).toUpperCase() || <User className="w-4 h-4 xl:w-5 xl:h-5" />}
          </Link>
        ) : (
          <button
            onClick={() => openAuth("login")}
            className="relative w-9 h-9 xl:w-10 xl:h-10 rounded-full flex items-center justify-center border-[1.5px] border-white/25 text-white transition-all duration-200 hover:scale-105"
            aria-label="Sign in"
          >
            <User className="w-4 h-4 xl:w-5 xl:h-5" />
          </button>
        )}
        {ready && !customer && (
          <button
            onClick={() => openAuth("register")}
            className="px-4 xl:px-6 py-2 xl:py-2.5 rounded-full text-xs xl:text-sm font-bold text-white bg-red transition-all duration-200 hover:opacity-90 hover:scale-105 active:scale-95 whitespace-nowrap"
          >
            Sign Up
          </button>
        )}
      </div>

      {/* ── Mobile actions: cart stays one tap away, then the menu toggle ── */}
      <div className="lg:hidden flex items-center gap-1 z-10">
        <Link
          href="/cart"
          onClick={() => setMobileOpen(false)}
          className="relative w-11 h-11 flex items-center justify-center text-white"
          aria-label={`Cart (${cartCount} items)`}
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          {cartCount > 0 && (
            <span
              className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-red"
            >
              {cartCount > 9 ? "9+" : cartCount}
            </span>
          )}
        </Link>
        <button
          className="w-11 h-11 flex items-center justify-center text-white"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
            {mobileOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            }
          </svg>
        </button>
      </div>

      {/* ── Mobile menu ── */}
      <MobileMenu
        id="mobile-menu"
        isOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        wishlistCount={wishlistCount}
        customerName={customer?.name ?? null}
        onSignOut={() => {
          setMobileOpen(false);
          void signOut();
        }}
        onSignIn={() => {
          setMobileOpen(false);
          openAuth("login");
        }}
        onSignUp={() => {
          setMobileOpen(false);
          openAuth("register");
        }}
      />

      {/* Auth Modal */}
      {authRequested && (
        <AuthModal
          isOpen={showAuthModal}
          onClose={() => setShowAuthModal(false)}
          defaultMode={authView}
        />
      )}
    </nav>
  );
}
