import { Icon, type IconName } from "@/components/ui/Icon";
import { PageIntro } from "@/components/ui/PageIntro";

const cards: { icon: IconName; title: string; text: string }[] = [
  { icon: "layers", title: "Custom quotes, not packages", text: "You pay for the features you need. Nothing bundled in to pad the price." },
  { icon: "chat", title: "Plain-English updates", text: "Clear check-ins at every step, without the jargon." },
  { icon: "shield", title: "Accessible by default", text: "Built to WCAG AA so everyone can use your site, including keyboard and screen-reader users." },
  { icon: "handoff", title: "Built to hand over", text: "Simple editing where you need it, and a short guide so you're never stuck." },
];

export function SetsUsApart() {
  return (
    <section className="section-y border-b border-line bg-bg" aria-labelledby="apart-title">
      <div className="container-x">
        <PageIntro as="h2" id="apart-title" title="What sets us apart">
          Small studio habits that make a big difference to how your project feels.
        </PageIntro>
        <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <li key={c.title} className="glow card p-6">
              <span className="icon-tile">
                <Icon name={c.icon} size={18} />
              </span>
              <h3 className="text-h3 mt-4">{c.title}</h3>
              <p className="mt-2 text-sm text-muted">{c.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
