"use client";

import { Check, Package, Truck, Home, Utensils } from "lucide-react";
import type { OrderType } from "@/lib/pricing";
import type { HistoricalOrder } from "@/lib/store/orderHistoryStore";

interface OrderStatusProps {
  status: "confirmed" | "preparing" | "ontheway" | "delivered";
  type?: OrderType;
  /** When each step happened; steps with no recorded time show none */
  times?: HistoricalOrder["statusTimes"];
}

export default function OrderStatus({ status, type = "delivery", times }: OrderStatusProps) {
  const dineIn = type === "dine_in";
  const statuses = [
    { id: "confirmed", label: "Order Confirmed", icon: Check },
    { id: "preparing", label: "Preparing", icon: Package },
    { id: "ontheway", label: dineIn ? "Coming to Your Table" : "On the Way", icon: dineIn ? Utensils : Truck },
    { id: "delivered", label: dineIn ? "Served" : "Delivered", icon: dineIn ? Check : Home },
  ] as const;

  const currentIndex = statuses.findIndex((s) => s.id === status);

  return (
    <div className="bg-white rounded-xl border p-6 sm:p-8" style={{ borderColor: "var(--gray-mid)" }}>
      <h2 className="font-black text-xl sm:text-2xl mb-6" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
        Order Status
      </h2>

      <div className="space-y-6">
        {statuses.map((step, index) => {
          const Icon = step.icon;
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;

          return (
            <div key={step.id} className="flex gap-4">
              {/* Icon */}
              <div className="shrink-0">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                    isCurrent ? "animate-pulse" : ""
                  }`}
                  style={{
                    background: isCompleted ? "var(--red)" : "var(--gray-mid)",
                  }}
                >
                  <Icon className="w-6 h-6" style={{ color: isCompleted ? "white" : "var(--text-muted)" }} />
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 pt-2">
                <p
                  className={`font-bold text-base ${isCurrent ? "text-lg" : ""}`}
                  style={{ color: isCompleted ? "var(--red)" : "var(--text-muted)" }}
                >
                  {step.label}
                </p>
                <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
                  {isCurrent && getStatusMessage(status, dineIn)}
                  {isCompleted && !isCurrent && "✓ Completed"}
                </p>
              </div>

              {/* Time */}
              {isCompleted && times?.[step.id] && (
                <div className="text-xs font-semibold pt-2" style={{ color: "var(--text-muted)" }}>
                  {new Date(times[step.id]!).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Estimated Time */}
      {status !== "delivered" && !dineIn && (
        <div className="mt-6 p-4 rounded-lg" style={{ background: "rgba(217,4,41,0.05)" }}>
          <p className="text-sm font-semibold" style={{ color: "var(--red)" }}>
            Estimated delivery: {getEstimatedTime(status)}
          </p>
        </div>
      )}
    </div>
  );
}

function getStatusMessage(status: string, dineIn: boolean): string {
  switch (status) {
    case "confirmed":
      return "Your order has been confirmed and will be prepared shortly.";
    case "preparing":
      return "Our chefs are preparing your delicious meal with care.";
    case "ontheway":
      return dineIn ? "Your food is on its way to your table." : "Your order is on the way! Our rider will arrive soon.";
    case "delivered":
      return dineIn ? "Enjoy your meal!" : "Your order has been delivered. Enjoy your meal!";
    default:
      return "";
  }
}

function getEstimatedTime(status: string): string {
  switch (status) {
    case "confirmed":
      return "30-40 minutes";
    case "preparing":
      return "20-30 minutes";
    case "ontheway":
      return "10-15 minutes";
    default:
      return "Soon";
  }
}
