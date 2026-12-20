"use server";

import { checkBotId } from "botid/server";
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { site } from "@/config/site";
import { STARTER_PRICING } from "@/lib/data/starter-content";
import { isEmailConfigured, sendInquiryEmail } from "@/lib/email/send-inquiry";
import { clientIp, hashIp, isRateLimited, isRateLimitedInMemory } from "@/lib/rate-limit";
import { createServiceClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { inquirySchema, toFieldErrors, type Inquiry, type SubmitResult } from "@/lib/validation/inquiry";

/**
 * Handles a "Request a website" submission:
 * honeypot → BotID (on Vercel) → zod → rate limit → insert (service role) → email (best effort).
 * The lead is saved BEFORE the email is attempted, so an email failure never loses it.
 *
 * Starter mode (no Supabase yet): the email IS the record, so it is sent before replying
 * and the visitor sees an error if it fails. With no Resend either, the form is closed.
 */
export async function submitInquiry(input: unknown, honeypot: string): Promise<SubmitResult> {
  // 1. Honeypot: real people never see or fill this field. Pretend it worked; save nothing.
  if (honeypot.trim() !== "") return { ok: true };

  // 2. BotID only runs on Vercel (it needs Vercel's request context).
  if (process.env.VERCEL) {
    const verdict = await checkBotId();
    if (verdict.isBot) return { ok: false, formError: "We couldn't verify your request. Please email us instead." };
  }

  // 3. Validate everything again on the server (same schema as the form).
  const parsed = inquirySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, fieldErrors: toFieldErrors(parsed.error), formError: "Some answers need a fix. Check the highlighted fields." };
  }
  const data = parsed.data;

  if (!isSupabaseConfigured()) return submitWithoutDatabase(data);

  // 4. Rate limit: max 3 requests per IP per hour.
  const ipHash = hashIp(await clientIp());
  if (await isRateLimited(ipHash)) {
    return {
      ok: false,
      formError: "You've sent several requests in the last hour. Please try again later, or email us directly.",
    };
  }

  const db = createServiceClient();

  // 5. Recompute the estimate from the database. Never trust prices sent by the browser.
  const { data: chosen, error: featErr } = data.features.length
    ? await db.from("pricing_features").select("id, name, price_min, price_max, sort_order").in("id", data.features).eq("is_published", true)
    : { data: [], error: null };
  if (featErr) {
    console.error("[inquiry] could not load features:", featErr.message);
    return { ok: false, formError: "Something went wrong on our side. Please try again in a minute." };
  }
  const features = [...(chosen ?? [])].sort((a, b) => a.sort_order - b.sort_order);
  const estimatedMin = features.reduce((s, f) => s + f.price_min, 0);
  const estimatedMax = features.reduce((s, f) => s + f.price_max, 0);

  // 6. Save the lead.
  const { data: row, error: insertErr } = await db
    .from("inquiries")
    .insert({
      name: data.name,
      email: data.email,
      site_type: data.siteType,
      features: features.map((f) => f.name),
      budget_range: data.budget,
      timeline: data.timeline,
      reference_links: data.referenceLinks,
      details: data.details,
      estimated_min: features.length ? estimatedMin : null,
      estimated_max: features.length ? estimatedMax : null,
      ip_hash: ipHash,
    })
    .select("id")
    .single();
  if (insertErr || !row) {
    console.error("[inquiry] insert failed:", insertErr?.message);
    return { ok: false, formError: "We couldn't save your request. Please try again, or email us directly." };
  }

  // 7. Email notification AFTER the response is sent. Failures are logged, never shown to the visitor.
  after(async () => {
    const result = await sendInquiryEmail({
      id: row.id,
      name: data.name,
      email: data.email,
      siteType: data.siteType,
      features: features.map((f) => f.name),
      budget: data.budget,
      timeline: data.timeline,
      referenceLinks: data.referenceLinks,
      details: data.details,
      estimatedMin,
      estimatedMax,
    });
    if (!result.ok) console.error(`[inquiry] email failed for ${row.id}: ${result.error}`);
  });

  return { ok: true };
}

/** Starter mode: no database, so the email is the only copy of the request. */
async function submitWithoutDatabase(data: Inquiry): Promise<SubmitResult> {
  const emailUs = `Please email us at ${site.email} instead.`;
  if (!isEmailConfigured()) {
    return { ok: false, formError: `Online requests aren't switched on yet. ${emailUs}` };
  }
  if (isRateLimitedInMemory(await clientIp())) {
    return { ok: false, formError: "You've sent several requests in the last hour. Please try again later, or email us directly." };
  }

  const features = STARTER_PRICING.filter((f) => data.features.includes(f.id));
  const id = randomUUID();
  const result = await sendInquiryEmail({
    id,
    name: data.name,
    email: data.email,
    siteType: data.siteType,
    features: features.map((f) => f.name),
    budget: data.budget,
    timeline: data.timeline,
    referenceLinks: data.referenceLinks,
    details: data.details,
    estimatedMin: features.reduce((s, f) => s + f.price_min, 0),
    estimatedMax: features.reduce((s, f) => s + f.price_max, 0),
  });
  if (!result.ok) {
    console.error(`[inquiry] starter-mode email failed for ${id}: ${result.error}`);
    return { ok: false, formError: `We couldn't send your request. ${emailUs}` };
  }
  return { ok: true };
}
