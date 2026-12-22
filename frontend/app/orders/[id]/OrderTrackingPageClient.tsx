"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import PaymentPanel from "@/components/features/orders/PaymentPanel";
import QrPass from "@/components/ui/QrPass";
import { useLiveOrder } from "@/components/features/orders/useLiveOrder";
import { OrderStatus, OrderDetails, OrderSummary } from "@/components/features/orders";
import { useOrderHistoryStore } from "@/lib/store/orderHistoryStore";
import { ArrowLeft, Phone, MessageCircle, SearchX, XCircle } from "lucide-react";
import { BUSINESS } from "@/lib/data/business";

// True once the persisted order history has loaded from localStorage (always false on the server)
function useOrderHistoryHydrated() {
  return useSyncExternalStore(
    (onChange) => useOrderHistoryStore.persist.onFinishHydration(onChange),
    () => useOrderHistoryStore.persist.hasHydrated(),
    () => false
  );
}

function OrderMessage({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center pt-20 sm:pt-24 px-4" style={{ background: "var(--off-white)" }}>
      <main className="max-w-md text-center">
        <div className="w-16 h-16 mx-auto mb-5 rounded-full flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
          {icon}
        </div>
        <h1 className="font-black text-2xl sm:text-3xl mb-2" style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
          {title}
        </h1>
        <p className="text-sm sm:text-base mb-6" style={{ color: "var(--text-muted)" }}>{body}</p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/orders" className="px-6 py-3 rounded-full text-sm font-bold text-white" style={{ background: "var(--red)" }}>
            View my orders
          </Link>
          <Link href="/menu" className="px-6 py-3 rounded-full text-sm font-bold" style={{ border: "2px solid var(--gray-mid)", color: "var(--black)" }}>
            Browse the menu
          </Link>
        </div>
      </main>
    </div>
  );
}

export default function OrderTrackingPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;

  // The server has the live order; the copy saved on this device covers being offline
  const hydrated = useOrderHistoryHydrated();
  const savedOrder = useOrderHistoryStore((s) => s.orders.find((o) => o.orderId === orderId));
  const { order: liveOrder, bank, loading, error, refresh } = useLiveOrder(orderId);
  const orderData = liveOrder ?? savedOrder;

  if (!hydrated || (loading && !orderData)) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center" role="status">
          <div className="w-16 h-16 border-4 rounded-full animate-spin mx-auto mb-4"
            style={{ borderColor: "var(--gray-mid)", borderTopColor: "var(--red)" }} />
          <p className="text-sm font-semibold" style={{ color: "var(--text-muted)" }}>Loading order details...</p>
        </div>
      </div>
    );
  }

  if (!orderData) {
    return (
      <OrderMessage
        icon={<SearchX className="w-8 h-8" style={{ color: "var(--red)" }} />}
        title={error ? "We couldn't load that order" : "We couldn't find that order"}
        body={error || `There's no order ${orderId}. Check the order number, or see your past orders.`}
      />
    );
  }

  if (orderData.status === "cancelled") {
    return (
      <OrderMessage
        icon={<XCircle className="w-8 h-8" style={{ color: "var(--red)" }} />}
        title="This order was cancelled"
        body={`Order ${orderData.orderId} was cancelled. If you were charged, the refund will follow our refund policy.`}
      />
    );
  }

  const isDelivered = orderData.status === "delivered";
  const isDineIn = orderData.type === "dine_in";

  return (
    <div className="min-h-screen flex flex-col pt-20 sm:pt-24" style={{ background: "var(--off-white)" }}>
      <main className="flex-1 pb-16">
        <div className="container-custom">
          {/* Back Button */}
          <button
            onClick={() => router.back()}
            className="flex items-center gap-2 py-2 -mt-2 mb-4 sm:mb-6 text-sm font-semibold transition-colors hover:opacity-70"
            style={{ color: "var(--black)" }}
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>

          {/* Page Header */}
          <div className="mb-8 sm:mb-12">
            <h1 className="font-black text-3xl sm:text-4xl lg:text-5xl mb-3"
              style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}>
              {isDelivered ? "Your Order" : "Track Your Order"}
            </h1>
            <p className="text-sm sm:text-base" style={{ color: "var(--text-muted)" }}>
              {isDelivered
                ? isDineIn ? "Enjoy your meal!" : "This order has been delivered. Enjoy your meal!"
                : "Thanks for your order. Follow its progress below."}
            </p>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            {/* Left Column - Order Status & Details */}
            <div className="lg:col-span-2 min-w-0 space-y-6 sm:space-y-8">
              {liveOrder && <PaymentPanel order={liveOrder} bank={bank} onChange={refresh} />}
              <OrderStatus status={orderData.status} type={orderData.type} times={orderData.statusTimes} />
              <OrderDetails
                orderId={orderData.orderId}
                items={orderData.items}
                orderDate={orderData.orderDate}
              />
            </div>

            {/* Right Column - Order Summary */}
            <div className="min-w-0 space-y-6 sm:space-y-8">
              {liveOrder && !isDelivered && (
                <QrPass
                  code={liveOrder.orderId}
                  path={`/orders/${liveOrder.orderId}`}
                  title={isDineIn ? `Your order for Table ${liveOrder.tableNumber}` : "Your order code"}
                  hint={isDineIn ? "Show this to staff when you pay." : "Show this to the rider when your food arrives."}
                />
              )}
              <OrderSummary
                tableNumber={orderData.tableNumber}
                paymentStatus={orderData.paymentStatus}
                deliveryAddress={orderData.deliveryAddress}
                paymentMethod={orderData.paymentMethod}
                pricing={orderData.pricing}
                promoCode={orderData.promoCode}
              />

              {/* Contact Support */}
              <div className="bg-white rounded-xl border p-6" style={{ borderColor: "var(--gray-mid)" }}>
                <h3 className="font-bold text-base mb-4" style={{ color: "var(--black)" }}>Need Help?</h3>
                <div className="space-y-3">
                  <a
                    href={`tel:${BUSINESS.phones[0].e164}`}
                    className="flex items-center gap-3 p-3 rounded-lg transition-all hover:bg-red-50"
                    style={{ border: "1px solid var(--gray-mid)" }}
                  >
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: "rgba(217,4,41,0.1)" }}>
                      <Phone className="w-5 h-5" style={{ color: "var(--red)" }} />
                    </div>
                    <div>
                      <p className="text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Call us</p>
                      <p className="text-sm font-bold" style={{ color: "var(--black)" }}>{BUSINESS.phones[0].display}</p>
                    </div>
                  </a>

                  <Link
                    href="/contact"
                    className="w-full flex items-center justify-center gap-2 py-3 rounded-lg font-semibold text-sm text-white transition-all hover:opacity-90"
                    style={{ background: "var(--red)" }}
                  >
                    <MessageCircle className="w-4 h-4" />
                    Send Us a Message
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
