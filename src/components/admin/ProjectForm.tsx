"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { saveProject, type ProjectFormState } from "@/app/admin/(panel)/projects/actions";
import { CATEGORIES } from "@/lib/categories";
import type { Project } from "@/lib/data/projects";
import { slugify } from "@/lib/slug";
import { FieldError, Notice } from "./ui";
import { ImageUpload } from "./ImageUpload";

export function ProjectForm({ project, nextOrder }: { project?: Project; nextOrder: number }) {
  const [state, action, pending] = useActionState<ProjectFormState, FormData>(saveProject, {});
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));
  const fe = state.fieldErrors ?? {};

  const input = (name: string, label: string, opts: { defaultValue?: string | null; hint?: string; type?: string; required?: boolean } = {}) => (
    <div>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
        {opts.required ? null : <span className="font-normal text-muted"> (optional)</span>}
      </label>
      {opts.hint ? (
        <p id={`${name}-hint`} className="mt-0.5 text-xs text-muted">
          {opts.hint}
        </p>
      ) : null}
      <input
        id={name}
        name={name}
        type={opts.type ?? "text"}
        defaultValue={opts.defaultValue ?? ""}
        className="field mt-1.5"
        aria-invalid={fe[name] ? true : undefined}
        aria-describedby={[opts.hint ? `${name}-hint` : "", fe[name] ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined}
      />
      <FieldError id={`${name}-error`} message={fe[name]} />
    </div>
  );

  const textarea = (name: string, label: string, defaultValue: string, hint?: string, rows = 4) => (
    <div>
      <label htmlFor={name} className="text-sm font-medium">
        {label} <span className="font-normal text-muted">(optional)</span>
      </label>
      {hint ? (
        <p id={`${name}-hint`} className="mt-0.5 text-xs text-muted">
          {hint}
        </p>
      ) : null}
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="field mt-1.5"
        aria-invalid={fe[name] ? true : undefined}
        aria-describedby={[hint ? `${name}-hint` : "", fe[name] ? `${name}-error` : ""].filter(Boolean).join(" ") || undefined}
      />
      <FieldError id={`${name}-error`} message={fe[name]} />
    </div>
  );

  return (
    <form action={action} className="mt-8 space-y-8" noValidate>
      {project ? <input type="hidden" name="id" value={project.id} /> : null}
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}

      <section className="card space-y-5 p-6">
        <h2 className="text-h3">Basics</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="title" className="text-sm font-medium">
              Title
            </label>
            <input
              id="title"
              name="title"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
              className="field mt-1.5"
              aria-invalid={fe.title ? true : undefined}
              aria-describedby={fe.title ? "title-error" : undefined}
            />
            <FieldError id="title-error" message={fe.title} />
          </div>
          <div>
            <label htmlFor="slug" className="text-sm font-medium">
              URL slug
            </label>
            <div className="mt-1.5 flex items-center rounded-btn border border-line bg-bg focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-fg">
              <span className="pl-3 text-sm text-muted">/work/</span>
              <input
                id="slug"
                name="slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                className="min-h-11 w-full bg-transparent px-1 py-2 text-fg outline-none"
                aria-invalid={fe.slug ? true : undefined}
                aria-describedby={`slug-hint${fe.slug ? " slug-error" : ""}`}
              />
            </div>
            <p id="slug-hint" className="mt-1 text-xs text-muted">
              Filled in from the title. You can edit it.
            </p>
            <FieldError id="slug-error" message={fe.slug} />
          </div>
          <div>
            <label htmlFor="category" className="text-sm font-medium">
              Category
            </label>
            <select id="category" name="category" defaultValue={project?.category ?? ""} className="field mt-1.5" aria-invalid={fe.category ? true : undefined}>
              <option value="">Choose…</option>
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <FieldError id="category-error" message={fe.category} />
          </div>
          {input("client_type", "Client type", { defaultValue: project?.client_type, hint: 'e.g. "Neighborhood café"' })}
        </div>
        {input("summary", "One-line summary", { defaultValue: project?.summary, required: true, hint: "Shown on cards. Up to 240 characters." })}
      </section>

      <section className="card space-y-5 p-6">
        <h2 className="text-h3">Case study</h2>
        {textarea("problem", "The problem", project?.problem ?? "")}
        {textarea("solution", "What we built", project?.solution ?? "")}
        {textarea("features", "Features", (project?.features ?? []).join("\n"), "One per line.", 5)}
        {input("stack", "Stack", { defaultValue: (project?.stack ?? []).join(", "), hint: "Comma separated, e.g. Next.js, Tailwind CSS, Supabase" })}
        {textarea("results", "Results", project?.results ?? "", "Only real, measurable results. Leave empty if you don't have any yet.")}
        {input("live_url", "Live site URL", { defaultValue: project?.live_url, type: "url", hint: 'Shows a "Visit live site" button.' })}
      </section>

      <section className="card space-y-6 p-6">
        <h2 className="text-h3">Images</h2>
        <ImageUpload name="cover_image" label="Cover image" initial={project?.cover_image ? [project.cover_image] : []} />
        <ImageUpload name="gallery" label="Gallery" multiple initial={project?.gallery ?? []} />
        <FieldError id="images-error" message={fe.cover_image ?? fe.gallery} />
      </section>

      <section className="card grid gap-5 p-6 sm:grid-cols-3">
        <h2 className="text-h3 sm:col-span-3">Visibility</h2>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="is_published" defaultChecked={project?.is_published ?? false} className="mt-1 size-4 accent-[var(--accent)]" />
          <span>
            <span className="text-sm font-medium">Published</span>
            <span className="block text-xs text-muted">Visible on the public site.</span>
          </span>
        </label>
        <label className="flex items-start gap-3">
          <input type="checkbox" name="is_sample" defaultChecked={project?.is_sample ?? false} className="mt-1 size-4 accent-[var(--accent)]" />
          <span>
            <span className="text-sm font-medium">Sample project</span>
            <span className="block text-xs text-muted">Adds a &ldquo;Sample project&rdquo; label. Use for anything that isn&apos;t a real client.</span>
          </span>
        </label>
        <div>
          <label htmlFor="sort_order" className="text-sm font-medium">
            Order
          </label>
          <input id="sort_order" name="sort_order" type="number" defaultValue={project?.sort_order ?? nextOrder} className="field mt-1.5" aria-describedby="sort-hint" />
          <p id="sort-hint" className="mt-1 text-xs text-muted">
            Lower numbers show first.
          </p>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving…" : project ? "Save changes" : "Create project"}
        </button>
        <Link href="/admin/projects" className="btn btn-ghost">
          Cancel
        </Link>
        {state.error ? <span className="text-sm text-danger">{state.error}</span> : null}
      </div>
    </form>
  );
}
