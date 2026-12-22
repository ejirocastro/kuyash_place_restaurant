"use client";

import { useState, useSyncExternalStore } from "react";
import { Printer } from "lucide-react";
import QrCode from "@/components/ui/QrCode";
import { BUSINESS } from "@/lib/data/business";
import { border, muted } from "./ui";

const noSubscribe = () => () => {};
const clamp = (n: number, max: number) => Math.min(max, Math.max(1, Math.floor(n) || 1));

function PrintCard({ url, heading, instruction }: { url: string; heading: string; instruction: string }) {
  return (
    <article className="break-inside-avoid bg-white rounded-2xl border p-6 text-center" style={border}>
      <p className="font-black text-lg" style={{ fontFamily: "var(--font-playfair)", color: "var(--red)" }}>{BUSINESS.name}</p>
      <h2 className="font-black text-3xl mt-1" style={{ fontFamily: "var(--font-playfair)" }}>{heading}</h2>
      <QrCode value={url} label={`${heading} QR code`} className="w-full max-w-56 mx-auto my-2" />
      <p className="font-bold">{instruction}</p>
      <p className="text-xs mt-1" style={muted}>Point your phone&apos;s camera at the code</p>
    </article>
  );
}

/** Printable cards: one per table, plus general ones for the door, flyers and takeaway bags */
export default function QrCodesSheet({ codes, siteUrl }: { codes: string[]; siteUrl: string | null }) {
  const [kind, setKind] = useState<"tables" | "general">("tables");
  const [first, setFirst] = useState("1");
  const [last, setLast] = useState("12");
  const origin = useSyncExternalStore(noSubscribe, () => siteUrl ?? window.location.origin, () => siteUrl ?? "");
  const from = clamp(Number(first), codes.length);
  const to = Math.max(from, clamp(Number(last), codes.length));
  const isTestAddress = /localhost|127\.0\.0\.1|\/\/(10|192\.168|172\.(1[6-9]|2\d|3[01]))\./.test(origin);
  const numberInput = "w-20 px-3 py-2.5 rounded-lg border bg-white text-base";

  return (
    <>
      <div className="print:hidden mb-6">
        <h1 className="font-black text-2xl sm:text-3xl mb-1" style={{ fontFamily: "var(--font-playfair)" }}>QR codes</h1>
        <p className="text-sm mb-5" style={muted}>Print these and put one on each table. Orders made from it arrive with that table&apos;s number.</p>

        {isTestAddress && (
          <p role="alert" className="mb-5 p-4 rounded-lg text-sm font-semibold" style={{ background: "#fffbeb", color: "#92400e" }}>
            Don&apos;t print these yet. They point to {origin}, which only works on this computer or network. Set NEXT_PUBLIC_SITE_URL to the live address first.
          </p>
        )}

        <div className="flex flex-wrap items-end gap-4">
          <div className="flex p-1 rounded-lg bg-white border" style={border}>
            {([["tables", "Tables"], ["general", "Menu & booking"]] as const).map(([id, label]) => (
              <button key={id} onClick={() => setKind(id)} aria-pressed={kind === id} className="px-4 py-2 rounded-md text-sm font-semibold"
                style={kind === id ? { background: "var(--black)", color: "white" } : muted}>
                {label}
              </button>
            ))}
          </div>
          {kind === "tables" && (
            <div className="flex items-center gap-2 text-sm font-semibold">
              <label htmlFor="first-table">Tables</label>
              <input id="first-table" type="number" min={1} max={codes.length} value={first} onChange={(e) => setFirst(e.target.value)} className={numberInput} style={border} />
              <label htmlFor="last-table">to</label>
              <input id="last-table" type="number" min={1} max={codes.length} value={last} onChange={(e) => setLast(e.target.value)} className={numberInput} style={border} />
            </div>
          )}
          <button onClick={() => window.print()} className="flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-bold text-white hover:opacity-90" style={{ background: "var(--red)" }}>
            <Printer className="w-4 h-4" /> Print
          </button>
        </div>
      </div>

      {origin && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 print:grid-cols-2 print:gap-6">
          {kind === "tables"
            ? codes.slice(from - 1, to).map((code, i) => (
                <PrintCard key={code} url={`${origin}/t/${code}`} heading={`Table ${from + i}`} instruction="Scan to see the menu and order" />
              ))
            : (
              <>
                <PrintCard url={`${origin}/menu`} heading="Our Menu" instruction="Scan to see the menu and order" />
                <PrintCard url={`${origin}/reservations`} heading="Book a Table" instruction="Scan to make a reservation" />
              </>
            )}
        </div>
      )}
    </>
  );
}
