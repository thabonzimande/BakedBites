"use server";

import {
  createCheckoutOrder,
  type CreateCheckoutPayload,
} from "@/lib/orders/create-checkout";

export async function createCheckoutAction(
  payload: CreateCheckoutPayload
): Promise<{
  success: boolean;
  redirectUrl?: string;
  publicToken?: string;
  paymentReference?: string;
  error?: string;
}> {
  return createCheckoutOrder(payload);
}
