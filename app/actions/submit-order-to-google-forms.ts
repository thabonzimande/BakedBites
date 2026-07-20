"use server";

import { submitToGoogleForm } from "@/lib/google-forms-submission";

function isLegacyFormsEnabled(): boolean {
  return process.env.ENABLE_LEGACY_FORMS === "true";
}

/**
 * @deprecated Prefer createCheckoutAction. Kept behind ENABLE_LEGACY_FORMS.
 */
export async function submitOrderToGoogleForms(
  formData: FormData
): Promise<{ success: boolean; error?: string }> {
  if (!isLegacyFormsEnabled()) {
    return {
      success: false,
      error: "Legacy Google Forms ordering is disabled. Use checkout instead.",
    };
  }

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
