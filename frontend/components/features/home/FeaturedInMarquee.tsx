const TAGLINE = "Tastefully Classy";

// Enough repeats to fill wide screens; the list is rendered twice for a seamless loop
const REPEATS = 8;

export default function FeaturedInMarquee() {
  return (
    <section style={{ background: "#ffffff", borderBottom: "1px solid rgba(0,0,0,0.08)" }}>
      <div className="py-5">
        <div className="marquee relative w-full overflow-hidden">
          {/* Two identical copies side by side; the track slides by exactly one copy for a seamless loop */}
          <ul className="marquee-track flex items-center w-max" aria-label={TAGLINE}>
            {[0, 1].map((copy) =>
              Array.from({ length: REPEATS }, (_, i) => (
                <li key={`${copy}-${i}`} className="flex items-center" aria-hidden={copy === 1 || i > 0 || undefined}>
                  <span
                    className="text-lg md:text-xl italic font-semibold whitespace-nowrap"
                    style={{ fontFamily: "var(--font-playfair)", color: "var(--red)" }}
                  >
                    {TAGLINE}
                  </span>
                  <span className="mx-8 md:mx-10 w-1 h-1 rounded-full" style={{ background: "var(--red)" }} />
                </li>
              ))
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
