"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cartStore";
import { useOrderHistoryStore, type HistoricalOrder } from "@/lib/store/orderHistoryStore";
import { useTableStore } from "@/lib/store/tableStore";
import { api, endpoints, errorMessage } from "@/lib/api";
import { usePromoStore } from "@/lib/store/promoStore";
import {
  CheckoutProgress,
  DeliveryStep,
  DineInStep,
  PaymentStep,
  ReviewStep,
} from "@/components/features/checkout";
import type { DeliveryData } from "@/components/features/checkout/DeliveryStep";
import type { PaymentData, PaymentMethod } from "@/components/features/checkout/PaymentStep";

// crypto.randomUUID only exists on https pages, so build the key by hand
const randomKey = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

export default function CheckoutPage({ paymentMethods }: { paymentMethods: PaymentMethod[] }) {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { addOrder } = useOrderHistoryStore();
  const { appliedPromo, removePromo } = usePromoStore();
  const table = useTableStore((s) => s.table);
  const orderType = table ? "dine_in" : "delivery";
  const [currentStep, setCurrentStep] = useState(1);
  const [deliveryData, setDeliveryData] = useState<DeliveryData | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  // The same key is sent on every retry, so a double tap or lost reply can't place two orders
  const [clientKey] = useState(randomKey);
  // Set once an order is placed, so emptying the cart doesn't trigger the empty-cart redirect
  const orderPlaced = useRef(false);

  // Redirect to cart if no items. Checks the live store because `items` is still empty
  // while the page hydrates, which would bounce customers who refresh checkout
  useEffect(() => {
    if (useCartStore.getState().items.length === 0 && !orderPlaced.current) {
      router.push("/cart");
    }
  }, [items, router]);

  const handleDeliveryNext = (data: DeliveryData) => {
    setDeliveryData(data);
    setCurrentStep(2);
  };

  const handlePaymentNext = (data: PaymentData) => {
    setPaymentData(data);
    setCurrentStep(3);
  };

  const handleConfirmOrder = async () => {
    if (!deliveryData || !paymentData || placing) return;
    setPlacing(true);
    setError("");
    try {
      const { deliveryNotes, ...contact } = deliveryData;
      const { order } = await api<{ order: HistoricalOrder }>(endpoints.orders, {
        body: {
          clientKey,
          type: orderType,
          tableCode: table?.code,
          items: items.map(({ id, quantity }) => ({ id, quantity })),
          promoCode: appliedPromo?.code,
          paymentMethod: paymentData.method,
          customer: { ...contact, email: paymentData.email ?? "", notes: deliveryNotes ?? "" },
        },
      });
      orderPlaced.current = true;
      addOrder(order);
      clearCart();
      removePromo();
      if (order.paymentMethod === "card") {
        // If Paystack can't be reached, the order page offers "Pay now" instead
        const payment = await api<{ url?: string }>(endpoints.orderPayments(order.orderId), { body: {} }).catch(() => null);
        if (payment?.url) {
          window.location.assign(payment.url);
          return;
        }
      }
      // replace, so Back from the tracking page doesn't return to an empty checkout
      router.replace(`/orders/${order.orderId}`);
    } catch (err) {
      setError(errorMessage(err));
      setPlacing(false);
    }
  };

  const steps = [
    { number: 1, label: table ? "Your Table" : "Delivery" },
    { number: 2, label: "Payment" },
    { number: 3, label: "Review" },
  ];

  if (items.length === 0) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen flex flex-col pt-20 sm:pt-24" style={{ background: "var(--off-white)" }}>
      <main className="flex-1 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Page Header */}
          <div className="mb-8 text-center">
            <h1
              className="font-black text-3xl sm:text-4xl mb-2"
              style={{ fontFamily: "var(--font-playfair)", color: "var(--black)" }}
            >
              Checkout
            </h1>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Complete your order in just a few steps
            </p>
          </div>

          {/* Progress Indicator */}
          <CheckoutProgress currentStep={currentStep} steps={steps} />

          {/* Step Content */}
          {currentStep === 1 && (table
            ? <DineInStep tableNumber={table.number} initial={deliveryData} onNext={handleDeliveryNext} />
            : <DeliveryStep initial={deliveryData} onNext={handleDeliveryNext} />)}

          {currentStep === 2 && (
            <PaymentStep
              methods={paymentMethods}
              orderType={orderType}
              initial={paymentData}
              onNext={handlePaymentNext}
              onBack={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && deliveryData && paymentData && (
            <ReviewStep
              deliveryData={deliveryData}
              paymentData={paymentData}
              tableNumber={table?.number}
              placing={placing}
              error={error}
              onBack={() => setCurrentStep(2)}
              onConfirm={handleConfirmOrder}
            />
          )}
        </div>
      </main>
    </div>
  );
}
