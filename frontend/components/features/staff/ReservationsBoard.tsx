"use client";

import type { Reservation } from "@/lib/reservations";
import ReservationCard from "./ReservationCard";
import { BoardHeader, EmptyList } from "./ui";
import { useStaffList } from "./useStaffList";

export default function ReservationsBoard() {
  const { items, error, showOld, setShowOld, update } = useStaffList<Reservation>("reservations", 30_000);
  return (
    <>
      <BoardHeader title="Reservations" current="Upcoming" old="Past" showOld={showOld} onChange={setShowOld} error={error} />
      {items?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((r) => <ReservationCard key={r.id} reservation={r} onUpdate={(change) => update(r.id, change)} />)}
        </div>
      ) : (
        !error && <EmptyList loading={!items}>{showOld ? "No past reservations." : "No upcoming reservations."}</EmptyList>
      )}
    </>
  );
}
