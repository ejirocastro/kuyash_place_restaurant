import "server-only";
import { services } from "@/server/container";
import { RATE_LIMITS } from "@/server/http/rate-limits";
import { readJson, wantsArchive } from "@/server/http/request";
import { created, ok } from "@/server/http/responses";
import { route } from "@/server/http/route";
import { presentReservation } from "./reservation.presenter";
import { bookReservationSchema, staffReservationChangeSchema } from "./reservation.schemas";

export const reservationController = {
  /** POST /api/v1/reservations */
  book: route({ access: "public", rateLimit: RATE_LIMITS.bookTable }, async ({ request }) => {
    const reservation = await services().reservations.book(await readJson(request, bookReservationSchema));
    return created({ reservation: presentReservation(reservation) });
  }),

  /** GET /api/v1/reservations/:id — the booking number is the private link */
  show: route<{ id: string }>({ access: "public", rateLimit: RATE_LIMITS.viewReservation }, async ({ params }) => {
    return ok({ reservation: presentReservation(await services().reservations.get(params.id)) });
  }),

  /** GET /api/v1/staff/reservations[?scope=archive] */
  list: route({ access: "staff" }, async ({ request }) => {
    const reservations = await services().reservations.list(wantsArchive(request) ? "past" : "upcoming");
    return ok({ reservations: reservations.map(presentReservation) });
  }),

  /** PATCH /api/v1/staff/reservations/:id */
  update: route<{ id: string }>({ access: "staff" }, async ({ request, params }) => {
    const { status } = await readJson(request, staffReservationChangeSchema);
    return ok({ reservation: presentReservation(await services().reservations.setStatus(params.id, status)) });
  }),
};
