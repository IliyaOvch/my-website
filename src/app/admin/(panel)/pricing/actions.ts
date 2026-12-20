"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data/tags";

export type PricingRowState = { ok?: boolean; error?: string; savedAt?: number };

const schema = z
  .object({
    name: z.string().trim().min(1, "Add a name.").max(80),
    description: z.string().trim().max(240).transform((v) => v || null),
    price_min: z.coerce.number({ error: "Min must be a number." }).int("Use whole dollars.").min(0, "Min can't be negative."),
    price_max: z.coerce.number({ error: "Max must be a number." }).int("Use whole dollars.").min(0),
    sort_order: z.coerce.number().int(),
    is_published: z.boolean(),
  })
  .refine((v) => v.price_max >= v.price_min, { message: "Max must be at least the min.", path: ["price_max"] });

function parse(formData: FormData) {
  return schema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price_min: formData.get("price_min"),
    price_max: formData.get("price_max"),
    sort_order: formData.get("sort_order") || 0,
    is_published: formData.get("is_published") === "on",
  });
}

/** Saving a row means you've set a real price, so the TODO flag is cleared. */
export async function savePricing(_prev: PricingRowState, formData: FormData): Promise<PricingRowState> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = parse(formData);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const values = { ...parsed.data, is_placeholder: false };
  const { error } = id
    ? await supabase.from("pricing_features").update(values).eq("id", id)
    : await supabase.from("pricing_features").insert(values);
  if (error) return { error: `Couldn't save: ${error.message}` };

  updateTag(TAGS.pricing);
  return { ok: true, savedAt: Date.now() };
}

export async function deletePricing(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("pricing_features").delete().eq("id", String(formData.get("id")));
  if (error) throw new Error(`Couldn't delete: ${error.message}`);
  updateTag(TAGS.pricing);
}
