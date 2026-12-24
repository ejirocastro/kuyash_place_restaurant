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

  menu: `${BASE}/menu`,

  auth: {
    register: `${BASE}/auth/register`,
    /** GET: who's signed in · POST: sign in · DELETE: sign out */
    session: `${BASE}/auth/session`,
    passwordReset: `${BASE}/auth/password-reset`,
    passwordResetConfirm: `${BASE}/auth/password-reset/confirm`,
    /** POST: open a confirm-your-email link */
    emailVerification: `${BASE}/auth/email-verification`,
  },

  account: {
    profile: `${BASE}/account`,
    password: `${BASE}/account/password`,
    /** POST: send a new confirmation link */
    emailVerification: `${BASE}/account/email-verification`,
    /** DELETE: keep the current email and drop the pending one */
    emailChange: `${BASE}/account/email-change`,
    sessions: `${BASE}/account/sessions`,
    addresses: `${BASE}/account/addresses`,
    address: (addressId: string) => `${BASE}/account/addresses/${id(addressId)}`,
    preferences: `${BASE}/account/preferences`,
    orders: `${BASE}/account/orders`,
    claimOrders: `${BASE}/account/orders/claim`,
  },

  staff: {
    session: `${BASE}/staff/session`,
    activity: (after: string | null) => `${BASE}/staff/activity${after ? `?after=${encodeURIComponent(after)}` : ""}`,
    list: (name: StaffListName, archive = false) => `${BASE}/staff/${name}${archive ? "?scope=archive" : ""}`,
    item: (name: StaffListName, itemId: string) => `${BASE}/staff/${name}/${id(itemId)}`,
    managerSession: `${BASE}/staff/manager-session`,
    menu: {
      all: `${BASE}/staff/menu`,
      dishes: `${BASE}/staff/menu/dishes`,
      dish: (dishId: string) => `${BASE}/staff/menu/dishes/${id(dishId)}`,
      soldOut: (dishId: string) => `${BASE}/staff/menu/dishes/${id(dishId)}/sold-out`,
      photo: (dishId: string) => `${BASE}/staff/menu/dishes/${id(dishId)}/photo`,
      categories: `${BASE}/staff/menu/categories`,
      category: (slug: string) => `${BASE}/staff/menu/categories/${id(slug)}`,
      order: `${BASE}/staff/menu/order`,
    },
  },
} as const;

export type StaffListName = "orders" | "reservations" | "enquiries";
