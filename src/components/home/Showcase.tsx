import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { SamplePill } from "@/components/ui/Pills";
import type { Project } from "@/lib/data/projects";

/** One featured project in a large card, with what the client got and the main CTA. */
export function Showcase({ project }: { project: Project }) {
  return (
    <section className="force-dark section-y border-b border-line bg-bg-hero" aria-labelledby="showcase-title">
      <div className="container-x grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <Link href={`/work/${project.slug}`} className="group relative block overflow-hidden rounded-card border border-line" tabIndex={-1} aria-hidden="true">
          {project.cover_image ? (
            <Image
              src={project.cover_image}
              alt=""
              width={1600}
              height={1000}
              sizes="(min-width: 1024px) 600px, 100vw"
              className="zoom-img aspect-[16/10] w-full object-cover"
            />
          ) : null}
          {project.is_sample ? <SamplePill className="absolute top-3 right-3 bg-black/60 backdrop-blur" /> : null}
        </Link>

        <div data-scroll-fade>
          <p className="text-eyebrow text-muted">Featured build · {project.title}</p>
          <h2 id="showcase-title" className="text-h2 mt-3 text-fg">
            Your customers are on their phones.
            <br />
            <span className="text-accent-text">So is your website.</span>
          </h2>
          <p className="text-lead mt-4">{project.summary}</p>
          {project.features.length ? (
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {project.features.slice(0, 4).map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-fg">
                  <span className="icon-tile size-8 shrink-0">
                    <Icon name="check" size={16} />
                  </span>
                  <span className="pt-1.5">{f}</span>
                </li>
              ))}
            </ul>
          ) : null}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start" className="btn btn-gold">
              Start a project <Icon name="arrowRight" size={16} />
            </Link>
            <Link href={`/work/${project.slug}`} className="btn btn-ghost">
              View case study
            </Link>
          </div>
          <p className="mt-4 text-xs text-muted">Free first call. You get a written quote before any work starts.</p>
        </div>
      </div>
    </section>
  );
}
