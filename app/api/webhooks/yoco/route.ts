import { NextRequest, NextResponse } from "next/server";
import { verifyYocoWebhookSignature } from "@/lib/yoco-payment";
import {
  confirmOrderPayment,
  getOrderItems,
  markOrderPaymentFailed,
} from "@/lib/orders/confirm-payment";
import { sendOrderPaidEmails } from "@/lib/email/order-emails";

export const runtime = "nodejs";

function getWebhookSecret(): string {
  const secret = process.env.YOCO_WEBHOOK_SECRET;
  if (!secret || secret.length === 0) {
    throw new Error("YOCO_WEBHOOK_SECRET is not configured");
  }
  return secret;
}

function extractPaymentReference(payload: Record<string, unknown>): string | null {
  const metadata = payload.metadata;
  if (metadata && typeof metadata === "object") {
    const meta = metadata as Record<string, unknown>;
    if (typeof meta.paymentReference === "string") {
      return meta.paymentReference;
    }
  }
  if (typeof payload.externalId === "string") {
    return payload.externalId;
  }
  const nested = payload.payload;
  if (nested && typeof nested === "object") {
    const inner = nested as Record<string, unknown>;
    if (typeof inner.externalId === "string") {
      return inner.externalId;
    }
    const innerMeta = inner.metadata;
    if (innerMeta && typeof innerMeta === "object") {
      const m = innerMeta as Record<string, unknown>;
      if (typeof m.paymentReference === "string") {
        return m.paymentReference;
      }
    }
  }
  return null;
}

function extractProviderPaymentId(
  payload: Record<string, unknown>
): string | null {
  if (typeof payload.paymentId === "string") {
    return payload.paymentId;
  }
  if (typeof payload.id === "string" && payload.id.startsWith("p_")) {
    return payload.id;
  }
  const nested = payload.payload;
  if (nested && typeof nested === "object") {
    const inner = nested as Record<string, unknown>;
    if (typeof inner.paymentId === "string") {
      return inner.paymentId;
    }
    if (typeof inner.id === "string" && inner.id.startsWith("p_")) {
      return inner.id;
    }
  }
  return null;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const payload = await request.text();
  const webhookId = request.headers.get("webhook-id") ?? "";
  const webhookTimestamp = request.headers.get("webhook-timestamp") ?? "";
  const webhookSignature = request.headers.get("webhook-signature") ?? "";

  try {
    const valid = verifyYocoWebhookSignature({
      payload,
      webhookId,
      webhookTimestamp,
      webhookSignature,
      secret: getWebhookSecret(),
    });
    if (!valid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Signature error";
    return NextResponse.json({ error: message }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = JSON.parse(payload) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventType =
    typeof body.type === "string"
      ? body.type
      : typeof body.eventType === "string"
        ? body.eventType
        : "";

  const paymentReference = extractPaymentReference(body);
  if (!paymentReference) {
    return NextResponse.json(
      { error: "Missing payment reference in webhook" },
      { status: 400 }
    );
  }

  if (
    eventType === "payment.failed" ||
    eventType === "checkout.failed" ||
    eventType.includes("failed")
  ) {
    await markOrderPaymentFailed(paymentReference);
    return NextResponse.json({ ok: true });
  }

  if (
    eventType.length > 0 &&
    !eventType.includes("succeeded") &&
    !eventType.includes("success") &&
    eventType !== "payment.succeeded"
  ) {
    return NextResponse.json({ ok: true, ignored: true });
  }

  const providerPaymentId = extractProviderPaymentId(body);

  try {
    const order = await confirmOrderPayment({
      paymentReference,
      providerPaymentId,
    });

    if (order.status === "paid" || order.paidAt) {
      try {
        const items = await getOrderItems(order.id);
        await sendOrderPaidEmails({ order, items });
      } catch (emailErr: unknown) {
        console.error("Order email failed", emailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Confirm failed";
    console.error("Yoco webhook confirm error", message);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
