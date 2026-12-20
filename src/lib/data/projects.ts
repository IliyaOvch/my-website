import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type { Tables } from "@/types/database";
import { TAGS } from "./tags";

export type Project = Tables<"projects">;

/** All published projects in the admin-defined order. */
export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load projects: ${error.message}`);
  return data;
}

/** Newest published projects first. */
export async function getRecentProjects(limit = 6): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .order("sort_order", { ascending: true })
    .limit(limit);
  if (error) throw new Error(`Could not load recent projects: ${error.message}`);
  return data;
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load project "${slug}": ${error.message}`);
  return data;
}
