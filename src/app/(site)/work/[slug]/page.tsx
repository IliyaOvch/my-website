import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/ui/Icon";
import { CategoryPill, SamplePill } from "@/components/ui/Pills";
import { categoryLabel } from "@/lib/categories";
import { getProjectBySlug, getPublishedProjects } from "@/lib/data/projects";

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  const title = project.is_sample ? `${project.title} (sample project)` : project.title;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title,
      description: project.summary,
      images: project.cover_image ? [{ url: project.cover_image, width: 1600, height: 1000 }] : undefined,
    },
  };
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="text-eyebrow text-muted">{title}</h2>
      <div className="mt-3 text-fg">{children}</div>
    </section>
  );
}

export default async function CaseStudyPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const [project, all] = await Promise.all([getProjectBySlug(slug), getPublishedProjects()]);
  if (!project) notFound();

  const index = all.findIndex((p) => p.id === project.id);
  // Wrap around so the strip is always full; with only two projects, show just "Next".
  const n = all.length;
  const next = index >= 0 && n > 1 ? all[(index + 1) % n] : null;
  const prevCandidate = index >= 0 && n > 1 ? all[(index - 1 + n) % n] : null;
  const prev = prevCandidate && prevCandidate.id !== next?.id ? prevCandidate : null;

  return (
    <article>
      <div className="read-progress" aria-hidden="true" />
      <header className="section-y pb-10!">
        <div className="container-x">
          <Link href="/work" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
            <Icon name="arrowLeft" size={16} /> All work
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-2">
            <CategoryPill category={project.category} />
            {project.is_sample ? <SamplePill /> : null}
          </div>
          <h1 className="text-hero mt-4 max-w-4xl">{project.title}</h1>
          <p className="text-lead mt-4 max-w-2xl">{project.summary}</p>
          {project.is_sample ? (
            <p className="mt-4 max-w-2xl rounded-btn border border-dashed border-line-strong px-4 py-3 text-sm text-muted">
              This is a sample project that shows the kind of work we do. It isn&apos;t a real client.
            </p>
          ) : null}
          {project.live_url ? (
            <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn btn-ghost mt-6">
              Visit live site <Icon name="arrowUpRight" size={16} />
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </header>

      {project.cover_image ? (
        <div className="container-x">
          <div className="group overflow-hidden rounded-card border border-line bg-card">
            <Image
              src={project.cover_image}
              alt={`Screenshot of the ${project.title} website`}
              width={1600}
              height={1000}
              sizes="(min-width: 1280px) 1232px, 100vw"
              priority
              className="zoom-img w-full"
            />
          </div>
        </div>
      ) : null}

      <div className="container-x section-y grid gap-12 lg:grid-cols-12">
        <aside className="lg:col-span-4">
          <dl className="card divide-y divide-line">
            {project.client_type ? (
              <div className="p-5">
                <dt className="text-eyebrow text-muted">Client</dt>
                <dd className="mt-1 text-fg">{project.client_type}</dd>
              </div>
            ) : null}
            <div className="p-5">
              <dt className="text-eyebrow text-muted">Type</dt>
              <dd className="mt-1 text-fg">{categoryLabel(project.category)}</dd>
            </div>
            {project.stack.length ? (
              <div className="p-5">
                <dt className="text-eyebrow text-muted">Stack</dt>
                <dd className="mt-2 flex flex-wrap gap-1.5">
                  {project.stack.map((s) => (
                    <span key={s} className="rounded-md border border-line px-2 py-0.5 text-xs text-muted">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </aside>

        <div className="space-y-10 lg:col-span-8">
          {project.problem ? (
            <Block title="The problem">
              <p className="text-lg leading-relaxed">{project.problem}</p>
            </Block>
          ) : null}
          {project.solution ? (
            <Block title="What we built">
              <p className="text-lg leading-relaxed">{project.solution}</p>
            </Block>
          ) : null}
          {project.features.length ? (
            <Block title="Features">
              <ul className="grid gap-3 sm:grid-cols-2">
                {project.features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className="icon-tile size-8 shrink-0">
                      <Icon name="check" size={16} />
                    </span>
                    <span className="pt-1">{f}</span>
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}
          {project.results ? (
            <Block title="Results">
              <p className="text-lg leading-relaxed">{project.results}</p>
            </Block>
          ) : null}
        </div>
      </div>

      {project.gallery.length ? (
        <section className="container-x pb-16 lg:pb-24" aria-labelledby="gallery-title">
          <h2 id="gallery-title" className="text-h2">
            Gallery
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            {project.gallery.map((src, i) => (
              <div key={src} className="group overflow-hidden rounded-card border border-line bg-card">
                <Image
                  src={src}
                  alt={`${project.title}, screen ${i + 2}`}
                  width={1600}
                  height={1000}
                  sizes="(min-width: 768px) 600px, 100vw"
                  className="zoom-img w-full"
                />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <nav aria-label="More projects" className="border-y border-line">
        <div className="container-x grid sm:grid-cols-2">
          {prev ? (
            <Link href={`/work/${prev.slug}`} className="group flex flex-col gap-1 py-8 sm:pr-8">
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                <Icon name="arrowLeft" size={16} /> Previous project
              </span>
              <span className="text-h3 group-hover:underline group-hover:underline-offset-4">{prev.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/work/${next.slug}`} className="group flex flex-col items-end gap-1 border-line py-8 text-right sm:border-l sm:pl-8 max-sm:border-t">
              <span className="inline-flex items-center gap-1.5 text-sm text-muted">
                Next project <Icon name="arrowRight" size={16} />
              </span>
              <span className="text-h3 group-hover:underline group-hover:underline-offset-4">{next.title}</span>
            </Link>
          ) : null}
        </div>
      </nav>

      <section className="force-dark section-y bg-bg-hero" aria-labelledby="cta-title">
        <div className="container-x text-center">
          <h2 id="cta-title" className="text-h2 text-fg">
            Want something like this?
            <br />
            <span className="text-accent-text">Let&apos;s build yours.</span>
          </h2>
          <p className="text-lead mx-auto mt-4 max-w-xl">Tell us about your project. You&apos;ll hear back within 48 hours.</p>
          <Link href="/start" className="btn btn-gold mt-8">
            Start a project <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </section>
    </article>
  );
}
