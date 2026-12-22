"use client";

import type { Enquiry } from "@/lib/enquiries";
import { Action, BoardHeader, EmptyList, border, card, formatTime, muted } from "./ui";
import { useStaffList } from "./useStaffList";

const KINDS = { contact: "Message", catering: "Catering quote", academy: "Academy enrollment", newsletter: "Newsletter sign-up" };

export default function EnquiriesBoard() {
  const { items, error, showOld, setShowOld, update } = useStaffList<Enquiry>("enquiries", 30_000);
  return (
    <>
      <BoardHeader title="Enquiries" current="New" old="Done" showOld={showOld} onChange={setShowOld} error={error} />
      {items?.length ? (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((e) => (
            <article key={e.id} className={card} style={border}>
              <h2 className="font-bold">{KINDS[e.kind]}</h2>
              <p className="text-xs mt-0.5" style={muted}>{formatTime(e.createdAt)}</p>
              <p className="text-sm mt-3 font-semibold break-words">
                {e.name} · <a href={`mailto:${e.email}`} className="underline underline-offset-2">{e.email}</a>
                {e.phone && <> · <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-2">{e.phone}</a></>}
              </p>
              <dl className="text-sm mt-3 space-y-2">
                {Object.entries(e.details).filter(([, v]) => v).map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-xs" style={muted}>{label}</dt>
                    <dd className="whitespace-pre-wrap break-words">{value}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-4">
                {e.status === "new"
                  ? <Action main onClick={() => update(e.id, { status: "done" })}>Mark done</Action>
                  : <Action onClick={() => update(e.id, { status: "new" })}>Move back to new</Action>}
              </div>
            </article>
          ))}
        </div>
      ) : (
        !error && <EmptyList loading={!items}>{showOld ? "Nothing marked done yet." : "No new messages, catering requests or enrollments."}</EmptyList>
      )}
    </>
  );
}
