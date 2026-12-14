"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { unsplashLoader } from "@/lib/assets/unsplashLoader";

const DISHES = [
  {
    name: "Grilled Lamb Chops",
    desc: "Herb-crusted lamb, rosemary jus, seasonal vegetables",
    price: "₦18,500",
    image: "https://images.unsplash.com/photo-1544025162-d76694265947",
  },
  {
    name: "Pan-Seared Salmon",
    desc: "Lemon butter sauce, asparagus, herb potatoes",
    price: "₦16,000",
    image: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2",
  },
  {
    name: "Truffle Mushroom Pasta",
    desc: "Creamy truffle sauce, wild mushrooms, parmesan",
    price: "₦13,500",
    image: "https://images.unsplash.com/photo-1555949258-eb67b1ef0ceb",
  },
  {
    name: "Belgian Chocolate Delight",
    desc: "Rich chocolate cake, ganache, vanilla ice cream",
    price: "₦7,500",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c",
  },
];

export default function SignatureDishes() {
  return (
    <section style={{ background: "#0a0a0a" }} className="py-16 md:py-24">
      <div className="max-w-7xl mx-auto px-6 md:px-14">

        {/* Centered header */}
        <div className="text-center mb-12">
          <motion.p
            className="text-[11px] font-bold uppercase tracking-[0.25em] mb-3"
            style={{ color: "var(--red)" }}
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          >
            Signature Menu
          </motion.p>
          <motion.h2
            className="font-black leading-tight"
            style={{ fontFamily: "var(--font-playfair)", fontSize: "clamp(1.8rem, 3.5vw, 2.8rem)", color: "#fff" }}
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 }}
          >
            Dishes Crafted to{" "}
            <em style={{ color: "var(--red)" }}>Perfection.</em>
          </motion.h2>
        </div>

        {/* Dish cards — no card box, sit directly on dark bg */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8 mb-10">
          {DISHES.map((dish, i) => (
            <motion.div
              key={dish.name}
              className="group cursor-pointer"
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ y: -6 }}
            >
              {/* Image — circular/plate style, no box */}
              <div
                className="relative overflow-hidden mb-4"
                style={{ height: "220px", borderRadius: "4px" }}
              >
                <Image
                  loader={unsplashLoader}
                  src={dish.image}
                  alt={dish.name}
                  fill
                  sizes="(min-width: 1024px) 25vw, 50vw"
                  className="object-cover object-center transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(to top, rgba(0,0,0,0.3) 0%, transparent 60%)" }}
                />
              </div>

              {/* Info — directly on dark background */}
              <p className="font-bold text-sm mb-1 text-white leading-snug">{dish.name}</p>
              <p className="text-xs leading-relaxed mb-2" style={{ color: "rgba(255,255,255,0.45)" }}>{dish.desc}</p>
              <p className="font-bold text-sm" style={{ color: "var(--red)" }}>{dish.price}</p>
            </motion.div>
          ))}
        </div>

        {/* Centered outlined View Full Menu button */}
        <div className="flex justify-center">
          <motion.a
            href="/menu"
            className="inline-flex items-center gap-2 px-8 py-3 text-sm font-bold text-white transition-all duration-200 hover:bg-white hover:text-black"
            style={{ border: "1px solid rgba(255,255,255,0.35)", borderRadius: "2px", letterSpacing: "0.05em" }}
            initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }}
          >
            VIEW FULL MENU
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </motion.a>
        </div>

      </div>
    </section>
  );
}
