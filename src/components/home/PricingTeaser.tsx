import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { PricingFeature } from "@/lib/data/pricing";
import { formatRange } from "@/lib/format";

export function PricingTeaser({ features }: { features: PricingFeature[] }) {
  if (!features.length) return null;
  return (
    <section className="section-y bg-bg" aria-labelledby="pricing-teaser-title">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5" data-scroll-fade>
          <h2 id="pricing-teaser-title" className="text-h2">
            Every site is custom-quoted.
          </h2>
          <p className="text-lead mt-4">
            No fixed packages. Here&apos;s what common features usually cost, so
            you can plan before we talk.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <Link href="/start" className="btn btn-gold">
              Get your estimate <Icon name="arrowRight" size={16} />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-fg underline underline-offset-4 hover:no-underline"
            >
              See all pricing <Icon name="arrowRight" size={16} />
            </Link>
          </div>
        </div>
        <div className="divide-y divide-line rounded-card border border-line bg-card lg:col-span-7">
          <dl className="divide-y divide-line">
            {features.slice(0, 4).map((f) => (
              <div
                key={f.id}
                className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-6 py-5"
              >
                <dt className="font-medium text-fg">{f.name}</dt>
                <dd className="text-muted tabular-nums">
                  {formatRange(f.price_min, f.price_max)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="px-6 py-4 text-xs text-muted">
            Ranges are estimates. You get an exact quote after we talk.
          </p>
        </div>
      </div>
    </section>
  );
}
