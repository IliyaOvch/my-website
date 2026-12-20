import { DragCarousel } from "@/components/motion/DragCarousel";
import { Icon } from "@/components/ui/Icon";
import { PageIntro } from "@/components/ui/PageIntro";
import type { Testimonial } from "@/lib/data/testimonials";

/** Renders nothing unless at least one REAL, published testimonial exists. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  if (!items.length) return null;
  return (
    <section className="section-y border-b border-line bg-bg-band" aria-labelledby="testimonials-title">
      <div className="container-x">
        <PageIntro as="h2" id="testimonials-title" title="What clients say" />
        <div className="mt-12">
          <DragCarousel label="Client testimonials">
            {items.map((t, i) => (
              <figure
                key={t.id}
                data-slide
                aria-label={`Testimonial ${i + 1} of ${items.length}`}
                className="card flex w-[85%] shrink-0 snap-start flex-col p-6 sm:w-[420px]"
              >
                <div className="flex gap-0.5 text-accent" role="img" aria-label={`Rated ${t.rating} out of 5`}>
                  {Array.from({ length: 5 }, (_, s) => (
                    <Icon key={s} name="star" size={16} fill={s < t.rating ? "currentColor" : "none"} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-fg">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 text-sm">
                  <span className="font-semibold text-fg">{t.name}</span>
                  {t.project_label ? <span className="text-muted"> · {t.project_label}</span> : null}
                </figcaption>
              </figure>
            ))}
          </DragCarousel>
        </div>
      </div>
    </section>
  );
}
