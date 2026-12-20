"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { TAGS } from "@/lib/data/tags";

export type TestimonialState = { error?: string; fieldErrors?: Record<string, string> };

const schema = z.object({
  quote: z.string().trim().min(1, "Add the quote.").max(600, "Keep it under 600 characters."),
  name: z.string().trim().min(1, "Add the person's name.").max(100),
  project_label: z.string().trim().max(120).transform((v) => v || null),
  rating: z.coerce.number().int().min(1, "Rating is 1 to 5.").max(5, "Rating is 1 to 5."),
  is_published: z.boolean(),
  sort_order: z.coerce.number().int(),
});

export async function saveTestimonial(_prev: TestimonialState, formData: FormData): Promise<TestimonialState> {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = schema.safeParse({
    quote: formData.get("quote"),
    name: formData.get("name"),
    project_label: formData.get("project_label") ?? "",
    rating: formData.get("rating"),
    is_published: formData.get("is_published") === "on",
    sort_order: formData.get("sort_order") || 0,
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const i of parsed.error.issues) fieldErrors[String(i.path[0])] ??= i.message;
    return { error: "Some fields need a fix.", fieldErrors };
  }
  const { error } = id
    ? await supabase.from("testimonials").update(parsed.data).eq("id", id)
    : await supabase.from("testimonials").insert(parsed.data);
  if (error) return { error: `Couldn't save: ${error.message}` };

  updateTag(TAGS.testimonials);
  redirect("/admin/testimonials?saved=1");
}

export async function deleteTestimonial(formData: FormData) {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("testimonials").delete().eq("id", String(formData.get("id")));
  if (error) throw new Error(`Couldn't delete: ${error.message}`);
  updateTag(TAGS.testimonials);
  redirect("/admin/testimonials?deleted=1");
}
