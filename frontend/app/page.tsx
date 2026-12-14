import HeroSection from "@/components/features/hero/HeroSection";
import FeaturedInMarquee from "@/components/features/home/FeaturedInMarquee";
import StorySection from "@/components/features/home/StorySection";
import SignatureDishes from "@/components/features/home/SignatureDishes";
import AmbianceSection from "@/components/features/home/AmbianceSection";
import ReservationsSection from "@/components/features/home/ReservationsSection";
import RestaurantJsonLd from "@/components/seo/RestaurantJsonLd";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";

// The homepage uses the brand name on its own rather than the "Page | Kuyash Place" template
export const metadata: Metadata = pageMetadata({
  title: "Kuyash Place Restaurant | Tastefully Classy",
  description: "Kuyash Place: dine in, reserve a table, order online or book catering. Tastefully classy food and hospitality.",
  path: "/",
  absoluteTitle: true,
});

export default function Home() {
  return (
    <main>
      <RestaurantJsonLd />
      <HeroSection />
      <FeaturedInMarquee />
      <StorySection />
      <SignatureDishes />
      <AmbianceSection />
      <ReservationsSection />
    </main>
  );
}
