import { Resend } from "resend";

const DEFAULT_FROM = "Baked Bites <onboarding@resend.dev>";
const DEFAULT_BUSINESS_INBOX = "bakedbitesbb@gmail.com";

export interface EmailSendResult {
  success: boolean;
  message: string;
}

export function getFromAddress(): string {
  return process.env.RESEND_FROM_EMAIL?.trim() || DEFAULT_FROM;
}

export function getBusinessInbox(): string {
  return process.env.RESEND_REPLY_TO?.trim() || DEFAULT_BUSINESS_INBOX;
}

export async function sendHtmlEmail(params: {
  to: string;
  subject: string;
  html: string;
  replyTo: string;
}): Promise<EmailSendResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { success: false, message: "RESEND_API_KEY is not set" };
  }

  const resend = new Resend(apiKey);
  const { error } = await resend.emails.send({
    from: getFromAddress(),
    to: params.to,
    replyTo: params.replyTo,
    subject: params.subject,
    html: params.html,
  });

  if (error) {
    return { success: false, message: `Resend error: ${error.message}` };
  }
  return { success: true, message: `Email sent to ${params.to}` };
}
