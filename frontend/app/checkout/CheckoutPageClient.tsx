"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import MenuCheck from "@/components/features/cart/MenuCheck";
import { useCartStore } from "@/lib/store/cartStore";
import { useOrderHistoryStore, type HistoricalOrder } from "@/lib/store/orderHistoryStore";
import { useTableStore } from "@/lib/store/tableStore";
import { api, endpoints, errorMessage } from "@/lib/api";
import { usePromoStore } from "@/lib/store/promoStore";
import { useAccount } from "@/lib/store/accountStore";
import { fromSavedAddress } from "@/components/features/checkout/DeliveryStep";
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
  const { customer } = useAccount();
  // Signed-in customers start from their default address, or at least their name and phone
  const defaultAddress = customer?.addresses.find((a) => a.isDefault);
  const startingDetails: DeliveryData | null =
    deliveryData ??
    (customer
      ? defaultAddress
        ? fromSavedAddress(defaultAddress)
        : { fullName: customer.name, phone: customer.phone, address: "", city: "", state: "", zipCode: "", deliveryNotes: "" }
      : null);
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
      const { deliveryNotes, saveToAccount, ...contact } = deliveryData;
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
      if (saveToAccount && customer) {
        // A failure here shouldn't stop the order; the address can be saved from the account page
        await api(endpoints.account.addresses, {
          body: {
            type: "home",
            label: customer.addresses.length ? `Address ${customer.addresses.length + 1}` : "Home",
            ...contact,
            notes: deliveryNotes ?? "",
            isDefault: customer.addresses.length === 0,
          },
        }).catch(() => {});
      }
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

          <div className="max-w-3xl mx-auto">
            <MenuCheck />
          </div>

          {/* Step Content */}
          {currentStep === 1 && (table
            // Keyed by account so the form fills in once the signed-in customer has loaded
            ? <DineInStep key={customer?.id ?? "guest"} tableNumber={table.number} initial={startingDetails} onNext={handleDeliveryNext} />
            : <DeliveryStep key={customer?.id ?? "guest"} initial={startingDetails} account={customer} onNext={handleDeliveryNext} />)}

          {currentStep === 2 && (
            <PaymentStep
              methods={paymentMethods}
              orderType={orderType}
              initial={paymentData ?? (customer ? { method: paymentMethods[0], email: customer.email } : null)}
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
