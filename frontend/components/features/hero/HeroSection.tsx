"use client";

import { motion, type Transition } from "framer-motion";
import Image from "next/image";
import { unsplashLoader } from "@/lib/assets/unsplashLoader";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.25, 0.1, 0.25, 1] } satisfies Transition,
});

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden" style={{ minHeight: "100vh" }}>

      {/* ── Full-bleed background image ── */}
      {/* Likely LCP element on desktop: load it first and right-sized */}
      <Image
        loader={unsplashLoader}
        src="https://images.unsplash.com/photo-1504674900247-0877df9cc836"
        alt=""
        fill
        loading="eager"
        fetchPriority="high"
        sizes="100vw"
        quality={75}
        className="object-cover object-center"
      />

      {/* Dark overlay — heavier on left for text legibility, lighter on right to show food */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(to right, rgba(5,5,5,0.92) 0%, rgba(5,5,5,0.70) 45%, rgba(5,5,5,0.35) 100%)",
        }}
      />
      {/* Bottom vignette */}
      <div
        className="absolute bottom-0 left-0 right-0 pointer-events-none"
        style={{ height: "30%", background: "linear-gradient(to top, rgba(5,5,5,0.6) 0%, transparent 100%)" }}
      />

      {/* ── Text content — aligned with rest of page ── */}
      {/* Top-aligned rather than vertically centred: content that streams in late grows
          downward instead of pushing already-painted text up (avoids layout shift) */}
      <div className="relative z-10 w-full min-h-screen flex items-start">
        <div className="w-full max-w-7xl mx-auto px-6 md:px-14 lg:px-16 pt-[max(9rem,20vh)] pb-12 md:pb-16">
          <div className="flex flex-col w-full lg:w-[52%]">

            {/* Tagline pill */}
            <motion.div {...fadeUp(0.1)} className="mb-6">
              <span
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest text-white"
                style={{ background: "var(--red)" }}
              >
                <span>✦</span> Tastefully Classy
              </span>
            </motion.div>

            {/* Headline — not animated: it's the largest text on the page (often the LCP element),
                so it should be visible as soon as the HTML arrives rather than after hydration */}
            <h1 className="mb-6" style={{ lineHeight: 1.05 }}>
              <span
                className="block font-black text-white"
                style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2.2rem, 5.5vw, 5rem)", letterSpacing: "-0.02em" }}
              >
                Experience
              </span>{" "}
              <span
                className="block font-black text-white"
                style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2.2rem, 5.5vw, 5rem)", letterSpacing: "-0.02em" }}
              >
                Dining,
              </span>{" "}
              <span
                className="block font-black"
                style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2.2rem, 5.5vw, 5rem)", letterSpacing: "-0.02em", fontStyle: "italic", color: "var(--red)" }}
              >
                Redefined.
              </span>
            </h1>

            {/* Subtext */}
            <motion.p
              {...fadeUp(0.3)}
              className="mb-6 leading-relaxed"
              style={{ fontSize: "0.95rem", color: "rgba(255,255,255,0.6)", maxWidth: "420px" }}
            >
              At Kuyash Place, every meal is prepared with passion, premium ingredients,
              and an uncompromising commitment to excellence.
            </motion.p>

            {/* Stars */}
            <motion.div {...fadeUp(0.35)} className="flex items-center gap-2 mb-8">
              <div className="flex gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <svg key={i} className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="var(--red)">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <span style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.5)", fontWeight: 600 }}>
                Rated 4.4/5 by 500+ delighted guests
              </span>
            </motion.div>

            {/* CTAs */}
            <motion.div {...fadeUp(0.4)} className="flex items-center gap-3 flex-wrap mb-8">
              <a
                href="/reservations"
                className="flex items-center gap-2 rounded-full font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95"
                style={{ background: "var(--red)", boxShadow: "0 6px 24px rgba(217,4,41,0.5)", fontSize: "0.85rem", padding: "13px 28px" }}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                  <rect x="3" y="4" width="18" height="18" rx="2" /><path strokeLinecap="round" d="M16 2v4M8 2v4M3 10h18" />
                </svg>
                Reserve a Table
              </a>
              <a
                href="/menu"
                className="flex items-center gap-2 rounded-full font-bold text-white transition-all duration-200 hover:scale-105 active:scale-95"
                style={{ border: "2px solid rgba(255,255,255,0.4)", fontSize: "0.85rem", padding: "13px 28px" }}
              >
                View Menu →
              </a>
            </motion.div>

            {/* Opening hours */}
            <motion.div {...fadeUp(0.5)} className="flex items-start gap-3">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="var(--red)" strokeWidth={2} viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" /><path strokeLinecap="round" d="M12 6v6l4 2" />
              </svg>
              <span style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.55)", lineHeight: 1.6 }}>
                <span className="text-white font-semibold">We are open</span>
                {/* Phones: one line per day range, no separators. sm+: single line with separators */}
                <span className="block sm:inline"><span className="hidden sm:inline">&nbsp;·&nbsp;</span>Mon–Sat: 9:00AM–9:00PM</span>
                <span className="block sm:inline"><span className="hidden sm:inline">&nbsp;|&nbsp;</span>Sun: 9:00AM–8:00PM</span>
              </span>
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
