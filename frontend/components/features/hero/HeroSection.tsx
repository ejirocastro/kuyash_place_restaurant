"use client";

import HeroContent from "./HeroContent";
import HeroStats from "./HeroStats";

export default function HeroSection() {
  return (
    <section
      className="relative overflow-hidden"
      style={{ background: "#0d0d0d", minHeight: "100svh" }}
    >
      {/* Decorative red circle rings */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div
          className="absolute rounded-full hidden lg:block"
          style={{
            width: "520px",
            height: "520px",
            top: "55%",
            left: "27%",
            transform: "translate(-50%, -50%)",
            border: "1px solid rgba(217,4,41,0.15)",
          }}
        />
        <div
          className="absolute rounded-full hidden lg:block"
          style={{
            width: "360px",
            height: "360px",
            top: "55%",
            left: "27%",
            transform: "translate(-50%, -50%)",
            border: "1px solid rgba(217,4,41,0.10)",
          }}
        />
      </div>

      {/* Content row — starts BELOW the site navbar (rendered in the root layout) */}
      <div className="relative flex flex-row min-h-svh pt-20 sm:pt-24">

        {/* Left panel — full width on phones/tablets, left half on desktop */}
        <div className="flex flex-col justify-start gap-10 lg:gap-0 lg:justify-between w-full lg:w-[52%] px-5 sm:px-10 lg:px-16 xl:px-20 pb-6 lg:pb-14">
          <HeroContent />
          <HeroStats />
        </div>


      </div>
    </section>
  );
}
