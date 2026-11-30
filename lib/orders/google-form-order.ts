import { formatZarFromCents } from "@/lib/types/commerce";

const ORDER_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSeD0tOgmeTu-AdUL9-ENQOPdRPUojbHf8ZoxzXiNMDtzPPVbQ";

const ENTRY = {
  name: "entry.2005620554",
  surname: "entry.850835351",
  phone: "entry.1166974658",
  email: "entry.1045781291",
  date: "entry.937852115",
  time: "entry.1364353104",
  receive: "entry.1065046570",
  area: "entry.920045825",
  address: "entry.754518881",
  items: "entry.2097740691",
  notes: "entry.1627787644",
  subtotal: "entry.839337160",
  deliveryFee: "entry.635779211",
  total: "entry.1993764252",
  payment: "entry.1718456565",
  reference: "entry.1323154720",
  status: "entry.1800626159",
} as const;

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

const PAYMENT_LABEL: Record<OrderPaymentChoice, string> = {
  yoco: "Pay with Yoco (online)",
  international: "International (+5%)",
  bank_transfer: "Bank transfer (EFT)",
  pending_review: "Awaiting review — payment link to follow",
};

export function splitCustomerName(fullName: string): { name: string; surname: string } {
  const parts = fullName
    .trim()
    .split(/\s+/)
    .filter((part) => part.length > 0);
  if (parts.length === 0) {
    return { name: "-", surname: "-" };
  }
  if (parts.length === 1) {
    return { name: parts[0], surname: "-" };
  }
  return {
    name: parts.slice(0, -1).join(" "),
    surname: parts[parts.length - 1],
  };
}

function formTime(value: string): string {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (match === null) {
    return value;
  }
  return `${match[1]}:${match[2]}`;
}

function formatLines(lines: readonly GoogleFormOrderLine[]): string {
  return lines
    .map((line) => {
      const lineTotal = formatZarFromCents(line.unitPriceCents * line.quantity);
      return `${line.name} x ${line.quantity} — ${lineTotal}`;
    })
    .join("\n");
}

export function orderFormUrl(): string {
  const fromEnv = process.env.GOOGLE_FORM_ORDER_URL;
  if (!fromEnv || fromEnv.length === 0) {
    return ORDER_FORM_URL;
  }
  return fromEnv.replace(/\/viewform.*$/, "").replace(/\/$/, "");
}

export function buildGoogleFormFields(input: GoogleFormOrderInput): Record<string, string> {
  const person = splitCustomerName(input.customerName);
  const notes = input.notes.trim().length > 0 ? input.notes.trim() : "None";
  const date = /^(\d{4})-(\d{2})-(\d{2})/.exec(input.preferredDate);
  const time = formTime(input.preferredTime);
  const clock = /^(\d{2}):(\d{2})$/.exec(time);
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
    emailAddress: input.email,
    [ENTRY.name]: person.name,
    [ENTRY.surname]: person.surname,
    [ENTRY.phone]: input.phone,
    [ENTRY.email]: input.email,
    [ENTRY.date]: input.preferredDate,
    ...(date === null
      ? {}
      : {
          [`${ENTRY.date}_year`]: date[1],
          [`${ENTRY.date}_month`]: String(Number(date[2])),
          [`${ENTRY.date}_day`]: String(Number(date[3])),
        }),
    [ENTRY.time]: time,
    ...(clock === null
      ? {}
      : {
          [`${ENTRY.time}_hour`]: String(Number(clock[1])),
          [`${ENTRY.time}_minute`]: String(Number(clock[2])),
        }),
    [ENTRY.receive]: RECEIVE_LABEL[input.receiveMethod],
    [ENTRY.area]: area,
    [ENTRY.address]: address,
    [ENTRY.items]: formatLines(input.lines),
    [ENTRY.notes]: notes,
    [ENTRY.subtotal]: formatZarFromCents(input.subtotalCents),
    [ENTRY.deliveryFee]: formatZarFromCents(input.deliveryFeeCents),
    [ENTRY.total]: formatZarFromCents(input.totalCents),
    [ENTRY.payment]: PAYMENT_LABEL[input.paymentChoice],
    [ENTRY.reference]: input.paymentReference,
    [ENTRY.status]: input.paymentChoice === "pending_review" ? "awaiting_review" : "pending_payment",
    fvv: "1",
    pageHistory: "0",
  };
}

export function postOrderFormInBrowser(fields: Record<string, string>): void {
  const frameName = "baked-bites-order-form";
  let frame = document.getElementById(frameName);
  if (!(frame instanceof HTMLIFrameElement)) {
    const created = document.createElement("iframe");
    created.id = frameName;
    created.name = frameName;
    created.hidden = true;
    document.body.appendChild(created);
    frame = created;
  }

  const form = document.createElement("form");
  form.method = "POST";
  form.action = `${orderFormUrl()}/formResponse`;
  form.target = frameName;
  form.acceptCharset = "UTF-8";
  for (const [key, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
  form.remove();
}
