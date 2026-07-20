import { Resend } from "resend";
import { formatZarFromCents, type OrderRecord } from "@/lib/types/commerce";

interface OrderEmailItem {
  productNameSnapshot: string;
  unitPriceCents: number;
  quantity: number;
}

function getResendClient(): Resend {
  const key = process.env.RESEND_API_KEY;
  if (!key || key.length === 0) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(key);
}

function getFromAddress(): string {
  const from = process.env.ORDER_EMAIL_FROM;
  if (!from || from.length === 0) {
    throw new Error("ORDER_EMAIL_FROM is not configured");
  }
  return from;
}

function getNotifyEmail(): string {
  const email = process.env.ORDER_NOTIFY_EMAIL;
  if (!email || email.length === 0) {
    throw new Error("ORDER_NOTIFY_EMAIL is not configured");
  }
  return email;
}

function buildItemsHtml(items: OrderEmailItem[]): string {
  return items
    .map((item) => {
      const line = item.unitPriceCents * item.quantity;
      return `<li>${item.productNameSnapshot} × ${item.quantity} — ${formatZarFromCents(line)}</li>`;
    })
    .join("");
}

export async function sendOrderPaidEmails(params: {
  order: OrderRecord;
  items: OrderEmailItem[];
}): Promise<void> {
  const resend = getResendClient();
  const from = getFromAddress();
  const notify = getNotifyEmail();
  const origin = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const confirmUrl = `${origin.replace(/\/$/, "")}/order/${params.order.publicToken}`;

  const itemsHtml = buildItemsHtml(params.items);
  const total = formatZarFromCents(params.order.totalCents);

  const customerHtml = `
    <h1>Order confirmed — Baked Bites</h1>
    <p>Hi ${params.order.customerName},</p>
    <p>We've received your payment. Reference: <strong>${params.order.paymentReference}</strong></p>
    <ul>${itemsHtml}</ul>
    <p>Total: <strong>${total}</strong></p>
    <p><a href="${confirmUrl}">View your order</a></p>
  `;

  const bakerHtml = `
    <h1>New paid order</h1>
    <p>${params.order.customerName} · ${params.order.email} · ${params.order.phone}</p>
    <p>Fulfillment: ${params.order.fulfillmentType}</p>
    <p>Address: ${params.order.deliveryAddress ?? "Collection"}</p>
    <p>Preferred: ${params.order.preferredFulfillmentAt ?? "—"}</p>
    <p>Notes: ${params.order.notes || "—"}</p>
    <ul>${itemsHtml}</ul>
    <p>Total: <strong>${total}</strong></p>
    <p>Ref: ${params.order.paymentReference}</p>
  `;

  const customerResult = await resend.emails.send({
    from,
    to: params.order.email,
    subject: `Baked Bites order ${params.order.paymentReference}`,
    html: customerHtml,
  });

  if (customerResult.error) {
    throw new Error(`Customer email failed: ${customerResult.error.message}`);
  }

  const notifyResult = await resend.emails.send({
    from,
    to: notify,
    subject: `New order ${params.order.paymentReference}`,
    html: bakerHtml,
  });

  if (notifyResult.error) {
    throw new Error(`Notify email failed: ${notifyResult.error.message}`);
  }
}
