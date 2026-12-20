import { CATEGORIES } from "@/lib/categories";
import { getPublishedProjects } from "@/lib/data/projects";
import { Header, type WorkCategory } from "./Header";

/** Server wrapper: gives the header's "Work" menu only the categories that have projects. */
export async function SiteHeader() {
  const projects = await getPublishedProjects();
  const categories: WorkCategory[] = CATEGORIES.map((c) => ({
    ...c,
    count: projects.filter((p) => p.category === c.value).length,
  })).filter((c) => c.count > 0);
  return <Header workCategories={categories} total={projects.length} />;
}
