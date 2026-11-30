import { formatZarFromCents } from "@/lib/types/commerce";

// Google Apps Script Web App URL - set this in environment variable
function getOrderApiUrl(): string {
  if (typeof window === "undefined") {
    return process.env.NEXT_PUBLIC_ORDER_API_URL ?? "";
  }
  return (window as unknown as { ENV_ORDER_API_URL?: string }).ENV_ORDER_API_URL ?? 
         process.env.NEXT_PUBLIC_ORDER_API_URL ?? "";
}

export type OrderReceiveMethod = "pickup" | "local_delivery" | "international";
export type OrderPaymentChoice = "yoco" | "international" | "bank_transfer" | "pending_review";

export interface GoogleFormOrderLine {
  name: string;
  quantity: number;
  unitPriceCents: number;
}

export interface GoogleFormOrderInput {
  customerName: string;
  email: string;
  phone: string;
  preferredDate: string;
  preferredTime: string;
  receiveMethod: OrderReceiveMethod;
  deliveryArea: string | null;
  deliveryAddress: string | null;
  lines: readonly GoogleFormOrderLine[];
  notes: string;
  subtotalCents: number;
  deliveryFeeCents: number;
  totalCents: number;
  paymentChoice: OrderPaymentChoice;
  paymentReference: string;
}

const RECEIVE_LABEL: Record<OrderReceiveMethod, string> = {
  pickup: "Pickup",
  local_delivery: "Local Delivery",
  international: "International",
};

function formatLines(lines: readonly GoogleFormOrderLine[]): string {
  return lines
    .map((line) => {
      const lineTotal = formatZarFromCents(line.unitPriceCents * line.quantity);
      return `${line.name} x ${line.quantity} — ${lineTotal}`;
    })
    .join("\n");
}

export interface OrderApiPayload {
  reference: string;
  name: string;
  email: string;
  phone: string;
  date: string;
  time: string;
  receiveMethod: string;
  area: string;
  address: string;
  items: string;
  notes: string;
  subtotal: string;
  deliveryFee: string;
  total: string;
}

export function buildGoogleFormFields(input: GoogleFormOrderInput): OrderApiPayload {
  const areaName = input.deliveryArea === "custom" ? "Custom address" : input.deliveryArea;
  const area =
    input.receiveMethod === "local_delivery" && areaName
      ? areaName
      : RECEIVE_LABEL[input.receiveMethod];
  const address =
    input.deliveryAddress && input.deliveryAddress.trim().length > 0
      ? input.deliveryAddress.trim()
      : RECEIVE_LABEL[input.receiveMethod];

  return {
    reference: input.paymentReference,
    name: input.customerName,
    email: input.email,
    phone: input.phone,
    date: input.preferredDate,
    time: input.preferredTime,
    receiveMethod: RECEIVE_LABEL[input.receiveMethod],
    area,
    address,
    items: formatLines(input.lines),
    notes: input.notes.trim().length > 0 ? input.notes.trim() : "None",
    subtotal: formatZarFromCents(input.subtotalCents),
    deliveryFee: formatZarFromCents(input.deliveryFeeCents),
    total: formatZarFromCents(input.totalCents),
  };
}

export async function submitOrderToGoogleForm(payload: OrderApiPayload): Promise<boolean> {
  const apiUrl = getOrderApiUrl();
  
  if (!apiUrl || apiUrl.length === 0) {
    console.error("Order API URL not configured - order not recorded");
    return false;
  }

  try {
    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error("Order submission failed:", response.status);
      return false;
    }

    const result = await response.json();
    return result.success === true;
  } catch (error) {
    console.error("Order submission error:", error);
    return false;
  }
}
