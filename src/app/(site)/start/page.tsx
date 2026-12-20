import type { Metadata } from "next";
import { PageIntro } from "@/components/ui/PageIntro";
import { StartForm } from "@/components/start/StartForm";
import { site } from "@/config/site";
import { getPublishedPricing } from "@/lib/data/pricing";
import { isEmailConfigured } from "@/lib/email/send-inquiry";
import { isSupabaseConfigured } from "@/lib/supabase/env";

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
          {isSupabaseConfigured() || isEmailConfigured() ? (
            <StartForm features={features} replyWithin={site.replyWithin} />
          ) : (
            <RequestsClosed />
          )}
        </div>
      </div>
    </section>
  );
}

/** Shown until Supabase or Resend is connected, so nobody fills in a form that can't be delivered. */
function RequestsClosed() {
  return (
    <div className="card max-w-2xl" data-testid="requests-closed">
      <h2 className="text-h3">Online requests open soon</h2>
      <p className="mt-2 text-muted">
        Our request form isn&apos;t switched on yet. Email us about your project and we&apos;ll reply within {site.replyWithin}.
      </p>
      <a href={`mailto:${site.email}?subject=${encodeURIComponent("New website project")}`} className="btn btn-gold mt-6">
        Email {site.email}
      </a>
    </div>
  );
}
