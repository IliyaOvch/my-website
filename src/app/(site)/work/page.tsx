import type { Metadata } from "next";
import { Suspense } from "react";
import { PageIntro } from "@/components/ui/PageIntro";
import { CategoryFilter } from "@/components/work/CategoryFilter";
import { ProjectCard } from "@/components/work/ProjectCard";
import { categoryLabel, isCategory } from "@/lib/categories";
import { getPublishedProjects } from "@/lib/data/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Websites and web apps we've designed and built, from small business sites to portfolios and student projects.",
  alternates: { canonical: "/work" },
};

async function FilteredGrid({ searchParams }: { searchParams: PageProps<"/work">["searchParams"] }) {
  const { category } = await searchParams;
  const active = isCategory(category) ? category : null;
  const projects = await getPublishedProjects();
  const counts = projects.reduce<Record<string, number>>((acc, p) => {
    acc[p.category] = (acc[p.category] ?? 0) + 1;
    return acc;
  }, {});
  const shown = active ? projects.filter((p) => p.category === active) : projects;

  return (
    <>
      <CategoryFilter active={active} counts={counts} />
      <p className="sr-only" role="status" aria-live="polite">
        Showing {shown.length} {shown.length === 1 ? "project" : "projects"}
        {active ? ` in ${categoryLabel(active)}` : ""}.
      </p>
      {shown.length ? (
        <div className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" data-testid="work-grid">
          {shown.map((p, i) => (
            <ProjectCard key={p.id} project={p} headingLevel="h2" priority={i < 3} />
          ))}
        </div>
      ) : (
        <p className="mt-12 text-center text-muted">No projects in this category yet.</p>
      )}
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="mt-[5.25rem] grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 3 }, (_, i) => (
        <div key={i} className="aspect-[16/11] animate-pulse rounded-card bg-card motion-reduce:animate-none" />
      ))}
    </div>
  );
}

export default function WorkPage({ searchParams }: PageProps<"/work">) {
  return (
    <section className="section-y">
      <div className="container-x">
        <PageIntro title="Our work" accent="Built by hand, start to finish.">
          A selection of sites and apps we&apos;ve designed and built. Filter by type to find something like yours.
        </PageIntro>
        <div className="mt-10">
          <Suspense fallback={<GridSkeleton />}>
            <FilteredGrid searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
