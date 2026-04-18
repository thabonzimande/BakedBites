function generateRandomChars(length: number): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export function generateOrderReference(): string {
  const timestamp = Date.now().toString(36);
  const random = generateRandomChars(4);
  return `BB-${timestamp}-${random}`;
}

export function createYocoPaymentUrl(
  amountInCents: number,
  reference: string,
  customerName: string,
  productName: string,
  quantity: number
): string {
  const amountInRands = amountInCents / 100;
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://bakedbites.co.za";

  const nameFragment = customerName.replace(/\s+/g, "").slice(0, 8);
  const productFragment = productName.replace(/\s+/g, "").slice(0, 8);
  const timestamp = Date.now().toString(36);
  const random = generateRandomChars(4);
  const fullReference = `BB_${timestamp}_${random}_${nameFragment}_${productFragment}`;

  const successUrl = new URL(`${origin}/payment-success`);
  successUrl.searchParams.set("reference", fullReference);
  successUrl.searchParams.set("amount", amountInCents.toString());
  successUrl.searchParams.set("customerName", customerName);
  successUrl.searchParams.set("productName", productName);
  successUrl.searchParams.set("quantity", quantity.toString());

  const payUrl = new URL("https://pay.yoco.com/PLACEHOLDER-SLUG");
  payUrl.searchParams.set("amount", amountInRands.toFixed(2));
  payUrl.searchParams.set("reference", reference);
  payUrl.searchParams.set("redirectOnPaymentSuccess", successUrl.toString());

  return payUrl.toString();
}
