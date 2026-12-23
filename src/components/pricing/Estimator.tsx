"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { useTweenedNumber } from "@/components/motion/useTweenedNumber";
import { useCopy } from "@/components/ui/useCopy";
import { readFeatureQuery, withFeatureQuery } from "@/lib/feature-query";
import { formatPrice, formatRange } from "@/lib/format";

export type EstimatorFeature = {
  id: string;
  name: string;
  description: string | null;
  price_min: number;
  price_max: number;
};

/**
 * Pricing grid that doubles as a cost estimator: tap features to add them,
 * watch the range update, then carry the selection into the project form.
 * Picks live in the URL (?features=), so Back restores them and the link can be shared.
 */
export function Estimator({ features }: { features: EstimatorFeature[] }) {
  const [picked, setPicked] = useState<string[]>([]);
  const [copyFailed, setCopyFailed] = useState(false);
  const { copied, copy } = useCopy();

  // Restore picks from a shared link, or after coming back from the form.
  useEffect(() => {
    const fromUrl = readFeatureQuery(window.location.search, new Set(features.map((f) => f.id)));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL after hydration
    if (fromUrl.length) setPicked(fromUrl);
  }, [features]);

  const choose = (ids: string[]) => {
    setPicked(ids);
    setCopyFailed(false);
    window.history.replaceState(null, "", withFeatureQuery(window.location.pathname, ids));
  };
  const selected = features.filter((f) => picked.includes(f.id));
  const min = selected.reduce((s, f) => s + f.price_min, 0);
  const max = selected.reduce((s, f) => s + f.price_max, 0);
  const shownMin = useTweenedNumber(min);
  const shownMax = useTweenedNumber(max);

  // On small screens the summary sits below the list: mirror the total in a bar until it's in view.
  const summaryRef = useRef<HTMLElement>(null);
  const [summaryVisible, setSummaryVisible] = useState(true);
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSummaryVisible(e.isIntersecting || e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const total = selected.length
    ? shownMin === shownMax
      ? formatPrice(shownMin)
      : `${formatPrice(shownMin)} – ${formatPrice(shownMax)}`
    : "$0";

  const toggle = (id: string) => choose(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id]);
  const href = withFeatureQuery(
    "/start",
    selected.map((f) => f.id),
  );

  return (
    <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start">
      <div>
        <p id="estimator-hint" className="mb-4 text-sm text-muted">
          Tap the features you want to build a rough estimate.
        </p>
        <ul className="grid gap-4 sm:grid-cols-2" aria-describedby="estimator-hint">
          {features.map((f) => {
            const on = picked.includes(f.id);
            return (
              <li key={f.id} className="flex">
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggle(f.id)}
                  data-testid="estimator-option"
                  className={`estimator-option glow card group flex w-full flex-col p-6 text-left ${on ? "is-on" : ""}`}
                >
                  <span className="flex w-full items-start justify-between gap-4">
                    <span className="text-h3 text-fg">{f.name}</span>
                    <span
                      aria-hidden="true"
                      className={`estimator-check mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-md border ${
                        on ? "border-accent bg-accent text-accent-ink" : "border-line-strong text-transparent"
                      }`}
                    >
                      <Icon name="check" size={14} />
                    </span>
                  </span>
                  <span className="mt-1 font-semibold text-fg tabular-nums">
                    {formatRange(f.price_min, f.price_max)}
                  </span>
                  {f.description ? <span className="mt-2 text-sm text-muted">{f.description}</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <aside ref={summaryRef} className="card p-6 lg:sticky lg:top-24" aria-labelledby="estimate-title">
        <h2 id="estimate-title" className="text-sm font-medium text-muted">
          Your rough estimate
        </h2>
        <p
          className="mt-2 text-3xl font-semibold tracking-tight text-fg tabular-nums"
          data-testid="estimator-total"
          aria-hidden="true"
        >
          {total}
        </p>
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {selected.length
            ? `${selected.length} ${selected.length === 1 ? "feature" : "features"} selected. Estimate ${formatRange(min, max)}.`
            : "No features selected."}
        </p>
        <p className="mt-1 text-sm text-muted">
          {selected.length
            ? `${selected.length} ${selected.length === 1 ? "feature" : "features"} selected`
            : "Nothing selected yet"}
        </p>

        <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div
            className="estimator-bar h-full rounded-full bg-accent"
            style={{
              width: `${Math.round((selected.length / Math.max(1, features.length)) * 100)}%`,
            }}
          />
        </div>

        {selected.length ? (
          <ul className="mt-4 space-y-1.5 text-sm" data-testid="estimator-selected">
            {selected.map((f) => (
              <li key={f.id} className="estimator-row flex items-baseline justify-between gap-3">
                <span className="text-fg">{f.name}</span>
                <span className="text-muted tabular-nums">{formatPrice(f.price_min)}+</span>
              </li>
            ))}
          </ul>
        ) : null}

        <Link href={href} className="btn btn-gold mt-6 w-full" data-testid="estimator-continue">
          {selected.length ? "Continue with these" : "Start a project"} <Icon name="arrowRight" size={16} />
        </Link>
        {selected.length ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted">
            <button
              type="button"
              onClick={async () => setCopyFailed(!(await copy(window.location.href)))}
              className="inline-flex items-center gap-1.5 underline-offset-4 hover:text-fg hover:underline"
              data-testid="estimator-share"
            >
              <Icon name={copied ? "check" : "copy"} size={14} className={copied ? "text-success" : undefined} />
              {copied ? "Link copied" : "Copy link"}
            </button>
            <button type="button" onClick={() => choose([])} className="underline-offset-4 hover:text-fg hover:underline">
              Clear selection
            </button>
          </div>
        ) : null}
        <p className={copyFailed ? "mt-2 text-xs text-muted" : "sr-only"} role="status">
          {copyFailed ? "Couldn't copy. You can copy the address from your browser instead." : copied ? "Link copied" : ""}
        </p>
        <p className="mt-4 text-xs text-muted">Ranges are estimates. You get an exact quote after we talk.</p>
      </aside>

      <div
        className={`estimator-dock force-dark fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-3 rounded-[10px] border border-line px-4 py-3 lg:hidden ${
          selected.length && !summaryVisible ? "is-shown" : ""
        }`}
        aria-hidden="true"
        data-testid="estimator-dock"
      >
        <span className="min-w-0">
          <span className="block text-xs text-muted">Rough estimate</span>
          <span className="block truncate font-semibold text-fg tabular-nums">{total}</span>
        </span>
        <Link href={href} tabIndex={-1} className="btn btn-gold shrink-0">
          Continue <Icon name="arrowRight" size={16} />
        </Link>
      </div>
    </div>
  );
}
