"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { unsplashLoader } from "@/lib/assets/unsplashLoader";

export default function AmbianceSection() {
  return (
    <section style={{ background: "#ffffff" }} className="py-16 md:py-24 overflow-x-clip">
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 items-center">

          {/* ── LEFT: text ── */}
          <div className="w-full lg:w-[28%] shrink-0">
            <motion.p
              className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3"
              style={{ color: "var(--red)" }}
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            >
              Our Atmosphere
            </motion.p>
            <motion.h2
              className="font-black mb-4 leading-[1.08]"
              style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(1.8rem, 3vw, 2.6rem)", color: "var(--black)" }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.08 }}
            >
              A Place for Every{" "}
              <em style={{ color: "var(--red)" }}>Occasion.</em>
            </motion.h2>

            {/* Divider */}
            <motion.div
              className="mb-4"
              style={{ width: "40px", height: "2px", background: "var(--red)" }}
              initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.12 }}
            />

            <motion.p
              className="text-sm leading-relaxed mb-8"
              style={{ color: "var(--text-muted)" }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.15 }}
            >
              From intimate dinners to grand celebrations, our space is designed
              to make every moment extraordinary.
            </motion.p>

            <motion.a
              href="/gallery"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-all duration-200 hover:gap-3"
              style={{ color: "var(--black)", letterSpacing: "0.1em" }}
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.22 }}
            >
              Explore Our Space
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </motion.a>
          </div>

          {/* ── RIGHT: asymmetric image grid ── */}
          <div className="w-full lg:flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">

            {/* Large featured image — spans full height on the left (row-span-2 only on sm+) */}
            <motion.div
              className="relative overflow-hidden group sm:row-span-2"
              style={{ borderRadius: "4px", minHeight: "clamp(240px, 50vw, 460px)" }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                loader={unsplashLoader}
                src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4"
                alt=""
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover object-center transition-transform duration-600 group-hover:scale-105"
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 50%)" }} />
            </motion.div>

            {/* Top-right smaller image */}
            <motion.div
              className="relative overflow-hidden group"
              style={{ borderRadius: "4px", height: "clamp(180px, 30vw, 220px)" }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                loader={unsplashLoader}
                src="https://images.unsplash.com/photo-1552566626-52f8b828add9"
                alt=""
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover object-center transition-transform duration-600 group-hover:scale-105"
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.25) 0%, transparent 60%)" }} />
            </motion.div>

            {/* Bottom-right smaller image */}
            <motion.div
              className="relative overflow-hidden group"
              style={{ borderRadius: "4px", height: "clamp(180px, 30vw, 220px)" }}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                loader={unsplashLoader}
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0"
                alt=""
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                className="object-cover object-center transition-transform duration-600 group-hover:scale-105"
              />
              <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.25) 0%, transparent 60%)" }} />
            </motion.div>

          </div>
        </div>
      </div>
    </section>
  );
}
