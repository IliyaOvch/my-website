import Image from "next/image";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Project } from "@/lib/data/projects";

const points: { icon: IconName; title: string; text: string }[] = [
  { icon: "code", title: "Hand-coded", text: "Written from scratch for your project. No page builders, no bloated themes." },
  { icon: "bolt", title: "Fast by default", text: "Optimised images, tiny bundles and static pages that load in a blink." },
  { icon: "phone", title: "Mobile-first", text: "Designed for the phone in your customer's hand, then scaled up." },
  { icon: "key", title: "You own it", text: "Your code, your domain, your accounts. No lock-in, ever." },
];

export function HowWeBuild({ project, thumbs }: { project?: Project; thumbs: string[] }) {
  const main = project?.gallery[0] ?? project?.cover_image;
  return (
    <section className="weave section-y border-b border-line bg-bg-alt" aria-labelledby="how-title">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div data-scroll-fade>
          <h2 id="how-title" className="text-h2">
            Built like software.
            <br />
            <span className="text-accent-text">Feels like your brand.</span>
          </h2>
          <p className="text-lead mt-4 max-w-xl">
            The same tools modern product teams use, sized for a small business. That means a site that&apos;s quick to
            load, easy to update and built to last.
          </p>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p.title}>
                <span className="icon-tile size-8">
                  <Icon name={p.icon} size={16} />
                </span>
                <h3 className="mt-3 text-base font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
        </div>

        {main ? (
          <div>
            <div className="group overflow-hidden rounded-card border border-line">
              <Image
                src={main}
                alt=""
                width={1600}
                height={1000}
                sizes="(min-width: 1024px) 600px, 100vw"
                className="zoom-img aspect-[16/10] w-full object-cover"
              />
            </div>
            <div className="mt-3 grid grid-cols-4 gap-3" aria-hidden="true">
              {thumbs.slice(0, 4).map((src) => (
                <div key={src} className="thumb overflow-hidden p-1">
                  <Image src={src} alt="" width={320} height={200} sizes="140px" quality={60} className="aspect-[16/10] w-full rounded object-cover" />
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
