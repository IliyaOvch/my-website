import Image from "next/image";
import { Spotlight } from "@/components/motion/Spotlight";
import { PageIntro } from "@/components/ui/PageIntro";
import type { Project } from "@/lib/data/projects";

export function ProvenBand({ projects }: { projects: Project[] }) {
  const shots = projects.flatMap((p) => [p.cover_image, ...p.gallery]).filter(Boolean) as string[];
  if (!shots.length) return null;
  const base = Array.from({ length: Math.max(1, Math.ceil(8 / shots.length)) }, () => shots).flat();
  const tiles = [...base, ...base]; // same tiles twice → seamless loop

  return (
    <section className="section-y border-b border-line bg-bg" aria-labelledby="proven-title">
      <div className="container-x">
        <PageIntro as="h2" id="proven-title" title="Real code. Real layouts." accent="Every pixel placed on purpose.">
          A look at the kind of sites we design and build, from café menus to club dashboards.
        </PageIntro>
      </div>
      <Spotlight className="marquee mt-12">
        <div className="marquee-track py-1" aria-hidden="true">
          {tiles.map((src, i) => (
            <div key={i} className="spot-tile w-[280px] shrink-0 md:w-[360px]">
              <div className="face overflow-hidden p-2">
                <Image
                  src={src}
                  alt=""
                  width={720}
                  height={450}
                  sizes="360px"
                  quality={70}
                  className="aspect-[16/10] w-full rounded-[10px] object-cover"
                />
              </div>
            </div>
          ))}
        </div>
      </Spotlight>
    </section>
  );
}
