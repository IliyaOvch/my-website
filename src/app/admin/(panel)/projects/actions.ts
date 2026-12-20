"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { CATEGORIES } from "@/lib/categories";
import { TAGS } from "@/lib/data/tags";

export type ProjectFormState = { error?: string; fieldErrors?: Record<string, string> };

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
const csv = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
const optional = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return s === "" ? null : s;
};

const imagePath = z
  .string()
  .refine((v) => v.startsWith("/") || /^https?:\/\//.test(v), "Must be an uploaded image URL or a /path.");

const projectSchema = z.object({
  title: z.string().trim().min(1, "Add a title.").max(120),
  slug: z
    .string()
    .trim()
    .min(1, "Add a URL slug.")
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single dashes."),
  category: z.enum(CATEGORIES.map((c) => c.value) as [string, ...string[]], { error: "Choose a category." }),
  client_type: z.string().max(120).nullable(),
  summary: z.string().trim().min(1, "Add a one-line summary.").max(240, "Keep the summary under 240 characters."),
  problem: z.string().max(4000).nullable(),
  solution: z.string().max(4000).nullable(),
  results: z.string().max(4000).nullable(),
  features: z.array(z.string().max(200)).max(30),
  stack: z.array(z.string().max(60)).max(20),
  live_url: z.url({ protocol: /^https?$/, error: "Use a full https:// address." }).nullable(),
  cover_image: imagePath.nullable(),
  gallery: z.array(imagePath).max(20),
  is_sample: z.boolean(),
  is_published: z.boolean(),
  sort_order: z.coerce.number().int().min(-100000).max(100000),
});

function parse(formData: FormData) {
  return projectSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    category: formData.get("category"),
    client_type: optional(formData.get("client_type")),
    summary: formData.get("summary"),
    problem: optional(formData.get("problem")),
    solution: optional(formData.get("solution")),
    results: optional(formData.get("results")),
    features: lines(formData.get("features")),
    stack: csv(formData.get("stack")),
    live_url: optional(formData.get("live_url")),
    cover_image: optional(formData.get("cover_image")),
    gallery: formData.getAll("gallery").map(String).filter(Boolean),
    is_sample: formData.get("is_sample") === "on",
    is_published: formData.get("is_published") === "on",
    sort_order: formData.get("sort_order") || 0,
  });
}

function fieldErrors(error: z.ZodError) {
  const out: Record<string, string> = {};
  for (const i of error.issues) {
    const k = String(i.path[0] ?? "form");
    if (!out[k]) out[k] = i.message;
  }
  return out;
}

export async function saveProject(_prev: ProjectFormState, formData: FormData): Promise<ProjectFormState> {
  const { supabase } = await requireAdmin();
  const id = optional(formData.get("id"));
  const parsed = parse(formData);
  if (!parsed.success) return { error: "Some fields need a fix.", fieldErrors: fieldErrors(parsed.error) };

  const { error } = id
    ? await supabase.from("projects").update(parsed.data).eq("id", id)
    : await supabase.from("projects").insert(parsed.data);

  if (error) {
    if (error.code === "23505") return { error: "That slug is already used.", fieldErrors: { slug: "Another project already uses this slug." } };
    console.error("[admin] save project:", error.message);
    return { error: `Couldn't save: ${error.message}` };
  }

  updateTag(TAGS.projects);
  redirect(`/admin/projects?saved=${encodeURIComponent(parsed.data.title)}`);
}

export async function deleteProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const { data: project } = await supabase.from("projects").select("cover_image, gallery").eq("id", id).maybeSingle();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(`Couldn't delete project: ${error.message}`);

  // Best effort: remove this project's uploaded images from storage.
  const marker = "/storage/v1/object/public/project-images/";
  const files = [project?.cover_image, ...(project?.gallery ?? [])]
    .filter((u): u is string => Boolean(u?.includes(marker)))
    .map((u) => decodeURIComponent(u.split(marker)[1]));
  if (files.length) await supabase.storage.from("project-images").remove(files);

  updateTag(TAGS.projects);
  redirect("/admin/projects?deleted=1");
}

/** Moves a project one place up or down, then renumbers everything 10, 20, 30… */
export async function moveProject(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const { data: all, error } = await supabase
    .from("projects")
    .select("id")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error || !all) throw new Error("Couldn't load projects.");

  const ids = all.map((p) => p.id);
  const i = ids.indexOf(id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= ids.length) return;
  [ids[i], ids[j]] = [ids[j], ids[i]];

  await Promise.all(ids.map((pid, idx) => supabase.from("projects").update({ sort_order: (idx + 1) * 10 }).eq("id", pid)));
  updateTag(TAGS.projects);
}

export async function togglePublished(formData: FormData) {
  const { supabase } = await requireAdmin();
  const id = String(formData.get("id"));
  const next = formData.get("next") === "true";
  const { error } = await supabase.from("projects").update({ is_published: next }).eq("id", id);
  if (error) throw new Error(`Couldn't update: ${error.message}`);
  updateTag(TAGS.projects);
}
