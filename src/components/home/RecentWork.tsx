import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { ProjectCard } from "@/components/work/ProjectCard";
import type { Project } from "@/lib/data/projects";

export function RecentWork({ projects }: { projects: Project[] }) {
  return (
    <section id="recent-work" className="section-y border-b border-line bg-bg" aria-labelledby="recent-title">
      <div className="container-x">
        <div className="flex items-end justify-between gap-4 border-b border-line pb-4">
          <h2 id="recent-title" className="text-h2">
            Recent work
          </h2>
          <Link href="/work" className="hidden items-center gap-1.5 text-sm font-medium text-muted hover:text-fg sm:inline-flex">
            View all work <Icon name="arrowRight" size={16} />
          </Link>
        </div>
        {projects.length ? (
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {projects.slice(0, 3).map((p, i) => (
              // 3 cards fill the desktop row; on 2-column tablets the third would sit alone.
              <div key={p.id} className={i === 2 ? "sm:max-lg:hidden" : undefined}>
                <ProjectCard project={p} />
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-10 text-muted">New projects are on the way. Check back soon.</p>
        )}
        <div className="mt-12 text-center sm:hidden">
          <Link href="/work" className="btn btn-ghost">
            View all work
          </Link>
        </div>
      </div>
    </section>
  );
}
