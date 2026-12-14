"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { BUSINESS } from "@/lib/data/business";

// The panel (and framer-motion with it) only loads the first time someone opens the chat
const ChatPanel = dynamic(() => import("./ChatPanel"), { ssr: false });

interface Message {
  from: "user" | "bot";
  text: string;
}

const BOT_REPLIES: Record<string, string> = {
  default:      "Hi there! 👋 How can I help you today?",
  menu:         "Our menu has rice dishes, noodles and pasta, soups with swallow, sauces and stews, chips and fresh juices. Type 'order' to get started!",
  order:        `You can place an order by clicking the **Order Now** button at the top of the page, or call us on ${BUSINESS.phones[0].display}.`,
  hours:        "We're open Mon–Sat 09:00am–10:00pm and Sunday 09:00am–08:00pm.",
  delivery:     "We deliver in an average of 30 minutes! 🚀 Fresh and hot to your door.",
  reservation:  `To make a reservation please scroll to the Reservations section or call ${BUSINESS.phones[0].display}.`,
  hello:        "Hello! Welcome to Kuyash Place 👑 Tastefully Classy. How can I assist you?",
  hi:           "Hello! Welcome to Kuyash Place 👑 Tastefully Classy. How can I assist you?",
  price:        "Our dishes start from ₦1,000. See the full menu for all prices.",
};

function getBotReply(input: string): string {
  const lower = input.toLowerCase();
  for (const key of Object.keys(BOT_REPLIES)) {
    if (key !== "default" && lower.includes(key)) return BOT_REPLIES[key];
  }
  return BOT_REPLIES.default;
}

export default function ChatButton() {
  const [open, setOpen]       = useState(false);
  const [hovered, setHovered] = useState(false);
  const [input, setInput]     = useState("");
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: "Hi! 👋 Welcome to Kuyash Place. Ask me anything — menu, hours, delivery, reservations!" },
  ]);

  function send() {
    const text = input.trim();
    if (!text) return;
    const userMsg: Message = { from: "user", text };
    const botMsg: Message  = { from: "bot",  text: getBotReply(text) };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setTimeout(() => setMessages((prev) => [...prev, botMsg]), 600);
  }

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end gap-3">
      {/* ── Chat panel ── */}
      {open && (
        <ChatPanel
          messages={messages}
          input={input}
          onInputChange={setInput}
          onSend={send}
          onClose={() => setOpen(false)}
        />
      )}

      {/* ── Trigger button ── */}
      <div className="flex items-center gap-3">
        {/* Tooltip — only show when closed and hovered */}
        {hovered && !open && (
            <div
              className="relative px-4 py-2 rounded-xl text-sm font-semibold text-white whitespace-nowrap pointer-events-none bg-black shadow-[0_4px_16px_rgba(0,0,0,0.18)] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2 duration-150"
            >
              Chat with us
              <span
                className="absolute right-[-6px] top-1/2 -translate-y-1/2 w-0 h-0"
                style={{
                  borderTop: "6px solid transparent",
                  borderBottom: "6px solid transparent",
                  borderLeft: "6px solid var(--black)",
                }}
              />
            </div>
        )}

        <button
          type="button"
          aria-label={open ? "Close chat" : "Open chat"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          className="relative w-14 h-14 rounded-full flex items-center justify-center text-white bg-red shadow-[0_8px_28px_rgba(217,4,41,0.40),0_2px_8px_rgba(0,0,0,0.12)] transition-transform duration-200 hover:scale-[1.08] active:scale-[0.93] motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-6 motion-safe:fill-mode-backwards [--tw-animation-duration:500ms] [--tw-animation-delay:1200ms]"
        >
          {/* Ping — only when closed */}
          {!open && (
            <span className="absolute inset-0 rounded-full motion-safe:animate-ping opacity-20 bg-red" />
          )}

          {/* Toggle icon */}
          {open ? (
              <svg
                key="close"
                className="w-5 h-5 relative z-10 motion-safe:animate-in motion-safe:fade-in motion-safe:spin-in-90 duration-200"
                fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg
                key="chat"
                className="w-6 h-6 relative z-10 motion-safe:animate-in motion-safe:fade-in motion-safe:spin-in-90 duration-200"
                fill="none" stroke="currentColor" strokeWidth={1.8} viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            )}
        </button>
      </div>
    </div>
  );
}
