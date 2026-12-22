"use client";

import { paymentLabel } from "@/components/features/checkout/PaymentStep";
import type { HistoricalOrder, OrderStatusId } from "@/lib/store/orderHistoryStore";
import { Action, border, card, formatTime, muted } from "./ui";

/** The next step for each status, worded for a rider or for table service */
function nextStep(order: HistoricalOrder): { status: OrderStatusId; label: string } | null {
  const dineIn = order.type === "dine_in";
  if (order.status === "confirmed") return { status: "preparing", label: "Start preparing" };
  if (order.status === "preparing") return { status: "ontheway", label: dineIn ? "Take to table" : "Send with rider" };
  if (order.status === "ontheway") return { status: "delivered", label: dineIn ? "Mark served" : "Mark delivered" };
  return null;
}

export function statusLabel(order: HistoricalOrder): string {
  const dineIn = order.type === "dine_in";
  return {
    confirmed: "New", preparing: "Preparing", ontheway: dineIn ? "Going to table" : "On the way",
    delivered: dineIn ? "Served" : "Delivered", cancelled: "Cancelled",
  }[order.status];
}

export default function OrderCard({ order, onUpdate }: { order: HistoricalOrder; onUpdate: (change: Record<string, string>) => Promise<void> }) {
  const next = nextStep(order);
  const paid = order.paymentStatus === "paid";
  const { deliveryAddress: to } = order;

  return (
    <article className={`${card} flex flex-col`} style={border}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="font-black text-xl">{order.tableNumber ? `Table ${order.tableNumber}` : "Delivery"}</h2>
          <p className="text-xs mt-0.5" style={muted}>{order.orderId} · {formatTime(order.orderDate)}</p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full text-xs font-bold"
          style={order.status === "confirmed" ? { background: "var(--red)", color: "white" } : { background: "var(--gray-light)" }}>
          {statusLabel(order)}
        </span>
      </div>

      <ul className="my-4 space-y-1.5 text-sm">
        {order.items.map((item) => (
          <li key={item.id} className="flex gap-2"><span className="font-bold w-8 shrink-0">{item.quantity}×</span>{item.name}</li>
        ))}
      </ul>

      <div className="text-sm space-y-1 pt-3 border-t mt-auto" style={border}>
        <p className="font-semibold">
          {to.fullName}
          {to.phone && <> · <a href={`tel:${to.phone.replace(/[^\d+]/g, "")}`} className="underline underline-offset-2">{to.phone}</a></>}
        </p>
        {to.address && <p style={muted}>{to.address}, {to.city}, {to.state}</p>}
        {to.deliveryNotes && <p className="p-2 rounded-lg font-semibold break-words" style={{ background: "#fffbeb", color: "#92400e" }}>{to.deliveryNotes}</p>}
        <p className="pt-1">
          <span className="font-bold">₦{order.pricing.total.toLocaleString("en-NG", { minimumFractionDigits: 2 })}</span>
          <span style={muted}> · {paymentLabel(order.paymentMethod, order.type)} · </span>
          <span className="font-bold" style={{ color: paid ? "#047857" : "#b45309" }}>{paid ? "Paid" : "Not paid"}</span>
        </p>
      </div>

      {order.status !== "cancelled" && (next || !paid) && (
        <div className="flex flex-wrap gap-2 mt-4">
          {next && <Action main onClick={() => onUpdate({ status: next.status })}>{next.label}</Action>}
          {!paid && (
            <Action confirm={`Mark ${order.orderId} as paid?`} onClick={() => onUpdate({ paymentStatus: "paid" })}>Mark paid</Action>
          )}
          {next && <Action confirm={`Cancel ${order.orderId}? The customer will see it as cancelled.`} onClick={() => onUpdate({ status: "cancelled" })}>Cancel</Action>}
        </div>
      )}
    </article>
  );
}
