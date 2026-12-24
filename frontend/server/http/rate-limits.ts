import type { RateLimitRule } from "@/server/infrastructure/rate-limit/rate-limiter";

const TEN_MINUTES = 600;

/**
 * Every limit in one place. Customer limits are generous on purpose: everyone on the restaurant's
 * Wi-Fi shares one address. Staff sign-in is strict, to stop password guessing.
 */
export const RATE_LIMITS = {
  placeOrder: { bucket: "order", max: 150, windowSeconds: TEN_MINUTES },
  viewOrder: { bucket: "order-view", max: 6000, windowSeconds: TEN_MINUTES },
  payOrder: { bucket: "pay", max: 150, windowSeconds: TEN_MINUTES },
  bookTable: { bucket: "reservation", max: 40, windowSeconds: TEN_MINUTES },
  viewReservation: { bucket: "reservation-view", max: 3000, windowSeconds: TEN_MINUTES },
  sendEnquiry: { bucket: "enquiry", max: 40, windowSeconds: TEN_MINUTES },
  staffSignIn: { bucket: "staff-login", max: 10, windowSeconds: 900 },
  managerSignIn: { bucket: "manager-login", max: 10, windowSeconds: 900 },
  register: { bucket: "register", max: 20, windowSeconds: TEN_MINUTES },
  signIn: { bucket: "sign-in", max: 40, windowSeconds: 900 },
  passwordResetRequest: { bucket: "reset-request", max: 10, windowSeconds: 900 },
  passwordReset: { bucket: "reset", max: 20, windowSeconds: 900 },
  passwordCheck: { bucket: "password-check", max: 10, windowSeconds: 900 },
  confirmEmail: { bucket: "confirm-email", max: 30, windowSeconds: 900 },
  resendEmailVerification: { bucket: "verify-resend", max: 10, windowSeconds: 900 },
} satisfies Record<string, RateLimitRule>;
