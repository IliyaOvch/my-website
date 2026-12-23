"use client";

import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Category } from "@/lib/categories";
import { withTypeQuery } from "@/lib/feature-query";
import type { SITE_TYPES } from "@/lib/validation/site-types";

type Option = {
  category: Category;
  type: (typeof SITE_TYPES)[number];
  icon: IconName;
  title: string;
  text: string;
  points: string[];
};

const OPTIONS: Option[] = [
  {
    category: "business",
    type: "Business",
    icon: "globe",
    title: "A site that answers customers' first questions.",
    text: "What you do, where you are and how to reach you, all easy to find on a phone.",
    points: ["Services or menu", "Opening hours and map", "Contact or booking form", "Pages you can update yourself"],
  },
  {
    category: "portfolio",
    type: "Portfolio",
    icon: "image",
    title: "Your work first. Everything else second.",
    text: "Big images, quick loading and a clear way for people to hire you.",
    points: ["Project galleries", "Short about page", "Contact form", "Easy to add new work"],
  },
  {
    category: "store",
    type: "Online store",
    icon: "bag",
    title: "Browse, pay, done.",
    text: "A simple shop with checkout handled by an established payment provider.",
    points: ["Product pages", "Cart and checkout", "Order emails", "Stock and prices you control"],
  },
  {
    category: "web-app",
    type: "Web app",
    icon: "code",
    title: "More than pages. Something people use.",
    text: "Sign-ins, dashboards and tools built around how your group or team works.",
    points: ["Accounts and sign-in", "Saved data", "Admin panel", "Works on phones and laptops"],
  },
  {
    category: "landing-page",
    type: "Landing page",
    icon: "bolt",
    title: "One page. One goal.",
    text: "For a launch, an event or a single offer, with nothing to distract from the button.",
    points: ["Clear headline and offer", "One call to action", "Sign-up or contact form", "Ready to share"],
  },
];

/** Tabs that help visitors name what they need, then open the form with that type chosen. */
export function SitePicker({ categoriesWithWork }: { categoriesWithWork: string[] }) {
  const id = useId();
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent) => {
    const last = OPTIONS.length - 1;
    const to = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(to);
    tabs.current[to]?.focus();
  };

  return (
    <section className="section-y border-b border-line bg-bg-alt" aria-labelledby={`${id}-title`} data-testid="site-picker">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center" data-scroll-fade>
          <h2 id={`${id}-title`} className="text-h2">
            What do you need?
            <br />
            <span className="text-accent-text">Start with the closest fit.</span>
          </h2>
        </div>

        <div role="tablist" aria-label="Type of site" onKeyDown={onKeyDown} className="mt-10 flex flex-wrap justify-center gap-2">
          {OPTIONS.map((o, i) => (
            <button
              key={o.type}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${i}`}
              aria-selected={i === active}
              aria-controls={`${id}-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className={`inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 ${
                i === active
                  ? "border-transparent bg-[var(--btn-bg)] text-[var(--btn-ink)]"
                  : "border-line text-muted hover:border-line-strong hover:text-fg"
              }`}
            >
              <Icon name={o.icon} size={16} />
              {o.type}
            </button>
          ))}
        </div>

        {/* All panels share one grid cell, so the section keeps its height when you switch. */}
        <div className="mx-auto mt-8 grid max-w-4xl">
          {OPTIONS.map((o, i) => (
            <div
              key={o.type}
              role="tabpanel"
              id={`${id}-panel-${i}`}
              aria-labelledby={`${id}-tab-${i}`}
              className={`picker-panel glow card col-start-1 row-start-1 grid gap-8 p-6 sm:p-8 md:grid-cols-2 ${i === active ? "is-active" : "invisible"}`}
            >
              <div className="flex flex-col">
                <h3 className="text-h3 text-xl">{o.title}</h3>
                <p className="mt-2 text-muted">{o.text}</p>
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 md:mt-auto md:pt-6">
                  <Link href={withTypeQuery("/start", o.type)} className="btn btn-gold">
                    Start with this <Icon name="arrowRight" size={16} />
                  </Link>
                  {categoriesWithWork.includes(o.category) ? (
                    <Link href={`/work?category=${o.category}`} className="text-sm font-medium text-fg underline underline-offset-4 hover:no-underline">
                      See an example
                    </Link>
                  ) : null}
                </div>
              </div>
              <div>
                <p className="text-eyebrow text-muted">Often includes</p>
                <ul className="mt-4 space-y-3">
                  {o.points.map((p, n) => (
                    <li key={p} className="picker-point flex items-center gap-3 text-fg" style={{ animationDelay: `${n * 50}ms` }}>
                      <span className="icon-tile size-8 shrink-0">
                        <Icon name="check" size={16} />
                      </span>
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
        <p className="mt-6 text-center text-sm text-muted">
          Something else?{" "}
          <Link href={withTypeQuery("/start", "Not sure")} className="font-medium text-fg underline underline-offset-4 hover:no-underline">
            Tell us about it
          </Link>
          . You don&apos;t need to know what it&apos;s called.
        </p>
      </div>
    </section>
  );
}
