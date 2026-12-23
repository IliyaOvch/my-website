import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { CategoryPill, SamplePill } from "@/components/ui/Pills";
import type { Project } from "@/lib/data/projects";

/** Cards only animate when a category filter was used, not on other navigations. */
const onFilter = (name: string) => ({ filter: name, default: "none" });

/** Portfolio card: the whole card is clickable via the title link's overlay. */
export function ProjectCard({
  project,
  headingLevel = "h3",
  priority = false,
}: {
  project: Project;
  headingLevel?: "h2" | "h3";
  priority?: boolean;
}) {
  const Heading = headingLevel;
  return (
    <ViewTransition enter={onFilter("card-in")} exit={onFilter("card-out")} update={onFilter("card-move")} default="none">
      <article className="group relative flex flex-col" data-glow-host>
        <ViewTransition name={`cover-${project.slug}`} share="morph" default="none">
          <div className="glow overflow-hidden rounded-card border border-line bg-card transition-colors duration-200 group-hover:border-line-strong">
            {project.cover_image ? (
              <Image
                src={project.cover_image}
                alt=""
                width={1600}
                height={1000}
                sizes="(min-width: 1280px) 600px, (min-width: 640px) 50vw, 100vw"
                className="zoom-img aspect-[16/10] w-full object-cover"
                priority={priority}
              />
            ) : (
              <div className="aspect-[16/10] w-full bg-tile" />
            )}
          </div>
        </ViewTransition>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <CategoryPill category={project.category} />
          {project.is_sample ? <SamplePill /> : null}
        </div>
        <Heading className="text-h3 mt-3">
          <Link
            href={`/work/${project.slug}`}
            className="after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-fg"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="mt-1 text-sm text-muted">{project.summary}</p>
        {project.stack.length ? (
          <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
            {project.stack.map((s) => (
              <li key={s} className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">
                {s}
              </li>
            ))}
          </ul>
        ) : null}
      </article>
    </ViewTransition>
  );
}
