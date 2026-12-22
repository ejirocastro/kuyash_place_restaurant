import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SITE_NAME, SITE_URL } from "@/lib/seo";
import Navbar from "@/components/layouts/navbar/Navbar";
import Footer from "@/components/layouts/footer";
import ChatButton from "@/components/features/chat/ChatButton";
import HideForStaff from "@/components/layouts/HideForStaff";

// Two families only: Inter for text, Playfair Display for headings. Both preload,
// since body copy and the hero headline render in them on first paint.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  style: ["normal", "italic"],
  display: "swap",
});

// Defaults for every route. Pages set their own title, description and canonical via pageMetadata()
// (lib/seo.ts); no canonical here, or every page without one would point at the homepage.
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    template: `%s | ${SITE_NAME}`,
    default: "Kuyash Place Restaurant",
  },
  description: "Feel confident in every bite — crafted meals you can trust. Delicious comfort for daily living.",
  applicationName: SITE_NAME,
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "en_NG",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("h-full", "antialiased", inter.variable, playfair.variable, "font-sans")}>
      <body className="min-h-full flex flex-col font-sans">
        <HideForStaff><Navbar /></HideForStaff>
        {children}
        <HideForStaff>
          <Footer />
          <ChatButton />
        </HideForStaff>
      </body>
    </html>
  );
}
