import { BUSINESS } from "@/lib/data/business";
import { SITE_URL } from "@/lib/seo";

/**
 * schema.org Restaurant structured data for the homepage.
 * Only confirmed facts from BUSINESS are included; undefined fields are left out.
 */
export default function RestaurantJsonLd() {
  const { address, phones, email, instagram, hours, cuisine, priceRange } = BUSINESS;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: BUSINESS.name,
    ...(BUSINESS.legalName && { legalName: BUSINESS.legalName }),
    slogan: BUSINESS.tagline,
    description: BUSINESS.description,
    url: SITE_URL,
    logo: `${SITE_URL}/images/brand/kuyash.png`,
    image: `${SITE_URL}/opengraph-image`,
    hasMenu: `${SITE_URL}/menu`,
    acceptsReservations: `${SITE_URL}/reservations`,
    ...(address && {
      address: {
        "@type": "PostalAddress",
        streetAddress: address.street,
        addressLocality: address.locality,
        addressRegion: address.region,
        ...(address.postalCode && { postalCode: address.postalCode }),
        addressCountry: address.country,
      },
    }),
    ...(phones.length && { telephone: phones[0].e164 }),
    email,
    ...(instagram.length && { sameAs: instagram.map((profile) => profile.url) }),
    ...(cuisine?.length && { servesCuisine: cuisine }),
    ...(priceRange && { priceRange }),
    ...(hours?.length && {
      openingHoursSpecification: hours.map((h) => ({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: h.days.map((d) => `https://schema.org/${d}`),
        opens: h.opens,
        closes: h.closes,
      })),
    }),
  };

  return (
    <script
      type="application/ld+json"
      // Escape "<" so a value can never close the script tag (per the Next.js JSON-LD guide)
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
