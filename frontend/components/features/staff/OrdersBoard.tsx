"use client";

import { useEffect } from "react";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";
import OrderCard from "./OrderCard";
import { BoardHeader, EmptyList } from "./ui";
import { useStaffList } from "./useStaffList";

export default function OrdersBoard() {
  const { items, error, showOld, setShowOld, update } = useStaffList<HistoricalOrder>("orders");
  const waiting = showOld ? 0 : items?.filter((o) => o.status === "confirmed").length ?? 0;

  // New orders show in the browser tab, so they're noticed from another window
  useEffect(() => {
    document.title = waiting ? `(${waiting}) New orders | Kuyash Place` : "Orders | Kuyash Place";
  }, [waiting]);

  return (
    <>
      <BoardHeader title="Orders" current="Open" old="Finished" showOld={showOld} onChange={setShowOld} error={error} />
      {items?.length ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((order) => <OrderCard key={order.orderId} order={order} onUpdate={(change) => update(order.orderId, change)} />)}
        </div>
      ) : (
        !error && <EmptyList loading={!items}>{showOld ? "No finished orders yet." : "No open orders. New ones appear here by themselves."}</EmptyList>
      )}
    </>
  );
}
