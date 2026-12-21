import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Estimator } from "@/components/pricing/Estimator";
import { Faq } from "@/components/pricing/Faq";
import { ProcessTimeline, type ProcessStep } from "@/components/pricing/ProcessTimeline";
import { PageIntro } from "@/components/ui/PageIntro";
import { getPublishedPricing } from "@/lib/data/pricing";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Every website is custom-quoted. See typical price ranges for pages, forms, online stores, admin panels and more.",
  alternates: { canonical: "/pricing" },
};

const steps: ProcessStep[] = [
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
            <Estimator features={features.map(({ id, name, description, price_min, price_max }) => ({ id, name, description, price_min, price_max }))} />
          ) : (
            <p className="mt-12 text-center text-muted">Prices are being updated. Ask us for a quote.</p>
          )}
        </div>
      </section>

      <section className="section-y border-b border-line bg-bg-alt" aria-labelledby="how-pricing">
        <div className="container-x">
          <PageIntro as="h2" id="how-pricing" title="How custom pricing works" />
          <ProcessTimeline steps={steps} />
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
