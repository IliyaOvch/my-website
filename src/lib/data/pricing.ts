import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { STARTER_PRICING } from "./starter-content";
import type { Tables } from "@/types/database";
import { TAGS } from "./tags";

export type PricingFeature = Tables<"pricing_features">;

export async function getPublishedPricing(): Promise<PricingFeature[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.pricing);
  if (!isSupabaseConfigured()) return STARTER_PRICING;

  const { data, error } = await createPublicClient()
    .from("pricing_features")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(`Could not load pricing: ${error.message}`);
  return data;
}
