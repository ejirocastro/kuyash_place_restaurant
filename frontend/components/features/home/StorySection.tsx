"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { unsplashLoader } from "@/lib/assets/unsplashLoader";

export default function StorySection() {
  return (
    <section style={{ background: "#ffffff" }} className="py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 md:px-14">
        <div className="flex flex-col md:flex-row gap-12 md:gap-10 lg:gap-16 items-center">

          {/* ── LEFT: text ── */}
          <div className="w-full md:w-1/2 lg:w-[45%]">
            <motion.p
              className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3"
              style={{ color: "var(--red)" }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            >
              Our Philosophy
            </motion.p>

            <motion.h2
              className="font-black mb-5 leading-[1.08]"
              style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(2rem, 3.5vw, 3rem)", color: "var(--black)" }}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
            >
              More Than a Meal.{" "}
              <br />It&apos;s an{" "}
              <em style={{ color: "var(--red)" }}>Experience.</em>
            </motion.h2>

            {/* Divider line */}
            <motion.div
              className="mb-5"
              style={{ width: "40px", height: "2px", background: "var(--red)" }}
              initial={{ opacity: 0, scaleX: 0 }} whileInView={{ opacity: 1, scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.15 }}
            />

            <motion.p
              className="leading-relaxed text-sm mb-3"
              style={{ color: "var(--text-muted)", maxWidth: "420px" }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }}
            >
              We blend the finest ingredients with world-class technique and a passion for hospitality
              to create memorable experiences that linger long after the last bite.
            </motion.p>

            <motion.p
              className="leading-relaxed text-sm mb-8"
              style={{ color: "var(--text-muted)", maxWidth: "420px" }}
              initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.25 }}
            >
              Kuyash Place is a premium dining destination in Apo Resettlement, Abuja — where
              intimate dinners and grand celebrations alike become moments you carry with you.
            </motion.p>

            <motion.a
              href="/about"
              className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-widest transition-all duration-200 hover:gap-3"
              style={{ color: "var(--black)", letterSpacing: "0.1em" }}
              initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
            >
              Discover Our Story
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </motion.a>
          </div>

          {/* ── RIGHT: single large image ── */}
          <motion.div
            className="w-full md:w-1/2 lg:w-[55%] md:shrink"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="relative w-full overflow-hidden"
              style={{ height: "clamp(260px, 50vw, 460px)", borderRadius: "4px" }}
            >
              <Image
                loader={unsplashLoader}
                src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0"
                alt=""
                fill
                sizes="(min-width: 1024px) 55vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover object-center transition-transform duration-700 hover:scale-105"
              />
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}
