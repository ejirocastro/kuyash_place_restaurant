/**
 * Single source of truth for the restaurant's public facts. The footer, contact page,
 * chat bot, policy pages and structured data all read from here.
 *
 * Fields left undefined are unconfirmed and are omitted wherever they'd be shown.
 * Phone, email, Instagram and menu come from the printed menu (December 2026).
 * TODO: confirm address and opening hours with the owner. The site still shows
 * conflicting placeholders for these (hero, footer, contact page, chat bot).
 */

export interface PhoneNumber {
  /** As written locally, e.g. "0803 288 6802" */
  display: string;
  /** E.164 for tel: links and structured data, e.g. "+2348032886802" */
  e164: string;
}

export interface SocialProfile {
  handle: string;
  url: string;
}

export interface OpeningHours {
  /** schema.org day names, e.g. ["Monday", "Tuesday"] */
  days: string[];
  /** 24h "HH:MM" */
  opens: string;
  closes: string;
}

export interface Business {
  name: string;
  legalName?: string;
  tagline: string;
  description: string;
  address?: {
    street: string;
    locality: string; // city or area
    region: string;   // state
    postalCode?: string;
    country: string;  // ISO 3166-1 alpha-2, e.g. "NG"
  };
  phones: PhoneNumber[];
  email: string;
  instagram: SocialProfile[];
  hours?: OpeningHours[];
  cuisine?: string[];
  priceRange?: string; // e.g. "₦₦"
}

export const BUSINESS: Business = {
  name: "Kuyash Place",
  legalName: "Kuyash Place Restaurant",
  tagline: "Tastefully Classy",
  description: "Kuyash Place is a restaurant offering dine-in, table reservations, online ordering, catering and cooking courses.",
  address: undefined,
  phones: [
    { display: "0803 288 6802", e164: "+2348032886802" },
    { display: "0913 670 4378", e164: "+2349136704378" },
  ],
  email: "kuyashplaceng@gmail.com",
  instagram: [
    { handle: "@kuyash_food", url: "https://www.instagram.com/kuyash_food/" },
    { handle: "@kuyashcakes", url: "https://www.instagram.com/kuyashcakes/" },
  ],
  hours: undefined,
  cuisine: ["Nigerian"],
  priceRange: "₦1,000 – ₦15,000",
};
