"use server";

import { submitToGoogleForm } from "@/lib/google-forms-submission";

export async function submitOrderToGoogleForms(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  const formUrl = process.env.GOOGLE_FORM_ORDER_URL;
  if (!formUrl || formUrl.length === 0) {
    return { success: false, error: "Order form is not configured." };
  }

  const fields: Record<string, string> = {};
  formData.forEach((value, key) => {
    if (typeof value === "string") {
      fields[key] = value;
    }
  });

  return submitToGoogleForm(formUrl, fields);
}
