"use client";

import { useActionState, useEffect, useRef } from "react";
import { savePricing, type PricingRowState } from "@/app/admin/(panel)/pricing/actions";
import type { PricingFeature } from "@/lib/data/pricing";

/** One editable pricing feature. A new row (no feature) resets after saving. */
export function PricingRow({ feature, nextOrder }: { feature?: PricingFeature; nextOrder?: number }) {
  const [state, action, pending] = useActionState<PricingRowState, FormData>(savePricing, {});
  const formRef = useRef<HTMLFormElement>(null);
  const key = feature?.id ?? "new";

  useEffect(() => {
    if (state.ok && !feature) formRef.current?.reset();
  }, [state, feature]);

  return (
    <form ref={formRef} action={action} className="grid gap-3 p-4 md:grid-cols-12 md:items-end" aria-label={feature ? `Edit ${feature.name}` : "Add a feature"}>
      {feature ? <input type="hidden" name="id" value={feature.id} /> : null}
      <div className="md:col-span-3">
        <label htmlFor={`name-${key}`} className="text-xs font-medium text-muted">
          Name
        </label>
        <input id={`name-${key}`} name="name" defaultValue={feature?.name} className="field mt-1" required />
      </div>
      <div className="md:col-span-4">
        <label htmlFor={`desc-${key}`} className="text-xs font-medium text-muted">
          Description
        </label>
        <input id={`desc-${key}`} name="description" defaultValue={feature?.description ?? ""} className="field mt-1" />
      </div>
      <div className="md:col-span-1">
        <label htmlFor={`min-${key}`} className="text-xs font-medium text-muted">
          Min $
        </label>
        <input id={`min-${key}`} name="price_min" type="number" min={0} step={1} defaultValue={feature?.price_min} className="field mt-1 px-2" required />
      </div>
      <div className="md:col-span-1">
        <label htmlFor={`max-${key}`} className="text-xs font-medium text-muted">
          Max $
        </label>
        <input id={`max-${key}`} name="price_max" type="number" min={0} step={1} defaultValue={feature?.price_max} className="field mt-1 px-2" required />
      </div>
      <div className="md:col-span-1">
        <label htmlFor={`order-${key}`} className="text-xs font-medium text-muted">
          Order
        </label>
        <input id={`order-${key}`} name="sort_order" type="number" defaultValue={feature?.sort_order ?? nextOrder} className="field mt-1 px-2" />
      </div>
      <div className="flex items-center gap-3 md:col-span-2 md:justify-end">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="is_published" defaultChecked={feature?.is_published ?? true} className="size-4 accent-[var(--accent)]" />
          Public
        </label>
        <button type="submit" className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? "Saving…" : feature ? "Save" : "Add"}
        </button>
      </div>
      <div className="md:col-span-12" aria-live="polite">
        {feature?.is_placeholder && !state.ok ? <span className="pill pill-gold">TODO: set real price</span> : null}
        {state.error ? <p className="text-sm text-danger">{state.error}</p> : null}
        {state.ok ? <p className="text-sm text-success">Saved.</p> : null}
      </div>
    </form>
  );
}
