import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { STARTER_PROJECTS } from "./starter-content";
import type { Tables } from "@/types/database";
import { TAGS } from "./tags";

export type Project = Tables<"projects">;

/** All published projects in the admin-defined order. */
export async function getPublishedProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);
  if (!isSupabaseConfigured()) return STARTER_PROJECTS;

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
  if (!isSupabaseConfigured()) return STARTER_PROJECTS.slice(0, limit);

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
  if (!isSupabaseConfigured()) return STARTER_PROJECTS.find((p) => p.slug === slug) ?? null;

  const { data, error } = await createPublicClient()
    .from("projects")
    .select("*")
    .eq("is_published", true)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Could not load project "${slug}": ${error.message}`);
  return data;
}
