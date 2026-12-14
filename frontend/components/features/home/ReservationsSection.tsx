"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { unsplashLoader } from "@/lib/assets/unsplashLoader";

export default function ReservationsSection() {
  return (
    <section className="relative overflow-hidden" style={{ background: "#0a0a0a", minHeight: "580px" }}>

      {/* Full bleed background image */}
      <Image
        loader={unsplashLoader}
        src="https://images.unsplash.com/photo-1424847651672-bf20a4b0982b"
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center opacity-50"
      />

      {/* Dark gradient overlay — uniform on mobile, fades right on desktop */}
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(10,10,10,0.75)",
        }}
      />
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          background: "linear-gradient(to right, rgba(10,10,10,0.6) 0%, rgba(10,10,10,0.3) 45%, rgba(10,10,10,0) 100%)",
        }}
      />
      {/* Subtle top/bottom vignette for cinematic feel */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(10,10,10,0.4) 0%, transparent 20%, transparent 80%, rgba(10,10,10,0.5) 100%)" }} />

      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-14 flex items-center min-h-[580px]">
        <div className="max-w-lg py-14 md:py-20">
          <motion.p
            className="text-xs font-bold uppercase tracking-[0.2em] mb-3"
            style={{ color: "var(--red)" }}
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          >
            Reservations
          </motion.p>

          <motion.h2
            className="font-black mb-5 leading-[1.1]"
            style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2.2rem, 4vw, 3.4rem)", color: "#fff" }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
          >
            Your Table{" "}
            <em style={{ color: "var(--red)" }}>Awaits.</em>
          </motion.h2>

          <motion.p
            className="text-sm leading-relaxed mb-8"
            style={{ color: "rgba(255,255,255,0.55)", maxWidth: "380px" }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}
          >
            Secure your spot for an exceptional dining experience. Every detail is crafted to make your evening truly unforgettable.
          </motion.p>

          <motion.a
            href="/reservations"
            className="inline-flex items-center gap-3 px-8 py-4 text-sm font-bold text-white rounded-full transition-all hover:scale-105"
            style={{ background: "var(--red)", boxShadow: "0 8px 28px rgba(217,4,41,0.35)" }}
            initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            Reserve a Table →
          </motion.a>
        </div>
      </div>
    </section>
  );
}
