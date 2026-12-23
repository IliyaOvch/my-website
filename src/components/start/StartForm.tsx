"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, useTransition, type ReactNode } from "react";
import { submitInquiry } from "@/app/(site)/start/actions";
import { useTweenedNumber } from "@/components/motion/useTweenedNumber";
import { Icon } from "@/components/ui/Icon";
import { readFeatureQuery, readTypeQuery } from "@/lib/feature-query";
import { formatRange } from "@/lib/format";
import {
  BUDGETS,
  DETAILS_MAX,
  DETAILS_MIN,
  MAX_LINKS,
  SITE_TYPES,
  STEPS,
  TIMELINES,
  toFieldErrors,
  type FieldErrors,
  type InquiryInput,
} from "@/lib/validation/inquiry";

export type FeatureOption = { id: string; name: string; description: string | null; price_min: number; price_max: number };

type FormState = {
  name: string;
  email: string;
  siteType: string;
  features: string[];
  budget: string;
  timeline: string;
  referenceLinks: string[];
  details: string;
};

const EMPTY: FormState = {
  name: "",
  email: "",
  siteType: "",
  features: [],
  budget: "",
  timeline: "",
  referenceLinks: ["", "", ""],
  details: "",
};

/**
 * Drafts live in sessionStorage: only this browser tab, cleared when it closes or the
 * request is sent. Nothing leaves the device until the visitor presses "Send request".
 */
const DRAFT_KEY = "start-draft-v1";

const str = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function readDraft(featureIds: Set<string>): { values: FormState; step: number } | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as { values?: Partial<Record<keyof FormState, unknown>>; step?: unknown };
    const v = d.values ?? {};
    const links = Array.isArray(v.referenceLinks) ? v.referenceLinks : [];
    const values: FormState = {
      name: str(v.name, 200),
      email: str(v.email, 254),
      siteType: str(v.siteType, 40),
      // Drop features that were removed or renamed since the draft was saved.
      features: Array.isArray(v.features) ? v.features.filter((id): id is string => typeof id === "string" && featureIds.has(id)) : [],
      budget: str(v.budget, 40),
      timeline: str(v.timeline, 40),
      referenceLinks: [0, 1, 2].map((i) => str(links[i], 500)),
      details: str(v.details, 4000),
    };
    const step = typeof d.step === "number" && Number.isInteger(d.step) ? Math.min(Math.max(d.step, 0), STEPS.length - 1) : 0;
    return isPristine(values) ? null : { values, step };
  } catch {
    return null;
  }
}

function isPristine(v: FormState) {
  return (Object.keys(EMPTY) as (keyof FormState)[]).every((k) => JSON.stringify(v[k]) === JSON.stringify(EMPTY[k]));
}

const FIELD_LABELS: Record<keyof FormState, string> = {
  name: "Name",
  email: "Email",
  siteType: "Site type",
  features: "Features",
  budget: "Budget",
  timeline: "Timeline",
  referenceLinks: "Reference sites",
  details: "Project description",
};

export function StartForm({ features, replyWithin }: { features: FeatureOption[]; replyWithin: string }) {
  const [step, setStep] = useState(0);
  const [values, setValues] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState("");
  const [announce, setAnnounce] = useState("");
  const [done, setDone] = useState(false);
  const [pending, startTransition] = useTransition();
  const [honeypot, setHoneypot] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const doneRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const [restored, setRestored] = useState(false);
  const [draftReady, setDraftReady] = useState(false);
  const [preset, setPreset] = useState<"features" | "type" | null>(null);

  // Restore an unsent draft from this tab (e.g. after a refresh or an accidental "back").
  useEffect(() => {
    const ids = new Set(features.map((f) => f.id));
    const draft = readDraft(ids);
    const pickedFeatures = readFeatureQuery(window.location.search, ids);
    const pickedType = readTypeQuery(window.location.search);
    if (pickedFeatures.length || pickedType) {
      // Arriving from the pricing estimator or the home page picker: those picks win over a stale draft's.
      const base = draft?.values ?? EMPTY;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the URL after hydration
      setValues({
        ...base,
        features: pickedFeatures.length ? pickedFeatures : base.features,
        siteType: pickedType ?? base.siteType,
      });
      setStep(0);
      setPreset(pickedFeatures.length ? "features" : "type");
      window.history.replaceState(null, "", window.location.pathname);
    } else if (draft) {
      if (draft.step !== 0) firstRender.current = true; // don't steal focus on load
      setValues(draft.values);
      setStep(draft.step);
      setRestored(true);
    }
    setDraftReady(true);
  }, [features]);

  // Keep the draft up to date; clear it once the request is sent or the form is empty.
  useEffect(() => {
    if (!draftReady) return;
    try {
      if (done || isPristine(values)) window.sessionStorage.removeItem(DRAFT_KEY);
      else window.sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ values, step }));
    } catch {
      /* storage can be unavailable (private mode, quotas): the form still works */
    }
  }, [values, step, done, draftReady]);

  function startOver() {
    setValues(EMPTY);
    setErrors({});
    setFormError("");
    setAnnounce("Form cleared.");
    setRestored(false);
    setPreset(null);
    setStep(0);
  }

  // Move focus to the step heading whenever the step changes (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    if (done) doneRef.current?.focus();
  }, [done]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const selected = features.filter((f) => values.features.includes(f.id));
  const estMin = selected.reduce((s, f) => s + f.price_min, 0);
  const estMax = selected.reduce((s, f) => s + f.price_max, 0);

  function showErrors(fieldErrors: FieldErrors, message?: string) {
    setErrors(fieldErrors);
    const names = Object.keys(fieldErrors).map((k) => FIELD_LABELS[k as keyof FormState]);
    setAnnounce(message ?? `Please fix ${names.length === 1 ? "1 field" : `${names.length} fields`}: ${names.join(", ")}.`);
    // Focus the first invalid control.
    requestAnimationFrame(() => {
      const first = document.querySelector<HTMLElement>("[aria-invalid='true']");
      first?.focus();
    });
  }

  function validateStep(index: number): boolean {
    const schema = STEPS[index].schema;
    if (!schema) return true;
    const result = schema.safeParse(values);
    if (result.success) {
      setErrors({});
      setAnnounce("");
      return true;
    }
    showErrors(toFieldErrors(result.error));
    return false;
  }

  function next() {
    if (!validateStep(step)) return;
    setFormError("");
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  function back() {
    setErrors({});
    setAnnounce("");
    setFormError("");
    setStep((s) => Math.max(s - 1, 0));
  }

  function goTo(index: number) {
    setErrors({});
    setAnnounce("");
    setStep(index);
  }

  function submit() {
    // Re-check every step before sending; jump to the first one with a problem.
    for (let i = 0; i < STEPS.length - 1; i++) {
      if (!validateStep(i)) {
        setStep(i);
        return;
      }
    }
    setFormError("");
    startTransition(async () => {
      const payload: InquiryInput = { ...values } as InquiryInput;
      try {
        const result = await submitInquiry(payload, honeypot);
        if (result.ok) {
          setDone(true);
          return;
        }
        if (result.fieldErrors && Object.keys(result.fieldErrors).length) {
          const firstStep = STEPS.findIndex((s) => s.fields.some((f) => result.fieldErrors?.[f as keyof FieldErrors]));
          if (firstStep >= 0) setStep(firstStep);
          showErrors(result.fieldErrors, result.formError);
        } else {
          setFormError(result.formError ?? "Something went wrong. Please try again.");
          setAnnounce(result.formError ?? "Something went wrong. Please try again.");
        }
      } catch {
        const msg = "We couldn't reach the server. Check your connection and try again.";
        setFormError(msg);
        setAnnounce(msg);
      }
    });
  }

  if (done) {
    return (
      <div className="card mx-auto max-w-2xl p-8 text-center sm:p-12" data-testid="start-success">
        <span className="icon-tile mx-auto size-12 text-success">
          <Icon name="check" size={24} />
        </span>
        <h2 ref={doneRef} tabIndex={-1} className="text-h2 mt-6 outline-none">
          Got it. We&apos;ll reply within {replyWithin}.
        </h2>
        <p className="text-lead mx-auto mt-4 max-w-md">
          Thanks, {values.name.split(" ")[0]}. Your request is in, and we&apos;ll get back to you at{" "}
          <strong className="font-semibold text-fg">{values.email}</strong>.
        </p>
        <Link href="/work" className="btn btn-ghost mt-8">
          Browse our work
        </Link>
      </div>
    );
  }

  const current = STEPS[step];

  return (
    <div className="mx-auto max-w-2xl">
      <Progress step={step} />

      {restored ? (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-btn border border-line bg-card px-4 py-3 text-sm text-muted" data-testid="draft-restored">
          <span>We kept your answers from earlier in this tab.</span>
          <button type="button" onClick={startOver} className="font-medium text-fg underline underline-offset-4 hover:no-underline">
            Start over
          </button>
        </div>
      ) : null}
      {preset && !restored ? (
        <div className="mt-6 flex items-center gap-3 rounded-btn border border-line bg-card px-4 py-3 text-sm text-muted" data-testid="preset-banner">
          <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-md bg-accent text-accent-ink" aria-hidden="true">
            <Icon name="check" size={14} />
          </span>
          <span>
            {preset === "features"
              ? `We added the ${values.features.length === 1 ? "feature" : "features"} you picked on the pricing page. You can change them on step 2.`
              : "We filled in the type of site you picked. You can change it on step 2."}
          </span>
        </div>
      ) : null}

      <div aria-live="assertive" aria-atomic="true" className="sr-only" data-testid="form-announcer">
        {announce}
      </div>

      <form
        noValidate
        className="card mt-8 p-6 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (current.id === "review") submit();
          else next();
        }}
      >
        {/* Honeypot: hidden from people and assistive tech; bots fill it in. */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => setHoneypot(e.target.value)} />
          </label>
        </div>

        <h2 ref={headingRef} tabIndex={-1} className="text-h3 outline-none">
          {current.id === "you" && "First, who are you?"}
          {current.id === "project" && "What are we building?"}
          {current.id === "details" && "Tell us the details"}
          {current.id === "review" && "Review and send"}
        </h2>

        {formError ? (
          <p role="alert" className="mt-4 rounded-btn border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
            {formError}
          </p>
        ) : null}

        <div className="mt-6 space-y-6">
          {current.id === "you" && (
            <>
              <Field label="Your name" error={errors.name}>
                {(p) => <input {...p} type="text" autoComplete="name" className="field" value={values.name} onChange={(e) => set("name", e.target.value)} />}
              </Field>
              <Field label="Email" hint="We only use this to reply to you." error={errors.email}>
                {(p) => <input {...p} type="email" autoComplete="email" inputMode="email" className="field" value={values.email} onChange={(e) => set("email", e.target.value)} />}
              </Field>
            </>
          )}

          {current.id === "project" && (
            <>
              <Field label="Type of site" error={errors.siteType}>
                {(p) => (
                  <select {...p} className="field" value={values.siteType} onChange={(e) => set("siteType", e.target.value)}>
                    <option value="">Choose one…</option>
                    {SITE_TYPES.map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                  </select>
                )}
              </Field>

              <fieldset aria-describedby="features-hint">
                <legend className="text-sm font-medium text-fg">Features you want</legend>
                <p id="features-hint" className="mt-1 text-sm text-muted">
                  Pick everything that applies. Optional, but it helps us quote.
                </p>
                <div className="mt-3 grid gap-2">
                  {features.map((f) => {
                    const checked = values.features.includes(f.id);
                    return (
                      <label
                        key={f.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-btn border px-4 py-3 transition-colors duration-200 ${
                          checked ? "border-line-strong bg-line-soft" : "border-line hover:border-line-strong"
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="mt-1 size-4 shrink-0 accent-[var(--accent)]"
                          checked={checked}
                          onChange={(e) =>
                            set("features", e.target.checked ? [...values.features, f.id] : values.features.filter((id) => id !== f.id))
                          }
                        />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                            <span className="font-medium text-fg">{f.name}</span>
                            <span className="text-sm text-muted tabular-nums">{formatRange(f.price_min, f.price_max)}</span>
                          </span>
                          {f.description ? <span className="mt-0.5 block text-sm text-muted">{f.description}</span> : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <Estimate min={estMin} max={estMax} count={selected.length} />

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Budget" error={errors.budget}>
                  {(p) => (
                    <select {...p} className="field" value={values.budget} onChange={(e) => set("budget", e.target.value)}>
                      <option value="">Choose one…</option>
                      {BUDGETS.map((b) => (
                        <option key={b}>{b}</option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label="Timeline" error={errors.timeline}>
                  {(p) => (
                    <select {...p} className="field" value={values.timeline} onChange={(e) => set("timeline", e.target.value)}>
                      <option value="">Choose one…</option>
                      {TIMELINES.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  )}
                </Field>
              </div>
            </>
          )}

          {current.id === "details" && (
            <>
              <fieldset aria-describedby="links-hint">
                <legend className="text-sm font-medium text-fg">Sites you like (optional)</legend>
                <p id="links-hint" className="mt-1 text-sm text-muted">
                  Up to {MAX_LINKS} links to sites whose look or features you like.
                </p>
                <div className="mt-3 space-y-2">
                  {values.referenceLinks.map((link, i) => (
                    <div key={i}>
                      <label htmlFor={`link-${i}`} className="sr-only">
                        Reference site {i + 1}
                      </label>
                      <input
                        id={`link-${i}`}
                        type="url"
                        inputMode="url"
                        placeholder="https://"
                        className="field"
                        value={link}
                        aria-invalid={errors.referenceLinks && link.trim() && !isLikelyUrl(link) ? true : undefined}
                        aria-describedby={errors.referenceLinks ? "links-error" : undefined}
                        onChange={(e) => {
                          const copy = [...values.referenceLinks];
                          copy[i] = e.target.value;
                          set("referenceLinks", copy);
                        }}
                      />
                    </div>
                  ))}
                </div>
                {errors.referenceLinks ? (
                  <p id="links-error" className="mt-2 text-sm text-danger">
                    {errors.referenceLinks}
                  </p>
                ) : null}
              </fieldset>

              <Field
                label="Describe your project"
                hint={`What's the site for, who visits it, and what should they be able to do? (${DETAILS_MIN}–${DETAILS_MAX} characters)`}
                error={errors.details}
                counter={`${values.details.trim().length} / ${DETAILS_MAX}`}
              >
                {(p) => (
                  <textarea {...p} rows={7} className="field resize-y" maxLength={DETAILS_MAX + 200} value={values.details} onChange={(e) => set("details", e.target.value)} />
                )}
              </Field>
            </>
          )}

          {current.id === "review" && (
            <Review values={values} features={selected} estimate={{ min: estMin, max: estMax }} onEdit={goTo} />
          )}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
          {step > 0 ? (
            <button type="button" className="btn btn-ghost" onClick={back} disabled={pending}>
              <Icon name="arrowLeft" size={16} /> Back
            </button>
          ) : (
            <span />
          )}
          {current.id === "review" ? (
            <button key="send" type="submit" className="btn btn-gold" disabled={pending}>
              {pending ? "Sending…" : (
                <>
                  Send request <Icon name="arrowRight" size={16} />
                </>
              )}
            </button>
          ) : (
            <button key="next" type="submit" className="btn btn-primary">
              Next <Icon name="arrowRight" size={16} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
}

function isLikelyUrl(v: string) {
  try {
    const u = new URL(v.trim());
    return (u.protocol === "http:" || u.protocol === "https:") && u.hostname.includes(".");
  } catch {
    return false;
  }
}

function Progress({ step }: { step: number }) {
  const pct = ((step + 1) / STEPS.length) * 100;
  return (
    <div>
      <p className="text-sm text-muted">
        Step {step + 1} of {STEPS.length}: <span className="text-fg">{STEPS[step].title}</span>
      </p>
      <div
        className="mt-3 h-1.5 overflow-hidden rounded-full bg-tile"
        role="progressbar"
        aria-label="Form progress"
        aria-valuemin={1}
        aria-valuemax={STEPS.length}
        aria-valuenow={step + 1}
        aria-valuetext={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step].title}`}
      >
        <div className="h-full rounded-full bg-[var(--btn-bg)] transition-[width] duration-300 ease-precision motion-reduce:transition-none" style={{ width: `${pct}%` }} />
      </div>
      <ol className="mt-3 hidden grid-cols-4 gap-2 text-xs sm:grid">
        {STEPS.map((s, i) => (
          <li key={s.id} aria-current={i === step ? "step" : undefined} className={i <= step ? "text-fg" : "text-muted"}>
            {i + 1}. {s.title}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Estimate({ min, max, count }: { min: number; max: number; count: number }) {
  const shownMin = useTweenedNumber(min);
  const shownMax = useTweenedNumber(max);
  const final = count ? formatRange(min, max) : "Pick features to see an estimate";
  return (
    <div className="rounded-btn border border-line bg-bg px-4 py-3">
      <p className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <span className="text-sm text-muted">Estimated range</span>
        {/* The visible number animates; screen readers get only the final value. */}
        <span className="text-lg font-semibold text-fg tabular-nums" data-testid="estimate" aria-hidden="true">
          {count ? formatRange(shownMin, shownMax) : final}
        </span>
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {final}
        </span>
      </p>
      <p className="mt-1 text-xs text-muted">Final price is a custom quote.</p>
    </div>
  );
}

type ControlProps = {
  id: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
  "aria-required"?: true;
};

function Field({
  label,
  hint,
  error,
  counter,
  optional = false,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  counter?: string;
  optional?: boolean;
  children: (props: ControlProps) => ReactNode;
}) {
  const id = useId();
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const counterId = counter ? `${id}-counter` : undefined;
  const describedBy = [hintId, errorId, counterId].filter(Boolean).join(" ") || undefined;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
          {optional ? <span className="font-normal text-muted"> (optional)</span> : null}
        </label>
        {counter ? (
          <span id={counterId} className="text-xs text-muted tabular-nums">
            {counter}
          </span>
        ) : null}
      </div>
      {hint ? (
        <p id={hintId} className="mt-1 text-sm text-muted">
          {hint}
        </p>
      ) : null}
      <div className="mt-2">
        {children({
          id,
          "aria-invalid": error ? true : undefined,
          "aria-describedby": describedBy,
          "aria-required": optional ? undefined : true,
        })}
      </div>
      {error ? (
        <p id={errorId} className="mt-2 flex items-center gap-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function Review({
  values,
  features,
  estimate,
  onEdit,
}: {
  values: FormState;
  features: FeatureOption[];
  estimate: { min: number; max: number };
  onEdit: (step: number) => void;
}) {
  const links = values.referenceLinks.map((l) => l.trim()).filter(Boolean);
  const groups: { step: number; title: string; rows: [string, ReactNode][] }[] = [
    { step: 0, title: "You", rows: [["Name", values.name], ["Email", values.email]] },
    {
      step: 1,
      title: "Project",
      rows: [
        ["Site type", values.siteType],
        ["Features", features.length ? features.map((f) => f.name).join(", ") : "None selected"],
        ["Estimated range", features.length ? formatRange(estimate.min, estimate.max) : "—"],
        ["Budget", values.budget],
        ["Timeline", values.timeline],
      ],
    },
    {
      step: 2,
      title: "Details",
      rows: [
        ["Reference sites", links.length ? links.join(", ") : "None"],
        ["Description", <span key="d" className="whitespace-pre-wrap">{values.details.trim()}</span>],
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {groups.map((g) => (
        <section key={g.title} className="rounded-btn border border-line">
          <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
            <h3 className="text-sm font-semibold text-fg">{g.title}</h3>
            <button type="button" onClick={() => onEdit(g.step)} className="text-sm text-muted underline underline-offset-2 hover:text-fg">
              Edit<span className="sr-only"> {g.title.toLowerCase()}</span>
            </button>
          </div>
          <dl className="divide-y divide-line">
            {g.rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-4 py-2.5 text-sm sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted">{k}</dt>
                <dd className="break-words text-fg">{v}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      <p className="text-xs text-muted">
        By sending, you agree we can store this request to reply to you. See our{" "}
        <Link href="/privacy" className="underline underline-offset-2 hover:text-fg">
          privacy note
        </Link>
        .
      </p>
    </div>
  );
}
