"use client";

import { useState, useSyncExternalStore } from "react";
import { Check, Share2 } from "lucide-react";
import QrCode from "./QrCode";
import { shareLink } from "@/lib/share";

interface QrPassProps {
  code: string;
  path: string;
  title: string;
  hint: string;
}

const noSubscribe = () => () => {};

/** A code the customer shows to staff. It's also a link, so any phone camera opens the same page. */
export default function QrPass({ code, path, title, hint }: QrPassProps) {
  const origin = useSyncExternalStore(noSubscribe, () => window.location.origin, () => "");
  const [copied, setCopied] = useState(false);

  const share = async () => {
    if (await shareLink(`Kuyash Place ${code}`, path)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="bg-white rounded-xl border p-6 text-center" style={{ borderColor: "var(--gray-mid)" }}>
      <h2 className="font-bold text-base" style={{ color: "var(--black)" }}>{title}</h2>
      <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>{hint}</p>
      <div className="w-52 h-52 mx-auto my-4">
        {origin && <QrCode value={`${origin}${path}`} label={`QR code for ${code}`} className="w-full h-full" />}
      </div>
      <p className="font-bold tracking-wider text-sm" style={{ color: "var(--black)" }}>{code}</p>
      <button
        onClick={share}
        className="mt-3 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors hover:bg-gray-50"
        style={{ border: "1px solid var(--gray-mid)", color: "var(--black)" }}
      >
        {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
        {copied ? "Link copied" : "Share link"}
      </button>
    </section>
  );
}
