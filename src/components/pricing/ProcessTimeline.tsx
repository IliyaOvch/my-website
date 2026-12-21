"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";

export type ProcessStep = { icon: IconName; title: string; text: string };

/**
 * Numbered steps that light up in order as the section scrolls into view, with
 * a gold progress line running through them. Everything is lit without JS and
 * under reduced motion.
 */
export function ProcessTimeline({ steps }: { steps: ProcessStep[] }) {
  const ref = useRef<HTMLOListElement>(null);
  const [lit, setLit] = useState(steps.length);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    const ol = ref.current;
    if (!ol || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const wide = window.matchMedia("(min-width: 1024px)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const items = Array.from(ol.children) as HTMLElement[];
      if (wide.matches) {
        // One row: progress follows the row's travel from 90% to 40% of the viewport.
        const top = ol.getBoundingClientRect().top;
        const p = Math.min(1, Math.max(0, (vh * 0.9 - top) / (vh * 0.5)));
        setProgress(p);
        setLit(Math.min(steps.length, Math.floor(p * steps.length + 0.25)));
      } else {
        // Stacked: each step lights when it reaches 70% of the viewport.
        const n = items.filter((el) => el.getBoundingClientRect().top < vh * 0.7).length;
        const r = ol.getBoundingClientRect();
        setProgress(Math.min(1, Math.max(0, (vh * 0.7 - r.top) / r.height)));
        setLit(n);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [steps.length]);

  return (
    <div className="relative mt-12">
      {/* Track: vertical on phones (left of the cards), horizontal above the row on desktop */}
      <div
        aria-hidden="true"
        className="timeline-track absolute top-0 bottom-0 left-[1.55rem] w-0.5 bg-line lg:top-[-1.55rem] lg:right-0 lg:bottom-auto lg:left-0 lg:h-0.5 lg:w-auto"
      >
        <div className="timeline-fill" style={{ "--p": progress } as CSSProperties} />
      </div>
      <ol ref={ref} className="relative grid gap-4 pl-12 lg:grid-cols-4 lg:pl-0">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={`timeline-step glow card relative p-6 ${i < lit ? "is-lit" : ""}`}
            data-testid="timeline-step"
          >
            <span
              aria-hidden="true"
              className="timeline-dot absolute top-8 -left-[1.75rem] lg:-top-[1.85rem] lg:left-6"
            />
            <div className="flex items-center gap-3">
              <span className="icon-tile timeline-icon">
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
  );
}
