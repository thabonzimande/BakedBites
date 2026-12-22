import { formatZarFromCents } from "@/lib/types/commerce";
import type { GoogleFormOrderInput } from "@/lib/orders/google-form-order";
import {
  getBusinessInbox,
  sendHtmlEmail,
  type EmailSendResult,
} from "@/lib/email/email-sender";

const BRAND_PINK = "#c21a6b";
const BRAND_INK = "#3a0e24";
const BRAND_CREAM = "#fdf3ef";
const BUSINESS_PHONE = "060 246 0012";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function row(label: string, valueHtml: string): string {
  return `<tr style="border-bottom:1px solid #f3d6e2;">
    <td style="padding:8px 12px;color:#8a6a78;width:130px;vertical-align:top;">${escapeHtml(label)}</td>
    <td style="padding:8px 12px;color:${BRAND_INK};">${valueHtml}</td>
  </tr>`;
}

function textRow(label: string, value: string): string {
  return row(label, escapeHtml(value.trim().length > 0 ? value : "Not provided"));
}

function itemsHtml(input: GoogleFormOrderInput): string {
  return input.lines
    .map(
      (line) =>
        `${escapeHtml(line.name)} × ${line.quantity} — ${formatZarFromCents(line.unitPriceCents * line.quantity)}`
    )
    .join("<br>");
}

function preferredWhen(input: GoogleFormOrderInput): string {
  return `${input.preferredDate} at ${input.preferredTime}`;
}

function summaryTable(input: GoogleFormOrderInput): string {
  return `<table style="width:100%;border-collapse:collapse;background:${BRAND_CREAM};font-size:14px;">
    ${textRow("Reference", input.paymentReference)}
    ${row("Items", itemsHtml(input))}
    ${textRow("Total", formatZarFromCents(input.totalCents))}
    ${textRow("Collection", "Pickup")}
    ${textRow("Preferred", preferredWhen(input))}
    ${input.notes.trim().length > 0 ? textRow("Notes", input.notes) : ""}
  </table>`;
}

function buildCustomerHtml(input: GoogleFormOrderInput): string {
  const firstName = input.customerName.trim().split(/\s+/)[0] || "there";
  return `<div style="font-family:Segoe UI,Tahoma,sans-serif;max-width:560px;margin:0 auto;color:${BRAND_INK};">
    <div style="background:${BRAND_PINK};color:#fff;padding:24px;border-radius:12px 12px 0 0;">
      <p style="margin:0;font-size:13px;letter-spacing:1px;text-transform:uppercase;">Baked Bites</p>
      <h1 style="margin:8px 0 0;font-size:24px;">We've received your order!</h1>
    </div>
    <div style="padding:24px;border:1px solid #f3d6e2;border-top:none;border-radius:0 0 12px 12px;">
      <p>Hi ${escapeHtml(firstName)},</p>
      <p>Thank you for your order. Yolanda has received it and will review it shortly.</p>
      <p style="background:#fff4d6;padding:10px 12px;border-radius:8px;font-weight:600;">
        Order received — awaiting review. Please don't pay yet.
      </p>
      <h2 style="font-size:16px;margin:24px 0 8px;">What happens next</h2>
      <ol style="padding-left:20px;line-height:1.6;">
        <li>Yolanda confirms she can take your order.</li>
        <li>You receive a payment link by email or WhatsApp.</li>
        <li>Once paid, your order is locked in and ready for pickup on the agreed date.</li>
      </ol>
      <h2 style="font-size:16px;margin:24px 0 8px;">Order summary</h2>
      ${summaryTable(input)}
      <p style="margin-top:24px;">If you need to change anything, just reply to this email.</p>
      <p>With love,<br>Yolanda · Baked Bites<br>${BUSINESS_PHONE} · ${escapeHtml(getBusinessInbox())}</p>
    </div>
  </div>`;
}

function buildBusinessHtml(input: GoogleFormOrderInput): string {
  return `<div style="font-family:Segoe UI,Tahoma,sans-serif;max-width:560px;margin:0 auto;color:${BRAND_INK};">
    <h2 style="margin:0 0 16px;">New Order Received</h2>
    <table style="width:100%;border-collapse:collapse;background:${BRAND_CREAM};font-size:14px;">
      ${textRow("Reference", input.paymentReference)}
      ${row("Items", itemsHtml(input))}
      ${textRow("Total", formatZarFromCents(input.totalCents))}
      ${textRow("Customer", input.customerName)}
      ${textRow("Email", input.email)}
      ${textRow("Phone", input.phone)}
      ${textRow("Collection", "Pickup")}
      ${textRow("Preferred", preferredWhen(input))}
      ${input.notes.trim().length > 0 ? textRow("Notes", input.notes) : ""}
    </table>
    <p style="margin-top:16px;">Reply to this email to contact the customer, and send them the payment link once you've confirmed.</p>
  </div>`;
}

export async function sendOrderReceivedEmails(
  input: GoogleFormOrderInput
): Promise<EmailSendResult> {
  const businessInbox = getBusinessInbox();
  const customerEmail = input.email.trim();
  const total = formatZarFromCents(input.totalCents);

  const businessResult = await sendHtmlEmail({
    to: businessInbox,
    replyTo: customerEmail || businessInbox,
    subject: `New Order: ${input.paymentReference} — ${total}`,
    html: buildBusinessHtml(input),
  });

  const customerResult: EmailSendResult =
    customerEmail.length > 0
      ? await sendHtmlEmail({
          to: customerEmail,
          replyTo: businessInbox,
          subject: `We've received your order — ${input.paymentReference}`,
          html: buildCustomerHtml(input),
        })
      : { success: false, message: "Customer email skipped: no address" };

  return {
    success: businessResult.success && customerResult.success,
    message: `Shop: ${businessResult.message}. Customer: ${customerResult.message}`,
  };
}
