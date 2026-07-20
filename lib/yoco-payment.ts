/**
 * Yoco Online Checkout API — server-initiated sessions.
 * https://payments.yoco.com/api/checkouts
 */

export interface CreateYocoCheckoutParams {
  amountCents: number;
  successUrl: string;
  cancelUrl: string;
  failureUrl: string;
  externalId: string;
  metadata: Record<string, string>;
  idempotencyKey: string;
}

export interface YocoCheckoutSession {
  id: string;
  redirectUrl: string;
  status: string;
  amount: number;
  currency: string;
}

function getYocoSecretKey(): string {
  const key = process.env.YOCO_SECRET_KEY;
  if (!key || key.length === 0) {
    throw new Error("YOCO_SECRET_KEY is not configured");
  }
  return key;
}

export function generateOrderReference(): string {
  const timestamp = Date.now().toString(36);
  const random = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  return `BB-${timestamp}-${random}`;
}

export function generatePublicToken(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

export async function createYocoCheckout(
  params: CreateYocoCheckoutParams
): Promise<YocoCheckoutSession> {
  if (params.amountCents < 200) {
    throw new Error("Yoco minimum charge is R2.00 (200 cents)");
  }

  const response = await fetch("https://payments.yoco.com/api/checkouts", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getYocoSecretKey()}`,
      "Content-Type": "application/json",
      "Idempotency-Key": params.idempotencyKey,
    },
    body: JSON.stringify({
      amount: params.amountCents,
      currency: "ZAR",
      successUrl: params.successUrl,
      cancelUrl: params.cancelUrl,
      failureUrl: params.failureUrl,
      externalId: params.externalId,
      metadata: params.metadata,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Yoco checkout failed (${response.status}): ${body}`);
  }

  const data = (await response.json()) as Record<string, unknown>;
  const id = typeof data.id === "string" ? data.id : "";
  const redirectUrl =
    typeof data.redirectUrl === "string" ? data.redirectUrl : "";
  const status = typeof data.status === "string" ? data.status : "";
  const amount = typeof data.amount === "number" ? data.amount : 0;
  const currency = typeof data.currency === "string" ? data.currency : "ZAR";

  if (id.length === 0 || redirectUrl.length === 0) {
    throw new Error("Yoco checkout response missing id or redirectUrl");
  }

  return { id, redirectUrl, status, amount, currency };
}

/**
 * Verify Standard Webhooks signature (Yoco).
 * Headers: webhook-id, webhook-timestamp, webhook-signature
 */
export function verifyYocoWebhookSignature(params: {
  payload: string;
  webhookId: string;
  webhookTimestamp: string;
  webhookSignature: string;
  secret: string;
}): boolean {
  const { payload, webhookId, webhookTimestamp, webhookSignature, secret } =
    params;

  if (
    webhookId.length === 0 ||
    webhookTimestamp.length === 0 ||
    webhookSignature.length === 0 ||
    secret.length === 0
  ) {
    throw new Error("Missing webhook signature headers or secret");
  }

  const timestampSeconds = Number.parseInt(webhookTimestamp, 10);
  if (Number.isNaN(timestampSeconds)) {
    throw new Error("Invalid webhook timestamp");
  }

  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestampSeconds) > 300) {
    throw new Error("Webhook timestamp outside tolerance window");
  }

  const signedContent = `${webhookId}.${webhookTimestamp}.${payload}`;
  const secretBytes = decodeWebhookSecret(secret);

  // Node crypto HMAC-SHA256 — sync import avoided; use Web Crypto via node:crypto
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const cryptoNode = require("crypto") as typeof import("crypto");
  const expected = cryptoNode
    .createHmac("sha256", secretBytes)
    .update(signedContent)
    .digest("base64");

  const signatures = webhookSignature.split(" ").map((part) => {
    const [, value] = part.split(",");
    return value ?? part.replace(/^v1,/, "").replace(/^v1=/, "");
  });

  // Also accept "v1,<base64>" style
  const candidates = webhookSignature.split(" ").flatMap((part) => {
    if (part.startsWith("v1,")) {
      return [part.slice(3)];
    }
    if (part.startsWith("v1=")) {
      return [part.slice(3)];
    }
    const pieces = part.split(",");
    return pieces.length > 1 ? [pieces[1]] : [part];
  });

  return candidates.some((sig) => {
    try {
      const a = Buffer.from(sig);
      const b = Buffer.from(expected);
      if (a.length !== b.length) {
        return false;
      }
      return cryptoNode.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }) || signatures.some((sig) => sig === expected);
}

function decodeWebhookSecret(secret: string): Buffer {
  const raw = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  try {
    return Buffer.from(raw, "base64");
  } catch {
    throw new Error("Invalid YOCO_WEBHOOK_SECRET encoding");
  }
}

/** @deprecated Use createYocoCheckout from server actions */
export function createYocoPaymentUrl(
  amountInCents: number,
  reference: string,
  _customerName: string,
  _productName: string,
  _quantity: number
): string {
  void amountInCents;
  void reference;
  throw new Error(
    "createYocoPaymentUrl is deprecated — use server createCheckout action"
  );
}
