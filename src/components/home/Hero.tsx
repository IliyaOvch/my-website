import Image from "next/image";
import Link from "next/link";
import { Magnetic } from "@/components/motion/Magnetic";
import { WordReveal } from "@/components/motion/WordReveal";
import { Icon } from "@/components/ui/Icon";
import { site } from "@/config/site";
import type { Project } from "@/lib/data/projects";

/** Collage rows: covers + gallery shots, repeated so each row is wide enough to loop seamlessly. */
function rowsFrom(projects: Project[]) {
  const shots = projects.flatMap((p) => [p.cover_image, ...p.gallery]).filter(Boolean) as string[];
  if (!shots.length) return [];
  const rows = [0, 1, 2].map((r) => shots.slice(r).concat(shots.slice(0, r)));
  // Each row = its images twice, so translateX(-50%) loops without a jump.
  return rows.map((row) => {
    const filled = Array.from({ length: Math.max(1, Math.ceil(6 / row.length)) }, () => row).flat();
    return [...filled, ...filled];
  });
}

export function Hero({ projects }: { projects: Project[] }) {
  const rows = rowsFrom(projects);

  return (
    <section className="force-dark relative isolate overflow-hidden bg-bg-hero" aria-labelledby="hero-title">
      {/* Drifting, dimmed collage of project shots (decorative) */}
      <div className="absolute inset-0 -z-10" aria-hidden="true">
        <div className="absolute inset-[-10%] flex origin-center -rotate-6 flex-col justify-center gap-5 opacity-60">
          {rows.map((row, r) => (
            <div key={r} className="collage-row">
              {row.map((src, i) => (
                <Image
                  key={`${r}-${i}`}
                  src={src}
                  alt=""
                  width={480}
                  height={300}
                  sizes="(min-width: 768px) 480px, 224px"
                  quality={60}
                  loading={r === 1 && i < 4 ? "eager" : "lazy"}
                  className="h-[140px] w-[224px] shrink-0 rounded-xl border border-white/10 object-cover md:h-[300px] md:w-[480px]"
                />
              ))}
            </div>
          ))}
        </div>
        {/* Vignette: radial darkening + gradient toward the text */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,.5)_60%,#000_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,rgba(0,0,0,.25),rgba(0,0,0,.65)_70%,#000)]" />
      </div>

      <div className="container-x flex min-h-[calc(100svh-6.25rem)] items-center justify-center py-24">
        <div className="max-w-4xl text-center">
          <h1 id="hero-title" className="text-hero text-fg">
            <WordReveal text="Websites built by hand." />
            <br />
            <span className="text-accent-text">
              <WordReveal text="Built to perform." start={300} />
            </span>
          </h1>
          <p className="reveal-up text-lead mx-auto mt-6 max-w-2xl" style={{ animationDelay: "450ms" }}>
            Custom websites for small businesses, creators and student projects. Every site is{" "}
            <strong className="font-semibold text-fg">hand-coded, not built from a template</strong>, and quoted for
            exactly what you need.
          </p>
          <div className="reveal-up mt-8 flex flex-wrap justify-center gap-3" style={{ animationDelay: "550ms" }}>
            <Magnetic>
              <Link href="/work" className="btn btn-primary">
                See our work
              </Link>
            </Magnetic>
            <Magnetic>
              <Link href="/start" className="btn btn-ghost">
                Start a project
              </Link>
            </Magnetic>
          </div>
          <ul
            style={{ animationDelay: "650ms" }}
            className="reveal-up mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted"
            aria-label="What you get"
          >
            {["Hand-coded, no templates", "Accessible (WCAG AA)", `Reply within ${site.replyWithin}`].map((item) => (
              <li key={item} className="inline-flex items-center gap-2">
                <Icon name="check" size={16} className="text-accent-text" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
