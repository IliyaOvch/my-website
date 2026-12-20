import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { site } from "@/config/site";
import { getPublishedProjects } from "@/lib/data/projects";
import { TAGS } from "@/lib/data/tags";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.projects);

  const base = site.url.replace(/\/$/, "");
  const projects = await getPublishedProjects();
  const pages: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/work`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${base}/start`, changeFrequency: "yearly", priority: 0.9 },
    { url: `${base}/privacy`, changeFrequency: "yearly", priority: 0.2 },
  ];
  return [
    ...pages,
    ...projects.map((p) => ({
      url: `${base}/work/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
