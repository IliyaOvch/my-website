import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/types/database";
import { TAGS } from "./tags";

export type PricingFeature = Tables<"pricing_features">;

export async function getPublishedPricing(): Promise<PricingFeature[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.pricing);

  const { data, error } = await createPublicClient()
    .from("pricing_features")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true });
  if (error) throw new Error(`Could not load pricing: ${error.message}`);
  return data;
}
