"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/store/cartStore";
import { useOrderHistoryStore, type HistoricalOrder } from "@/lib/store/orderHistoryStore";
import { usePromoStore } from "@/lib/store/promoStore";
import {
  CheckoutProgress,
  DeliveryStep,
  PaymentStep,
  ReviewStep,
} from "@/components/features/checkout";
import type { DeliveryData } from "@/components/features/checkout/DeliveryStep";
import type { PaymentData } from "@/components/features/checkout/PaymentStep";

const STEPS = [
  { number: 1, label: "Delivery" },
  { number: 2, label: "Payment" },
  { number: 3, label: "Review" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const { addOrder } = useOrderHistoryStore();
  const { removePromo } = usePromoStore();
  const [currentStep, setCurrentStep] = useState(1);
  const [deliveryData, setDeliveryData] = useState<DeliveryData | null>(null);
  const [paymentData, setPaymentData] = useState<PaymentData | null>(null);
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

  const handleConfirmOrder = (order: HistoricalOrder) => {
    // TODO: send the order to the backend and process payment before saving locally
    orderPlaced.current = true;
    addOrder(order);
    clearCart();
    removePromo();
    // replace, so Back from the tracking page doesn't return to an empty checkout
    router.replace(`/orders/${order.orderId}`);
  };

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
          <CheckoutProgress currentStep={currentStep} steps={STEPS} />

          {/* Step Content */}
          {currentStep === 1 && <DeliveryStep onNext={handleDeliveryNext} />}

          {currentStep === 2 && paymentData === null && (
            <PaymentStep
              onNext={handlePaymentNext}
              onBack={() => setCurrentStep(1)}
            />
          )}

          {currentStep === 3 && deliveryData && paymentData && (
            <ReviewStep
              deliveryData={deliveryData}
              paymentData={paymentData}
              onBack={() => setCurrentStep(2)}
              onConfirm={handleConfirmOrder}
            />
          )}
        </div>
      </main>
    </div>
  );
}
