"use client";

import { formatReservationDate, type Reservation } from "@/lib/reservations";
import { Action, border, card, muted } from "./ui";

const LABELS = { pending: "Needs confirming", confirmed: "Confirmed", seated: "Arrived", cancelled: "Cancelled" };

export default function ReservationCard({ reservation: r, onUpdate }: { reservation: Reservation; onUpdate: (change: Record<string, string>) => Promise<void> }) {
  const set = (status: string) => () => onUpdate({ status });
  return (
    <article className={card} style={border}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-black text-xl">{r.time}</h2>
          <p className="text-sm font-semibold">{formatReservationDate(r.date)}</p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full text-xs font-bold"
          style={r.status === "pending" ? { background: "var(--red)", color: "white" } : { background: "var(--gray-light)" }}>
          {LABELS[r.status]}
        </span>
      </div>
      <div className="text-sm space-y-1 mt-3">
        <p className="font-semibold">{r.name} · {r.guests} {r.guests === 1 ? "guest" : "guests"} · <span className="capitalize">{r.tableType}</span></p>
        <p className="break-words"><a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-2">{r.phone}</a> · <a href={`mailto:${r.email}`} className="underline underline-offset-2">{r.email}</a></p>
        {r.specialRequests && <p className="p-2 rounded-lg font-semibold break-words" style={{ background: "#fffbeb", color: "#92400e" }}>{r.specialRequests}</p>}
        <p className="text-xs" style={muted}>{r.id}</p>
      </div>
      {(r.status === "pending" || r.status === "confirmed") && (
        <div className="flex flex-wrap gap-2 mt-4">
          {r.status === "pending" && <Action main onClick={set("confirmed")}>Confirm</Action>}
          <Action main={r.status === "confirmed"} onClick={set("seated")}>Check in</Action>
          <Action confirm={`Cancel ${r.name}'s reservation?`} onClick={set("cancelled")}>Cancel</Action>
        </div>
      )}
    </article>
  );
}
