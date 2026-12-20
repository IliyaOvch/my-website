import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { StartForm } from "@/components/start/StartForm";
import { site } from "@/config/site";
import { getPublishedPricing } from "@/lib/data/pricing";

export const metadata: Metadata = {
  title: "Start a project",
  description: "Tell us about the website you need. It takes about two minutes, and you'll get a reply within 48 hours.",
  alternates: { canonical: "/start" },
};

export default async function StartPage() {
  const pricing = await getPublishedPricing();
  const features = pricing.map(({ id, name, description, price_min, price_max }) => ({ id, name, description, price_min, price_max }));

  return (
    <section className="section-y">
      <div className="container-x">
        <PageIntro title="Start a project" accent="Two minutes. No commitment.">
          Tell us what you need. We&apos;ll reply within {site.replyWithin} with questions and next steps.
        </PageIntro>
        <div className="mt-12">
          <StartForm features={features} replyWithin={site.replyWithin} />
        </div>
      </div>
    </section>
  );
}
