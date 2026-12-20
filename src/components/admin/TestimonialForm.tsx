"use client";

import Link from "next/link";
import { useActionState } from "react";
import { saveTestimonial, type TestimonialState } from "@/app/admin/(panel)/testimonials/actions";
import type { Testimonial } from "@/lib/data/testimonials";
import { FieldError, Notice } from "./ui";

export function TestimonialForm({ testimonial }: { testimonial?: Testimonial }) {
  const [state, action, pending] = useActionState<TestimonialState, FormData>(saveTestimonial, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={action} className="card mt-8 space-y-5 p-6" noValidate>
      {testimonial ? <input type="hidden" name="id" value={testimonial.id} /> : null}
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      <Notice>Only add real testimonials from real clients, with their permission.</Notice>
      <div>
        <label htmlFor="quote" className="text-sm font-medium">
          Quote
        </label>
        <textarea id="quote" name="quote" rows={4} defaultValue={testimonial?.quote} className="field mt-1.5" aria-invalid={fe.quote ? true : undefined} aria-describedby={fe.quote ? "quote-error" : undefined} />
        <FieldError id="quote-error" message={fe.quote} />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm font-medium">
            Name
          </label>
          <input id="name" name="name" defaultValue={testimonial?.name} className="field mt-1.5" aria-invalid={fe.name ? true : undefined} aria-describedby={fe.name ? "name-error" : undefined} />
          <FieldError id="name-error" message={fe.name} />
        </div>
        <div>
          <label htmlFor="project_label" className="text-sm font-medium">
            What they got <span className="font-normal text-muted">(optional)</span>
          </label>
          <input id="project_label" name="project_label" defaultValue={testimonial?.project_label ?? ""} placeholder="e.g. Café website" className="field mt-1.5" />
        </div>
        <div>
          <label htmlFor="rating" className="text-sm font-medium">
            Rating
          </label>
          <select id="rating" name="rating" defaultValue={String(testimonial?.rating ?? 5)} className="field mt-1.5">
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} {r === 1 ? "star" : "stars"}
              </option>
            ))}
          </select>
          <FieldError id="rating-error" message={fe.rating} />
        </div>
        <div>
          <label htmlFor="sort_order" className="text-sm font-medium">
            Order
          </label>
          <input id="sort_order" name="sort_order" type="number" defaultValue={testimonial?.sort_order ?? 0} className="field mt-1.5" />
        </div>
      </div>
      <label className="flex items-start gap-3">
        <input type="checkbox" name="is_published" defaultChecked={testimonial?.is_published ?? false} className="mt-1 size-4 accent-[var(--accent)]" />
        <span>
          <span className="text-sm font-medium">Published</span>
          <span className="block text-xs text-muted">Off by default. The testimonials section only appears on the home page when at least one is published.</span>
        </span>
      </label>
      <div className="flex gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : testimonial ? "Save changes" : "Add testimonial"}
        </button>
        <Link href="/admin/testimonials" className="btn btn-ghost">
          Cancel
        </Link>
      </div>
    </form>
  );
}
