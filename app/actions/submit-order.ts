"use server";

import { sendOrderReceivedEmails } from "@/lib/email/order-received-emails";
import { submitToGoogleForm } from "@/lib/google-forms-submission";
import {
  buildGoogleFormFields,
  orderFormUrl,
  type GoogleFormOrderInput,
} from "@/lib/orders/google-form-order";

export async function submitOrderAction(
  input: GoogleFormOrderInput
): Promise<{ success: boolean; error?: string }> {
  const result = await submitToGoogleForm(orderFormUrl(), buildGoogleFormFields(input));
  if (!result.success) {
    console.error(
      `[order ${input.paymentReference}] Google Form rejected the order: ${result.error ?? "unknown error"}`
    );
    return result;
  }

  const emailResult = await sendOrderReceivedEmails(input);
  if (!emailResult.success) {
    console.warn(`[order ${input.paymentReference}] Order email failed: ${emailResult.message}`);
  }
  return result;
}
