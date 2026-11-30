"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  X,
  Truck,
  MapPin,
  User,
  Check,
  Loader2,
  ChevronLeft,
  Clock,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useToast } from "@/components/toast";
import { Button, buttonVariants } from "@/components/ui/button";
import { submitOrderAction } from "@/app/actions/submit-order";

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
  if (trimmedEmail.length === 0) {
    errors.email = "Email is required.";
  } else {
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

function StepIndicator(props: {
  currentStep: number;
}): React.ReactElement {
  const { currentStep } = props;
  const labels = ["Delivery", "Details"] as const;

  return (
    <div className="mb-6 px-2">
      <div className="flex items-center justify-between">
        {[0, 1].map((index: number) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;
          const circleClass = isActive
            ? "bg-primary text-primary-foreground"
            : isCompleted
              ? "bg-bb-blush text-bb-ink"
              : "bg-muted text-muted-foreground";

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
                      ? "text-bb-ink"
                      : isCompleted
                        ? "text-bb-ink"
                        : "text-muted-foreground"
                  }`}
                >
                  {labels[index]}
                </span>
              </div>
              {index < 1 && (
                <div
                  className={`mx-1 h-0.5 flex-1 min-w-[12px] -mt-6 ${
                    stepNumber < currentStep ? "bg-bb-ink-pink" : "bg-border"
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

function generateOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `BB-${timestamp}-${random}`;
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
  const [orderSubmitted, setOrderSubmitted] = useState<boolean>(false);
  const [orderId, setOrderId] = useState<string>("");

  const scrollContainerRef = useRef<HTMLDivElement>(null);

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
    setOrderSubmitted(false);
    setOrderId("");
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

  useEffect(() => {
    scrollContainerRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [currentStep]);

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

  const goBack = useCallback((): void => {
    setStepErrors({});
    setCurrentStep((prev: number) => Math.max(1, prev - 1));
  }, []);

  const handleSubmitOrder = useCallback(async (): Promise<void> => {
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

    if (isSubmitting || items.length === 0) {
      return;
    }

    setIsSubmitting(true);

    const receiveMethod =
      deliveryMethod === "pickup"
        ? "pickup"
        : deliveryMethod === "international"
          ? "international"
          : "local_delivery";

    const deliveryAddressValue =
      deliveryMethod === "international"
        ? "International"
        : deliveryMethod === "delivery"
          ? deliveryArea === CUSTOM_AREA_KEY
            ? customAddress.trim()
            : deliveryArea
          : null;

    const newOrderId = generateOrderId();

    const result = await submitOrderAction({
      customerName: customerName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      preferredDate,
      preferredTime,
      receiveMethod,
      deliveryArea:
        receiveMethod === "local_delivery" ? deliveryArea || null : null,
      deliveryAddress: deliveryAddressValue,
      lines: items.map((item) => ({
        name: item.name,
        quantity: item.quantity,
        unitPriceCents: item.priceInCents,
      })),
      notes: specialInstructions.trim(),
      subtotalCents,
      deliveryFeeCents: deliveryFee,
      totalCents: subtotalCents + deliveryFee,
      paymentChoice: "pending_review",
      paymentReference: newOrderId,
    });

    if (!result.success) {
      setIsSubmitting(false);
      showToast(
        "We couldn't send your order. Please try again, or contact us on WhatsApp.",
        "error"
      );
      return;
    }

    setOrderId(newOrderId);
    setOrderSubmitted(true);
    setIsSubmitting(false);
    showToast("Order submitted! Yolanda will be in touch.", "success");
    clearCart();
  }, [
    customerName,
    email,
    phone,
    preferredDate,
    preferredTime,
    isSubmitting,
    items,
    deliveryMethod,
    deliveryArea,
    customAddress,
    specialInstructions,
    subtotalCents,
    deliveryFee,
    showToast,
    clearCart,
  ]);

  if (!isOpen) {
    return null;
  }

  return (
    <>
      <div
        className="fixed inset-0 z-[60] bg-bb-ink/50"
        onClick={handleClose}
        aria-hidden
      />
      <div className="pointer-events-none fixed inset-0 z-[61] flex items-end justify-center p-0 sm:items-center sm:p-4">
        <div
          className="pointer-events-auto flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-lg border-2 border-bb-ink bg-background shadow-hard sm:rounded-lg"
          data-lenis-prevent=""
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cart-checkout-title"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-border bg-background px-4 py-3.5">
            <div>
              <p className="eyebrow text-[10px]">
                {orderSubmitted ? "Order received" : "Place your order"}
              </p>
              <h2
                id="cart-checkout-title"
                className="font-heading text-lg font-semibold text-bb-ink"
              >
                {orderSubmitted ? "Thank you!" : "Almost yours"}
              </h2>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="focus-ring rounded-full p-2 hover:bg-muted"
              aria-label="Close"
            >
              <X className="h-5 w-5 text-bb-ink" />
            </button>
          </div>

          <div ref={scrollContainerRef} className="overflow-y-auto p-4 sm:p-6">
            {orderSubmitted ? (
              <div className="space-y-5">
                <div className="rounded-lg border border-success/30 bg-success-soft p-5 text-sm text-success">
                  <p className="font-semibold flex items-center gap-2">
                    <Check className="h-5 w-5" />
                    Order submitted successfully
                  </p>
                  <p className="mt-3">
                    Yolanda has received your order and will review it shortly.
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-card p-5 space-y-3">
                  <p className="text-sm font-medium text-bb-ink flex items-center gap-2">
                    <Clock className="h-4 w-4 text-bb-ink-pink" />
                    What happens next?
                  </p>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>Yolanda will confirm she can take your order</li>
                    <li>You'll receive a payment link via email or WhatsApp</li>
                    <li>Once paid, your order is locked in!</li>
                  </ol>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4 text-center">
                  <p className="text-xs text-muted-foreground">Order reference</p>
                  <p className="mt-1 font-mono text-lg font-semibold text-bb-ink">
                    {orderId}
                  </p>
                </div>

                <Button
                  type="button"
                  className="w-full"
                  onClick={handleClose}
                >
                  Done
                </Button>
              </div>
            ) : items.length === 0 ? (
              <div className="rounded-lg border border-border bg-card p-6 text-center text-bb-ink">
                <p className="font-medium">Your cart is empty.</p>
                <p className="mt-2 text-sm text-muted-foreground">
                  Add items before checking out.
                </p>
                <Button
                  type="button"
                  className="mt-4 w-full"
                  onClick={handleClose}
                >
                  Close
                </Button>
              </div>
            ) : (
              <>
                <StepIndicator currentStep={currentStep} />

                {currentStep === 1 && (
                  <div className="rounded-lg border border-border bg-card p-6 space-y-5">
                    <p className="text-sm font-medium text-bb-ink flex items-center gap-2">
                      <Truck className="h-4 w-4 text-bb-ink-pink" />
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
                        className={`rounded-lg border-2 p-4 text-left ${
                          deliveryMethod === "pickup"
                            ? "border-bb-ink bg-card shadow-hard-sm"
                            : "border-border bg-card hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-bb-ink">
                            Pickup
                          </span>
                          <span className="text-sm text-bb-ink-pink font-medium">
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
                        className={`rounded-lg border-2 p-4 text-left ${
                          deliveryMethod === "delivery"
                            ? "border-bb-ink bg-card shadow-hard-sm"
                            : "border-border bg-card hover:bg-muted"
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-bb-ink">
                          <MapPin className="h-4 w-4 text-bb-ink-pink" />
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
                        className={`rounded-lg border-2 p-4 text-left ${
                          deliveryMethod === "international"
                            ? "border-bb-ink bg-card shadow-hard-sm"
                            : "border-border bg-card hover:bg-muted"
                        }`}
                      >
                        <div className="font-semibold text-bb-ink">
                          International
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          We'll arrange shipping details with you directly.
                        </p>
                      </button>
                    </div>

                    {deliveryMethod === "delivery" && (
                      <div className="space-y-4 border-t border-border pt-4">
                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
                              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                                deliveryArea === area
                                  ? "bg-primary text-primary-foreground"
                                  : "border border-input bg-card text-bb-ink hover:bg-muted"
                              }`}
                            >
                              {area}
                            </button>
                          ))}
                        </div>

                        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
                              className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                                deliveryArea === area
                                  ? "bg-primary text-primary-foreground"
                                  : "border border-input bg-card text-bb-ink hover:bg-muted"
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
                            className={`rounded-full px-3 py-1.5 text-sm font-medium ${
                              deliveryArea === CUSTOM_AREA_KEY
                                ? "bg-primary text-primary-foreground"
                                : "border border-input bg-card text-bb-ink hover:bg-muted"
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
                              className="field mt-3"
                            />
                          )}
                        </div>
                      </div>
                    )}

                    {stepErrors.deliveryArea && (
                      <p className="text-sm text-destructive">
                        {stepErrors.deliveryArea}
                      </p>
                    )}
                    {stepErrors.customAddress && (
                      <p className="text-sm text-destructive">
                        {stepErrors.customAddress}
                      </p>
                    )}

                    <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold text-bb-ink">
                        {formatCentsToCurrency(subtotalCents)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Delivery</span>
                      <span className="font-semibold text-bb-ink">
                        {formatCentsToCurrency(deliveryFee)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={goNextFromDelivery}
                      className={buttonVariants({
                        variant: "default",
                        size: "lg",
                        className: "sticky bottom-2 w-full",
                      })}
                    >
                      Continue
                    </button>
                  </div>
                )}

                {currentStep === 2 && (
                  <div className="rounded-lg border border-border bg-card p-6 space-y-4">
                    <p className="text-sm font-medium text-bb-ink flex items-center gap-2">
                      <User className="h-4 w-4 text-bb-ink-pink" />
                      Your details
                    </p>

                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="block text-xs font-medium text-bb-ink mb-1"
                      >
                        Full name <span className="text-destructive">*</span>
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="field"
                      />
                      {stepErrors.customerName && (
                        <p className="mt-1 text-sm text-destructive">
                          {stepErrors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-email"
                        className="block text-xs font-medium text-bb-ink mb-1"
                      >
                        Email <span className="text-destructive">*</span>
                      </label>
                      <input
                        id="checkout-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="field"
                        placeholder="For order updates and payment link"
                      />
                      {stepErrors.email && (
                        <p className="mt-1 text-sm text-destructive">
                          {stepErrors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-phone"
                        className="block text-xs font-medium text-bb-ink mb-1"
                      >
                        Phone / WhatsApp <span className="text-destructive">*</span>
                      </label>
                      <input
                        id="checkout-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="field"
                        placeholder="For quick communication"
                      />
                      {stepErrors.phone && (
                        <p className="mt-1 text-sm text-destructive">
                          {stepErrors.phone}
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor="checkout-date"
                          className="block text-xs font-medium text-bb-ink mb-1"
                        >
                          Preferred date <span className="text-destructive">*</span>
                        </label>
                        <input
                          id="checkout-date"
                          type="date"
                          value={preferredDate}
                          onChange={(e) => setPreferredDate(e.target.value)}
                          className="field"
                        />
                        {stepErrors.preferredDate && (
                          <p className="mt-1 text-sm text-destructive">
                            {stepErrors.preferredDate}
                          </p>
                        )}
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-time"
                          className="block text-xs font-medium text-bb-ink mb-1"
                        >
                          Preferred time <span className="text-destructive">*</span>
                        </label>
                        <input
                          id="checkout-time"
                          type="time"
                          value={preferredTime}
                          onChange={(e) => setPreferredTime(e.target.value)}
                          className="field"
                        />
                        {stepErrors.preferredTime && (
                          <p className="mt-1 text-sm text-destructive">
                            {stepErrors.preferredTime}
                          </p>
                        )}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="checkout-notes"
                        className="block text-xs font-medium text-bb-ink mb-1"
                      >
                        Special instructions
                      </label>
                      <textarea
                        id="checkout-notes"
                        value={specialInstructions}
                        onChange={(e) => setSpecialInstructions(e.target.value)}
                        rows={3}
                        className="field"
                        placeholder="Colour preferences, inscription, allergies, etc."
                      />
                    </div>

                    <div className="rounded-lg border border-bb-blush/50 bg-bb-cream/30 p-4 text-sm">
                      <p className="font-medium text-bb-ink flex items-center gap-2">
                        <Clock className="h-4 w-4 text-bb-ink-pink" />
                        How it works
                      </p>
                      <p className="mt-2 text-muted-foreground">
                        After you submit, Yolanda will review your order and send you a payment link. You only pay once she confirms she can take your order.
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-border pt-4 text-sm">
                      <span className="text-muted-foreground">Estimated total</span>
                      <span className="font-semibold text-bb-ink">
                        {formatCentsToCurrency(subtotalCents + deliveryFee)}
                      </span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={goBack}
                        className="flex h-10 flex-1 items-center justify-center gap-2 focus-ring rounded-md border border-input bg-card text-sm font-medium text-bb-ink hover:bg-muted"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => {
                          void handleSubmitOrder();
                        }}
                        className={buttonVariants({
                          variant: "default",
                          size: "default",
                          className: "flex-[2] gap-2",
                        })}
                      >
                        {isSubmitting ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : null}
                        Submit order
                      </button>
                    </div>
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
