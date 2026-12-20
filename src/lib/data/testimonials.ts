import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/types/database";
import { TAGS } from "./tags";

export type Testimonial = Tables<"testimonials">;

/** Only real, admin-published testimonials. Returns [] until you add one. */
export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.testimonials);
  if (!isSupabaseConfigured()) return [];

  const { data, error } = await createPublicClient()
    .from("testimonials")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load testimonials: ${error.message}`);
  return data;
}
