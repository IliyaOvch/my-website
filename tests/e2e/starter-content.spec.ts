import { expect, test } from "@playwright/test";
import { STARTER_PRICING, STARTER_PROJECTS } from "../../src/lib/data/starter-content";
import { service } from "./helpers";

// Starter mode (no Supabase) shows src/lib/data/starter-content.ts. It must say exactly
// what supabase/seed.sql puts in the database, so switching to Supabase changes nothing visible.
test("starter content matches seed.sql", async () => {
  const db = service();
  const { data: projects } = await db
    .from("projects")
    .select("slug, title, category, client_type, summary, problem, solution, results, features, stack, live_url, cover_image, gallery, is_sample, sort_order")
    .eq("is_sample", true)
    .order("sort_order");
  const { data: pricing } = await db
    .from("pricing_features")
    .select("name, description, price_min, price_max, sort_order, is_placeholder")
    .order("sort_order");

  const pick = <T extends object>(rows: T[], keys: (keyof T)[]) =>
    rows.map((r) => Object.fromEntries(keys.map((k) => [k, r[k]])));

  expect(projects).toEqual(
    pick(STARTER_PROJECTS, ["slug", "title", "category", "client_type", "summary", "problem", "solution", "results", "features", "stack", "live_url", "cover_image", "gallery", "is_sample", "sort_order"]),
  );
  // Ignore rows other tests may have edited by comparing only seeded placeholder rows.
  expect(pricing?.filter((p) => p.is_placeholder)).toEqual(
    pick(STARTER_PRICING, ["name", "description", "price_min", "price_max", "sort_order", "is_placeholder"]),
  );
});
