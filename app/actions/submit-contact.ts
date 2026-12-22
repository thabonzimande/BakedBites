"use server";

import { submitToGoogleForm } from "@/lib/google-forms-submission";

const CONTACT_FORM_URL =
  "https://docs.google.com/forms/d/e/1FAIpQLSeM5Z_eZC5eNcEFlzS3c7J3yYLzZCL36dyHRg9nNSb2ntEWBg";

const ENTRY = {
  name: "entry.2005620554",
  email: "entry.1045781291",
  phone: "entry.1166974658",
  message: "entry.839337160",
} as const;

export interface ContactMessageInput {
  name: string;
  email: string;
  phone: string;
  message: string;
}

export async function submitContactAction(
  input: ContactMessageInput
): Promise<{ success: boolean; error?: string }> {
  const result = await submitToGoogleForm(CONTACT_FORM_URL, {
    [ENTRY.name]: input.name.trim(),
    [ENTRY.email]: input.email.trim(),
    [ENTRY.phone]: input.phone.trim(),
    [ENTRY.message]: input.message.trim(),
    fvv: "1",
    pageHistory: "0",
  });
  if (!result.success) {
    console.error(`[contact] Google Form rejected the message: ${result.error ?? "unknown error"}`);
  }
  return result;
}
