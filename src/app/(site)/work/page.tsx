import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Icon } from "@/components/ui/Icon";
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
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2" data-testid="work-grid">
          {shown.map((p, i) => (
            <ProjectCard key={p.id} project={p} headingLevel="h2" priority={i < 3} />
          ))}
        </div>
      ) : (
        <div className="card mx-auto mt-12 max-w-xl p-8 text-center sm:p-10" data-testid="work-empty">
          <p className="font-medium text-fg">No {active ? categoryLabel(active).toLowerCase() : ""} projects to show yet.</p>
          <p className="mt-2 text-sm text-muted">Want yours to be the first? Tell us what you need and get an estimate in two minutes.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link href="/start" className="btn btn-gold">
              Start a project <Icon name="arrowRight" size={16} />
            </Link>
            <Link href="/work" className="btn btn-ghost" scroll={false}>
              See all work
            </Link>
          </div>
        </div>
      )}
    </>
  );
}

function GridSkeleton() {
  return (
    <div className="mt-[5.25rem] grid gap-x-8 gap-y-14 sm:grid-cols-2" aria-hidden="true">
      {Array.from({ length: 4 }, (_, i) => (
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
