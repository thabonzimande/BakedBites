"use client";

import { useCallback, useEffect, useState } from "react";
import {
  X,
  Truck,
  MapPin,
  User,
  CreditCard,
  Check,
  Loader2,
  ChevronLeft,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/toast";
import { Button } from "@/components/ui/button";
import {
  createYocoPaymentUrl,
  generateOrderReference,
} from "@/lib/yoco-payment";
import { submitOrderToGoogleForms } from "@/app/actions/submit-order-to-google-forms";
import type { CartItem } from "@/lib/types/notion";

export interface CartCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PMB_AREAS: readonly string[] = [
  "Scottsville",
  "Hayfields",
  "Montrose",
  "CBD",
  "Northdale",
];

const GREATER_PMB_AREAS: readonly string[] = ["Hilton", "Howick", "Wartburg"];

const PMB_FEE_CENTS = 5000;
const GREATER_FEE_CENTS = 8000;
const CUSTOM_FEE_CENTS = 10000;
const CUSTOM_AREA_KEY = "custom";

type DeliveryMethod = "pickup" | "delivery" | "international";

type PaymentMethod = "yoco" | "international" | "bank_transfer";

function formatCentsToCurrency(cents: number): string {
  return `R${(cents / 100).toFixed(2)}`;
}

function isPmbArea(area: string): boolean {
  return PMB_AREAS.includes(area);
}

function isGreaterPmbArea(area: string): boolean {
  return GREATER_PMB_AREAS.includes(area);
}

function computeDeliveryFeeCents(
  deliveryMethod: DeliveryMethod,
  deliveryArea: string
): number {
  if (deliveryMethod === "pickup" || deliveryMethod === "international") {
    return 0;
  }
  if (deliveryArea === CUSTOM_AREA_KEY) {
    return CUSTOM_FEE_CENTS;
  }
  if (isPmbArea(deliveryArea)) {
    return PMB_FEE_CENTS;
  }
  if (isGreaterPmbArea(deliveryArea)) {
    return GREATER_FEE_CENTS;
  }
  return 0;
}

function buildOrderItemsDescription(items: CartItem[]): string {
  return items
    .map((item: CartItem) => {
      const lineCents = item.priceInCents * item.quantity;
      return `${item.name} x${item.quantity} (${formatCentsToCurrency(lineCents)})`;
    })
    .join("; ");
}

function getTotalQuantity(items: CartItem[]): number {
  return items.reduce((sum: number, item: CartItem) => sum + item.quantity, 0);
}

function buildDeliveryLocationSummary(
  deliveryMethod: DeliveryMethod,
  deliveryArea: string,
  customAddress: string
): string {
  if (deliveryMethod === "pickup") {
    return "Pickup";
  }
  if (deliveryMethod === "international") {
    return "International";
  }
  if (deliveryArea === CUSTOM_AREA_KEY) {
    return `Custom address: ${customAddress.trim()}`;
  }
  if (deliveryArea.length > 0) {
    return deliveryArea;
  }
  return "Delivery";
}

function getYocoAmountCents(
  subtotalCents: number,
  deliveryFeeCents: number,
  deliveryMethod: DeliveryMethod
): number {
  if (deliveryMethod === "international") {
    return Math.round(subtotalCents * 1.05 + deliveryFeeCents);
  }
  return subtotalCents + deliveryFeeCents;
}

function getInternationalPaymentAmountCents(
  subtotalCents: number,
  deliveryFeeCents: number
): number {
  return Math.round((subtotalCents + deliveryFeeCents) * 1.05);
}

function validateDeliveryStep(
  deliveryMethod: DeliveryMethod,
  deliveryArea: string,
  customAddress: string
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (deliveryMethod === "delivery") {
    if (deliveryArea.length === 0) {
      errors.deliveryArea = "Select an area or custom address.";
    }
    if (deliveryArea === CUSTOM_AREA_KEY && customAddress.trim().length === 0) {
      errors.customAddress = "Enter your full delivery address.";
    }
  }
  return errors;
}

function validateDetailsStep(
  customerName: string,
  email: string,
  phone: string,
  preferredDate: string,
  preferredTime: string
): Record<string, string> {
  const errors: Record<string, string> = {};
  if (customerName.trim().length === 0) {
    errors.customerName = "Name is required.";
  }
  const trimmedEmail = email.trim();
  if (trimmedEmail.length > 0) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(trimmedEmail)) {
      errors.email = "Enter a valid email address.";
    }
  }
  if (phone.trim().length === 0) {
    errors.phone = "Phone number is required.";
  }
  if (preferredDate.length === 0) {
    errors.preferredDate = "Please choose a preferred date.";
  }
  if (preferredTime.length === 0) {
    errors.preferredTime = "Please choose a preferred time.";
  }
  return errors;
}

function appendOrderFormFields(
  formData: FormData,
  params: {
    orderReference: string;
    orderItems: string;
    customerName: string;
    email: string;
    phone: string;
    deliveryLocation: string;
    deliveryMethod: DeliveryMethod;
    deliveryArea: string;
    customAddress: string;
    deliveryFeeCents: number;
    preferredDate: string;
    preferredTime: string;
    specialInstructions: string;
    paymentMethod: PaymentMethod;
    amountDueCents: number;
    totalQuantity: number;
  }
): void {
  formData.append("orderReference", params.orderReference);
  formData.append("orderItems", params.orderItems);
  formData.append("customerName", params.customerName);
  formData.append("email", params.email);
  formData.append("phone", params.phone);
  formData.append("deliveryLocation", params.deliveryLocation);
  formData.append("deliveryMethod", params.deliveryMethod);
  formData.append("deliveryArea", params.deliveryArea);
  formData.append("customAddress", params.customAddress);
  formData.append("deliveryFeeCents", String(params.deliveryFeeCents));
  formData.append("preferredDate", params.preferredDate);
  formData.append("preferredTime", params.preferredTime);
  formData.append("specialInstructions", params.specialInstructions);
  formData.append("paymentMethod", params.paymentMethod);
  formData.append("amountDueCents", String(params.amountDueCents));
  formData.append("productName", params.orderItems);
  formData.append("quantity", String(params.totalQuantity));
  formData.append("amountDue", formatCentsToCurrency(params.amountDueCents));
}

function StepIndicator(props: {
  currentStep: number;
}): React.ReactElement {
  const { currentStep } = props;
  const labels = ["Delivery", "Details", "Payment"] as const;

  return (
    <div className="mb-6 px-2">
      <div className="flex items-center justify-between">
        {[0, 1, 2].map((index: number) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const circleClass = isActive
            ? "bg-caramel-gold text-white"
            : isCompleted
              ? "bg-pastel-peach text-deep-chocolate"
              : "bg-gray-200 text-gray-400";

          return (
            <div key={stepNumber} className="flex flex-1 items-center">
              <div className="flex flex-col items-center flex-1 min-w-0">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${circleClass}`}
                >
                  {isCompleted ? <Check className="h-4 w-4" /> : stepNumber}
                </div>
                <span
                  className={`mt-2 text-center text-xs font-medium ${
                    isActive
                      ? "text-deep-chocolate"
                      : isCompleted
                        ? "text-deep-chocolate/80"
                        : "text-gray-400"
                  }`}
                >
                  {labels[index]}
                </span>
              </div>
              {index < 2 && (
                <div
                  className={`mx-1 h-0.5 flex-1 min-w-[12px] -mt-6 ${
                    stepNumber < currentStep ? "bg-pastel-peach" : "bg-gray-200"
                  }`}
                  aria-hidden
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function CartCheckoutModal(
  props: CartCheckoutModalProps
): React.ReactElement | null {
  const { isOpen, onClose } = props;
  const { items, clearCart, getTotalPriceInCents } = useCart();
  const { showToast } = useToast();

  const [currentStep, setCurrentStep] = useState<number>(1);
  const [deliveryMethod, setDeliveryMethod] =
    useState<DeliveryMethod>("pickup");
  const [deliveryArea, setDeliveryArea] = useState<string>("");
  const [customAddress, setCustomAddress] = useState<string>("");
  const [deliveryFee, setDeliveryFee] = useState<number>(0);

  const [customerName, setCustomerName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [preferredDate, setPreferredDate] = useState<string>("");
  const [preferredTime, setPreferredTime] = useState<string>("");
  const [specialInstructions, setSpecialInstructions] = useState<string>("");

  const [stepErrors, setStepErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittingPayment, setSubmittingPayment] =
    useState<PaymentMethod | null>(null);

  const [bankOrderReference, setBankOrderReference] = useState<string>("");
  const [bankTransferComplete, setBankTransferComplete] =
    useState<boolean>(false);

  const resetCheckoutState = useCallback((): void => {
    setCurrentStep(1);
    setDeliveryMethod("pickup");
    setDeliveryArea("");
    setCustomAddress("");
    setDeliveryFee(0);
    setCustomerName("");
    setEmail("");
    setPhone("");
    setPreferredDate("");
    setPreferredTime("");
    setSpecialInstructions("");
    setStepErrors({});
    setIsSubmitting(false);
    setSubmittingPayment(null);
    setBankOrderReference("");
    setBankTransferComplete(false);
  }, []);

  useEffect(() => {
    if (!isOpen) {
      resetCheckoutState();
    }
  }, [isOpen, resetCheckoutState]);

  useEffect(() => {
    const fee = computeDeliveryFeeCents(deliveryMethod, deliveryArea);
    setDeliveryFee(fee);
  }, [deliveryMethod, deliveryArea]);

  const subtotalCents = getTotalPriceInCents();

  const handleClose = useCallback((): void => {
    resetCheckoutState();
    onClose();
  }, [onClose, resetCheckoutState]);

  const goNextFromDelivery = useCallback((): void => {
    const errors = validateDeliveryStep(
      deliveryMethod,
      deliveryArea,
      customAddress
    );
    setStepErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setStepErrors({});
    setCurrentStep(2);
  }, [customAddress, deliveryArea, deliveryMethod]);

  const goNextFromDetails = useCallback((): void => {
    const errors = validateDetailsStep(
      customerName,
      email,
      phone,
      preferredDate,
      preferredTime
    );
    setStepErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }
    setStepErrors({});
    setCurrentStep(3);
  }, [customerName, email, phone, preferredDate, preferredTime]);

  const goBack = useCallback((): void => {
    setStepErrors({});
    setCurrentStep((prev: number) => Math.max(1, prev - 1));
  }, []);

  const buildSharedFormData = useCallback(
    (params: {
      orderReference: string;
      paymentMethod: PaymentMethod;
      amountDueCents: number;
    }): FormData => {
      const formData = new FormData();
      const orderItems = buildOrderItemsDescription(items);
      const deliveryLocation = buildDeliveryLocationSummary(
        deliveryMethod,
        deliveryArea,
        customAddress
      );
      const totalQuantity = getTotalQuantity(items);

      appendOrderFormFields(formData, {
        orderReference: params.orderReference,
        orderItems,
        customerName: customerName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        deliveryLocation,
        deliveryMethod,
        deliveryArea,
        customAddress: customAddress.trim(),
        deliveryFeeCents: deliveryFee,
        preferredDate,
        preferredTime,
        specialInstructions: specialInstructions.trim(),
        paymentMethod: params.paymentMethod,
        amountDueCents: params.amountDueCents,
        totalQuantity,
      });

      return formData;
    },
    [
      items,
      customerName,
      email,
      phone,
      deliveryMethod,
      deliveryArea,
      customAddress,
      deliveryFee,
      preferredDate,
      preferredTime,
      specialInstructions,
    ]
  );

  const handleYocoPayment = useCallback(async (): Promise<void> => {
    if (isSubmitting || items.length === 0) {
      return;
    }
    setIsSubmitting(true);
    setSubmittingPayment("yoco");
    const orderReference = generateOrderReference();
    const amountCents = getYocoAmountCents(
      subtotalCents,
      deliveryFee,
      deliveryMethod
    );
    const formData = buildSharedFormData({
      orderReference,
      paymentMethod: "yoco",
      amountDueCents: amountCents,
    });

    const result = await submitOrderToGoogleForms(formData);
    if (!result.success) {
      showToast(result.error ?? "Could not submit order.", "error");
      setIsSubmitting(false);
      setSubmittingPayment(null);
      return;
    }

    const productName = buildOrderItemsDescription(items);
    const quantity = getTotalQuantity(items);
    const payUrl = createYocoPaymentUrl(
      amountCents,
      orderReference,
      customerName.trim(),
      productName,
      quantity
    );
    window.location.href = payUrl;
  }, [
    isSubmitting,
    items,
    subtotalCents,
    deliveryFee,
    deliveryMethod,
    buildSharedFormData,
    showToast,
    customerName,
  ]);

  const handleInternationalPayment = useCallback(async (): Promise<void> => {
    if (isSubmitting || items.length === 0) {
      return;
    }
    setIsSubmitting(true);
    setSubmittingPayment("international");
    const orderReference = generateOrderReference();
    const amountCents = getInternationalPaymentAmountCents(
      subtotalCents,
      deliveryFee
    );
    const formData = buildSharedFormData({
      orderReference,
      paymentMethod: "international",
      amountDueCents: amountCents,
    });

    const result = await submitOrderToGoogleForms(formData);
    if (!result.success) {
      showToast(result.error ?? "Could not submit order.", "error");
      setIsSubmitting(false);
      setSubmittingPayment(null);
      return;
    }

    const productName = buildOrderItemsDescription(items);
    const quantity = getTotalQuantity(items);
    const payUrl = createYocoPaymentUrl(
      amountCents,
      orderReference,
      customerName.trim(),
      productName,
      quantity
    );
    window.location.href = payUrl;
  }, [
    isSubmitting,
    items,
    subtotalCents,
    deliveryFee,
    buildSharedFormData,
    showToast,
    customerName,
  ]);

  const handleBankTransfer = useCallback(async (): Promise<void> => {
    if (isSubmitting || items.length === 0) {
      return;
    }
    setIsSubmitting(true);
    setSubmittingPayment("bank_transfer");
    const orderReference = generateOrderReference();
    const amountCents = subtotalCents + deliveryFee;
    const formData = buildSharedFormData({
      orderReference,
      paymentMethod: "bank_transfer",
      amountDueCents: amountCents,
    });

    const result = await submitOrderToGoogleForms(formData);
    if (!result.success) {
      showToast(result.error ?? "Could not submit order.", "error");
      setIsSubmitting(false);
      setSubmittingPayment(null);
      return;
    }

    setBankOrderReference(orderReference);
    setBankTransferComplete(true);
    showToast("Order received. Use the reference when you pay.", "success");
    setIsSubmitting(false);
    setSubmittingPayment(null);

    window.setTimeout(() => {
      clearCart();
      handleClose();
    }, 3000);
  }, [
    isSubmitting,
    items.length,
    subtotalCents,
    deliveryFee,
    buildSharedFormData,
    showToast,
    clearCart,
    handleClose,
  ]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
        aria-hidden
      />
      <div className="fixed inset-0 z-[61] flex items-end justify-center p-0 sm:items-center sm:p-4 pointer-events-none">
        <div
          className="pointer-events-auto rounded-t-2xl sm:rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto bg-soft-buttercream/95 shadow-2xl border border-white/60"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-checkout-title"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-deep-chocolate/10 bg-soft-buttercream/90 px-4 py-3 backdrop-blur-sm">
            <h2
              id="cart-checkout-title"
              className="font-serif text-lg text-deep-chocolate"
            >
              Checkout
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full p-2 hover:bg-white/60"
              aria-label="Close checkout"
            >
              <X className="h-5 w-5 text-deep-chocolate" />
            </button>
          </div>

          <div className="p-4 sm:p-6">
            {items.length === 0 ? (
              <div className="glassmorphic-card p-6 text-center text-deep-chocolate">
                <p className="font-medium">Your cart is empty.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add items before checking out.
                </p>
                <Button
                  type="button"
                  className="btn-3d mt-4 w-full bg-caramel-gold text-white"
                  onClick={handleClose}
                >
                  Close
                </Button>
              </div>
            ) : (
              <>
                <StepIndicator currentStep={currentStep} />

                {currentStep === 1 && (
                  <div className="glassmorphic-card p-6 space-y-5">
                    <p className="text-sm font-medium text-deep-chocolate flex items-center gap-2">
                      <Truck className="h-4 w-4 text-caramel-gold" />
                      How would you like to receive your order?
                    </p>

                    <div className="grid gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setDeliveryMethod("pickup");
                          setDeliveryArea("");
                          setCustomAddress("");
                        }}
                        className={`rounded-xl border-2 p-4 text-left transition ${
                          deliveryMethod === "pickup"
                            ? "border-caramel-gold bg-white/80"
                            : "border-transparent bg-white/50 hover:bg-white/70"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-deep-chocolate">
                            Pickup
                          </span>
                          <span className="text-sm text-caramel-gold font-medium">
                            Free · R0.00
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Collect from our kitchen when your order is ready.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeliveryMethod("delivery");
                        }}
                        className={`rounded-xl border-2 p-4 text-left transition ${
                          deliveryMethod === "delivery"
                            ? "border-caramel-gold bg-white/80"
                            : "border-transparent bg-white/50 hover:bg-white/70"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-deep-chocolate">
                          <MapPin className="h-4 w-4 text-caramel-gold" />
                          Local delivery
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Pietermaritzburg and surrounds — fees by area below.
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setDeliveryMethod("international");
                          setDeliveryArea("");
                          setCustomAddress("");
                        }}
                        className={`rounded-xl border-2 p-4 text-left transition ${
                          deliveryMethod === "international"
                            ? "border-caramel-gold bg-white/80"
                            : "border-transparent bg-white/50 hover:bg-white/70"
                        }`}
                      >
                        <div className="font-semibold text-deep-chocolate">
                          International
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Online payment includes a 5% surcharge on your items
                          subtotal.
                        </p>
                      </button>
                    </div>

                    {deliveryMethod === "delivery" && (
                      <div className="space-y-4 border-t border-deep-chocolate/10 pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-deep-chocolate/70">
                          PMB areas — {formatCentsToCurrency(PMB_FEE_CENTS)} each
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {PMB_AREAS.map((area: string) => (
                            <button
                              key={area}
                              type="button"
                              onClick={() => {
                                setDeliveryArea(area);
                              }}
                              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                                deliveryArea === area
                                  ? "bg-caramel-gold text-white"
                                  : "bg-white/70 text-deep-chocolate hover:bg-white"
                              }`}
                            >
                              {area}
                            </button>
                          ))}
                        </div>

                        <p className="text-xs font-semibold uppercase tracking-wide text-deep-chocolate/70">
                          Greater PMB —{" "}
                          {formatCentsToCurrency(GREATER_FEE_CENTS)} each
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {GREATER_PMB_AREAS.map((area: string) => (
                            <button
                              key={area}
                              type="button"
                              onClick={() => {
                                setDeliveryArea(area);
                              }}
                              className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                                deliveryArea === area
                                  ? "bg-caramel-gold text-white"
                                  : "bg-white/70 text-deep-chocolate hover:bg-white"
                              }`}
                            >
                              {area}
                            </button>
                          ))}
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={() => {
                              setDeliveryArea(CUSTOM_AREA_KEY);
                            }}
                            className={`rounded-full px-3 py-1.5 text-sm font-medium transition ${
                              deliveryArea === CUSTOM_AREA_KEY
                                ? "bg-caramel-gold text-white"
                                : "bg-white/70 text-deep-chocolate hover:bg-white"
                            }`}
                          >
                            Custom address —{" "}
                            {formatCentsToCurrency(CUSTOM_FEE_CENTS)}
                          </button>
                          {deliveryArea === CUSTOM_AREA_KEY && (
                            <textarea
                              value={customAddress}
                              onChange={(e) => {
                                setCustomAddress(e.target.value);
                              }}
                              placeholder="Street, suburb, city, postal code"
                              rows={3}
                              className="input-3d mt-3 w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm text-deep-chocolate placeholder:text-muted-foreground"
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {stepErrors.deliveryArea && (
                      <p className="text-sm text-red-600">
                        {stepErrors.deliveryArea}
                      </p>
                    )}
                    {stepErrors.customAddress && (
                      <p className="text-sm text-red-600">
                        {stepErrors.customAddress}
                      </p>
                    )}

                    <div className="flex items-center justify-between border-t border-deep-chocolate/10 pt-4 text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold text-deep-chocolate">
                        {formatCentsToCurrency(subtotalCents)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="font-semibold text-deep-chocolate">
                        {formatCentsToCurrency(deliveryFee)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={goNextFromDelivery}
                      className="btn-3d w-full rounded-xl py-3 text-sm font-semibold bg-caramel-gold text-white"
                    >
                      Continue
                    </button>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="glassmorphic-card p-6 space-y-4">
                    <p className="text-sm font-medium text-deep-chocolate flex items-center gap-2">
                      <User className="h-4 w-4 text-caramel-gold" />
                      Your details
                    </p>

                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="block text-xs font-medium text-deep-chocolate mb-1"
                      >
                        Full name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                      />
                      {stepErrors.customerName && (
                        <p className="mt-1 text-sm text-red-600">
                          {stepErrors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-medium text-deep-chocolate mb-1"
                      >
                        Email (optional)
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                      />
                      {stepErrors.email && (
                        <p className="mt-1 text-sm text-red-600">
                          {stepErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-medium text-deep-chocolate mb-1"
                      >
                        Phone <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                      />
                      {stepErrors.phone && (
                        <p className="mt-1 text-sm text-red-600">
                          {stepErrors.phone}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="checkout-date"
                          className="block text-xs font-medium text-deep-chocolate mb-1"
                        >
                          Preferred date <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="checkout-date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                        />
                        {stepErrors.preferredDate && (
                          <p className="mt-1 text-sm text-red-600">
                            {stepErrors.preferredDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-time"
                          className="block text-xs font-medium text-deep-chocolate mb-1"
                        >
                          Preferred time <span className="text-red-600">*</span>
                        </label>
                        <input
                          id="checkout-time"
                          type="time"
                          value={preferredTime}
                          onChange={(e) => setPreferredTime(e.target.value)}
                          className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                        />
                        {stepErrors.preferredTime && (
                          <p className="mt-1 text-sm text-red-600">
                            {stepErrors.preferredTime}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-notes"
                        className="block text-xs font-medium text-deep-chocolate mb-1"
                      >
                        Special instructions
                      </label>
                      <textarea
                        id="checkout-notes"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        rows={3}
                        className="input-3d w-full rounded-xl border border-deep-chocolate/15 bg-white/90 px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={goBack}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-deep-chocolate/20 bg-white/70 py-3 text-sm font-medium text-deep-chocolate hover:bg-white"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </button>
                      <button
                        type="button"
                        onClick={goNextFromDetails}
                        className="btn-3d flex-[2] rounded-xl py-3 text-sm font-semibold bg-caramel-gold text-white"
                      >
                        Continue to payment
                      </button>
                    </div>
                  </div>
                )}

                {currentStep === 3 && (
                  <div className="glassmorphic-card p-6 space-y-5">
                    <p className="text-sm font-medium text-deep-chocolate flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-caramel-gold" />
                      Payment method
                    </p>

                    <div className="space-y-2 text-sm text-deep-chocolate">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>{formatCentsToCurrency(subtotalCents)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Delivery</span>
                        <span>{formatCentsToCurrency(deliveryFee)}</span>
                      </div>
                      <div className="flex justify-between font-semibold border-t border-deep-chocolate/10 pt-2">
                        <span>Due (Yoco / bank)</span>
                        <span>
                          {formatCentsToCurrency(subtotalCents + deliveryFee)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>International (+5%)</span>
                        <span>
                          {formatCentsToCurrency(
                            getInternationalPaymentAmountCents(
                              subtotalCents,
                              deliveryFee
                            )
                          )}
                        </span>
                      </div>
                    </div>

                    {!bankTransferComplete ? (
                      <>
                        <div className="grid gap-3">
                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              void handleYocoPayment();
                            }}
                            className={`rounded-xl border-2 p-4 text-left transition ${
                              submittingPayment === "yoco"
                                ? "border-caramel-gold bg-white/90"
                                : "border-transparent bg-white/60 hover:bg-white/80"
                            } disabled:opacity-50 disabled:pointer-events-none`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-deep-chocolate">
                                Pay with Yoco (online)
                              </span>
                              {submittingPayment === "yoco" ? (
                                <Loader2 className="h-5 w-5 animate-spin text-caramel-gold" />
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Secure card payment —{" "}
                              {formatCentsToCurrency(
                                getYocoAmountCents(
                                  subtotalCents,
                                  deliveryFee,
                                  deliveryMethod
                                )
                              )}
                            </p>
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              void handleInternationalPayment();
                            }}
                            className={`rounded-xl border-2 p-4 text-left transition ${
                              submittingPayment === "international"
                                ? "border-caramel-gold bg-white/90"
                                : "border-transparent bg-white/60 hover:bg-white/80"
                            } disabled:opacity-50 disabled:pointer-events-none`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-deep-chocolate">
                                International (+5%)
                              </span>
                              {submittingPayment === "international" ? (
                                <Loader2 className="h-5 w-5 animate-spin text-caramel-gold" />
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Includes 5% surcharge —{" "}
                              {formatCentsToCurrency(
                                getInternationalPaymentAmountCents(
                                  subtotalCents,
                                  deliveryFee
                                )
                              )}
                            </p>
                          </button>

                          <button
                            type="button"
                            disabled={isSubmitting}
                            onClick={() => {
                              void handleBankTransfer();
                            }}
                            className={`rounded-xl border-2 p-4 text-left transition ${
                              submittingPayment === "bank_transfer"
                                ? "border-caramel-gold bg-white/90"
                                : "border-transparent bg-white/60 hover:bg-white/80"
                            } disabled:opacity-50 disabled:pointer-events-none`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-deep-chocolate">
                                Bank transfer (EFT)
                              </span>
                              {submittingPayment === "bank_transfer" ? (
                                <Loader2 className="h-5 w-5 animate-spin text-caramel-gold" />
                              ) : null}
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                              Pay offline —{" "}
                              {formatCentsToCurrency(
                                subtotalCents + deliveryFee
                              )}
                            </p>
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={goBack}
                          className="flex w-full items-center justify-center gap-2 rounded-xl border border-deep-chocolate/20 bg-white/70 py-3 text-sm font-medium text-deep-chocolate hover:bg-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                          Back
                        </button>
                      </>
                    ) : (
                      <div className="space-y-4">
                        <div className="rounded-xl border border-green-200 bg-green-50/80 p-4 text-sm text-green-900">
                          <p className="font-semibold flex items-center gap-2">
                            <Check className="h-4 w-4" />
                            Order submitted successfully
                          </p>
                          <p className="mt-2 text-green-800/90">
                            Use the reference below when making your payment.
                            This window will close shortly.
                          </p>
                        </div>

                        <div className="rounded-xl border border-deep-chocolate/15 bg-white/80 p-4 text-sm text-deep-chocolate space-y-2">
                          <p className="font-semibold">Bank details</p>
                          <p>FNB / Capitec (placeholder)</p>
                          <p>Account: XXXXXXXXXX</p>
                          <p>Branch: XXXXXX</p>
                          <p>
                            Reference:{" "}
                            <span className="font-mono font-semibold">
                              {bankOrderReference}
                            </span>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
