/** Every API address the site calls, in one place. The server side lives in app/api/v1. */

const BASE = "/api/v1";
const id = (value: string) => encodeURIComponent(value);

export const endpoints = {
  orders: `${BASE}/orders`,
  order: (orderId: string) => `${BASE}/orders/${id(orderId)}`,
  orderPayments: (orderId: string) => `${BASE}/orders/${id(orderId)}/payments`,
  orderPaymentVerification: (orderId: string) => `${BASE}/orders/${id(orderId)}/payments/verify`,

  reservations: `${BASE}/reservations`,
  reservation: (reservationId: string) => `${BASE}/reservations/${id(reservationId)}`,

  enquiries: `${BASE}/enquiries`,

  staff: {
    session: `${BASE}/staff/session`,
    list: (name: StaffListName, archive = false) => `${BASE}/staff/${name}${archive ? "?scope=archive" : ""}`,
    item: (name: StaffListName, itemId: string) => `${BASE}/staff/${name}/${id(itemId)}`,
  },
} as const;

export type StaffListName = "orders" | "reservations" | "enquiries";
