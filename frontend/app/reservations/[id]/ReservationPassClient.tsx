"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import QrPass from "@/components/ui/QrPass";
import { api, ApiRequestError, endpoints, errorMessage } from "@/lib/api";
import { BUSINESS } from "@/lib/data/business";
import { formatReservationDate, type Reservation } from "@/lib/reservations";

const STATUS = {
  pending: { label: "Awaiting confirmation", note: "We've got your request. We'll contact you to confirm your table, and this page will update too.", color: "#92400e", background: "#fffbeb" },
  confirmed: { label: "Confirmed", note: "Your table is booked. Show your code when you arrive.", color: "#065f46", background: "#ecfdf5" },
  seated: { label: "Checked in", note: "Welcome! Enjoy your meal.", color: "#065f46", background: "#ecfdf5" },
  cancelled: { label: "Cancelled", note: "This reservation has been cancelled.", color: "#991b1b", background: "#fef2f2" },
};
const TABLES: Record<string, string> = { indoor: "Indoor seating", outdoor: "Outdoor patio", private: "Private room" };

export default function ReservationPassClient({ id }: { id: string }) {
  const [reservation, setReservation] = useState<Reservation | null>(null);
  const [problem, setProblem] = useState<{ title: string; body: string } | null>(null);

  const load = useCallback(async () => {
    try {
      setReservation((await api<{ reservation: Reservation }>(endpoints.reservation(id))).reservation);
      setProblem(null);
    } catch (err) {
      const missing = err instanceof ApiRequestError && err.status === 404;
      setProblem({ title: missing ? "We couldn't find that reservation" : "We couldn't load your reservation", body: errorMessage(err) });
    }
  }, [id]);

  useEffect(() => {
    const first = setTimeout(load);
    const tick = () => { if (document.visibilityState === "visible") load(); };
    const timer = setInterval(tick, 30_000);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  if (!reservation) {
    return (
      <main className="min-h-screen flex items-center justify-center px-4 text-center" style={{ background: "var(--off-white)" }}>
        {problem ? (
          <div className="max-w-sm">
            <h1 className="font-black text-2xl mb-2" style={{ fontFamily: "var(--font-playfair)" }}>{problem.title}</h1>
            <p className="text-sm mb-6" style={{ color: "var(--text-muted)" }}>{problem.body}</p>
            <Link href="/reservations" className="inline-block px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
              Make a reservation
            </Link>
          </div>
        ) : (
          <p role="status" className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Loading your reservation…</p>
        )}
      </main>
    );
  }

  const status = STATUS[reservation.status];
  const rows = [
    ["Date", formatReservationDate(reservation.date)],
    ["Time", reservation.time],
    ["Guests", String(reservation.guests)],
    ["Table", TABLES[reservation.tableType] ?? reservation.tableType],
    ["Name", reservation.name],
    ...(reservation.specialRequests ? [["Requests", reservation.specialRequests]] : []),
  ];

  return (
    <main className="min-h-screen pt-24 sm:pt-28 pb-16 px-4" style={{ background: "var(--off-white)" }}>
      <div className="max-w-md mx-auto space-y-4">
        <h1 className="font-black text-3xl sm:text-4xl" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>Your Reservation</h1>
        <div role="status" className="rounded-xl px-5 py-4" style={{ background: status.background, color: status.color }}>
          <p className="font-bold">{status.label}</p>
          <p className="text-sm mt-0.5">{status.note}</p>
        </div>
        {reservation.status !== "cancelled" && (
          <QrPass code={reservation.id} path={`/reservations/${reservation.id}`} title="Your reservation code" hint="Show this when you arrive. Save or share the link to keep it." />
        )}
        <dl className="bg-white rounded-xl border px-5 divide-y divide-gray-100" style={{ borderColor: "var(--gray-mid)" }}>
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-6 py-3 text-sm">
              <dt style={{ color: "var(--text-muted)" }}>{label}</dt>
              <dd className="font-semibold text-right min-w-0 break-words" style={{ color: "var(--black)" }}>{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-sm text-center" style={{ color: "var(--text-muted)" }}>
          Need to change or cancel? Call <a href={`tel:${BUSINESS.phones[0].e164}`} className="font-semibold underline underline-offset-2">{BUSINESS.phones[0].display}</a>
        </p>
      </div>
    </main>
  );
}
