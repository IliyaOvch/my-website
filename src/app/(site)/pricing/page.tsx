import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Faq } from "@/components/pricing/Faq";
import { PageIntro } from "@/components/ui/PageIntro";
import { getPublishedPricing } from "@/lib/data/pricing";
import { formatRange } from "@/lib/format";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Every website is custom-quoted. See typical price ranges for pages, forms, online stores, admin panels and more.",
  alternates: { canonical: "/pricing" },
};

const steps: { icon: IconName; title: string; text: string }[] = [
  { icon: "chat", title: "Tell us what you need", text: "Fill in the short project form. Pick the features you want and see a rough range instantly." },
  { icon: "user", title: "Quick call", text: "We talk through your goals, ask questions and suggest what's worth doing now versus later." },
  { icon: "mail", title: "Exact written quote", text: "You get a fixed price and timeline in writing. No surprises, and nothing starts until you agree." },
  { icon: "code", title: "We build, you launch", text: "Regular previews while we build. When it's live, it's yours: code, domain and accounts." },
];

export default async function PricingPage() {
  const features = await getPublishedPricing();

  return (
    <>
      <section className="section-y border-b border-line">
        <div className="container-x">
          <PageIntro title="Every site is custom." accent="Here's what things usually cost.">
            No packages or tiers. You pay for the features your site actually needs.
          </PageIntro>

          {features.length ? (
            <div className="mx-auto mt-12 max-w-4xl">
              <ul className="grid gap-4 sm:grid-cols-2">
                {features.map((f) => (
                  <li key={f.id} className="card flex flex-col p-6">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h2 className="text-h3">{f.name}</h2>
                      <p className="font-semibold text-fg tabular-nums">{formatRange(f.price_min, f.price_max)}</p>
                    </div>
                    {f.description ? <p className="mt-2 text-sm text-muted">{f.description}</p> : null}
                  </li>
                ))}
              </ul>
              <p className="mt-6 text-center text-sm text-muted">Ranges are estimates. You get an exact quote after we talk.</p>
            </div>
          ) : (
            <p className="mt-12 text-center text-muted">Prices are being updated. Ask us for a quote.</p>
          )}
        </div>
      </section>

      <section className="section-y border-b border-line bg-bg-alt" aria-labelledby="how-pricing">
        <div className="container-x">
          <PageIntro as="h2" id="how-pricing" title="How custom pricing works" />
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="card p-6">
                <div className="flex items-center gap-3">
                  <span className="icon-tile">
                    <Icon name={s.icon} size={18} />
                  </span>
                  <span className="text-xs font-medium text-muted">Step {i + 1}</span>
                </div>
                <h3 className="text-h3 mt-4">{s.title}</h3>
                <p className="mt-2 text-sm text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Faq />

      <section className="force-dark section-y bg-bg-hero" aria-labelledby="pricing-cta">
        <div className="container-x text-center">
          <h2 id="pricing-cta" className="text-h2 text-fg">
            Get your estimate in two minutes.
            <br />
            <span className="text-accent-text">Then a real quote.</span>
          </h2>
          <Link href="/start" className="btn btn-gold mt-8">
            Start a project <Icon name="arrowRight" size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
