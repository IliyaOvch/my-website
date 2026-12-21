import { Icon } from "@/components/ui/Icon";
import { PRICING_FAQ } from "@/lib/faq";

/** Native <details> accordion: keyboard and screen-reader friendly with no JavaScript. */
export function Faq() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: PRICING_FAQ.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return (
    <section className="section-y border-b border-line" aria-labelledby="faq-title">
      <div className="container-x grid gap-10 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4" data-scroll-fade>
          <h2 id="faq-title" className="text-h2">
            Questions,
            <br />
            <span className="text-accent-text">answered.</span>
          </h2>
          <p className="text-lead mt-4">The things people usually ask before they send a request.</p>
        </div>
        <div className="divide-y divide-line rounded-card border border-line bg-card lg:col-span-8">
          {PRICING_FAQ.map(({ q, a }) => (
            <details key={q} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-medium text-fg transition-colors hover:bg-line-soft [&::-webkit-details-marker]:hidden">
                {q}
                <Icon name="chevronDown" size={18} className="shrink-0 text-muted transition-transform duration-200 ease-precision group-open:rotate-180 motion-reduce:transition-none" />
              </summary>
              <p className="px-6 pb-5 text-muted">{a}</p>
            </details>
          ))}
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </section>
  );
}
