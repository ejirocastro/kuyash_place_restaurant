"use client";

import { useState } from "react";
import { api, endpoints, errorMessage } from "@/lib/api";

export default function FooterNewsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await api(endpoints.enquiries, { body: { kind: "newsletter", name: "Newsletter sign-up", email, details: {} } });
      setEmail("");
      setMessage("Thanks! You're on the list.");
    } catch (err) {
      setMessage(errorMessage(err));
    }
    setSending(false);
  };

  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.18em] mb-5 text-red-light">
        Newsletter
      </p>
      <p className="text-sm mb-4 text-white/55">
        Get exclusive offers, new menu drops and special events delivered to your inbox.
      </p>
      <form
        onSubmit={subscribe}
        className="flex flex-col gap-3"
      >
        <label htmlFor="footer-newsletter-email" className="sr-only">
          Email address
        </label>
        <input
          id="footer-newsletter-email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          autoComplete="email"
          required
          className="w-full px-4 py-3 rounded-xl text-base sm:text-sm pointer-coarse:text-base outline-none transition-all duration-200 bg-white/7 border border-white/12 text-white placeholder:text-white/45 focus:border-white/40"
        />
        <button
          type="submit"
          disabled={sending}
          className="disabled:opacity-60 w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 bg-red hover:opacity-90 hover:scale-[1.02] active:scale-95"
        >
          Subscribe
        </button>
        <p role="status" className="text-sm text-white/70 empty:hidden">{message}</p>
      </form>
    </div>
  );
}
