import "server-only";
import { Resend } from "resend";
import { inquiryEmail, type InquiryEmailData } from "./inquiry-email";

/** True when Resend can deliver new-request emails. */
export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.INQUIRY_NOTIFY_EMAIL);
}

/** Emails a new request to INQUIRY_NOTIFY_EMAIL, with reply-to set to the visitor. Never throws. */
export async function sendInquiryEmail(data: InquiryEmailData): Promise<{ ok: true } | { ok: false; error: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.INQUIRY_NOTIFY_EMAIL;
  const from = process.env.INQUIRY_FROM_EMAIL || "onboarding@resend.dev";
  if (!apiKey || !to) return { ok: false, error: "RESEND_API_KEY or INQUIRY_NOTIFY_EMAIL is not set" };
  try {
    const mail = inquiryEmail(data);
    const { error } = await new Resend(apiKey).emails.send({
      from,
      to: [to],
      replyTo: data.email,
      subject: mail.subject,
      html: mail.html,
      text: mail.text,
    });
    return error ? { ok: false, error: error.message } : { ok: true };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}
