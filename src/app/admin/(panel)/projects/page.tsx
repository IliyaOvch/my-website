import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { AdminPageHeader, Notice } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin/auth";
import { categoryLabel } from "@/lib/categories";
import { deleteProject, moveProject, togglePublished } from "./actions";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsAdminPage({ searchParams }: PageProps<"/admin/projects">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, slug, title, category, cover_image, is_sample, is_published, sort_order")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description="Your portfolio. Order here is the order on /work."
        action={
          <Link href="/admin/projects/new" className="btn btn-primary">
            <Icon name="plus" size={16} /> New project
          </Link>
        }
      />
      <div className="mt-6 space-y-3">
        {typeof sp.saved === "string" ? <Notice tone="success">Saved &ldquo;{sp.saved}&rdquo;.</Notice> : null}
        {sp.deleted ? <Notice tone="success">Project deleted.</Notice> : null}
        {error ? <Notice tone="error">Couldn&apos;t load projects: {error.message}</Notice> : null}
      </div>

      {projects?.length ? (
        <ol className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
          {projects.map((p, i) => (
            <li key={p.id} className="flex flex-wrap items-center gap-4 p-4">
              <span className="w-6 text-center text-sm text-muted tabular-nums">{i + 1}</span>
              <div className="h-12 w-20 shrink-0 overflow-hidden rounded-md border border-line bg-tile">
                {p.cover_image ? <Image src={p.cover_image} alt="" width={160} height={100} className="h-full w-full object-cover" /> : null}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/projects/${p.id}`} className="font-medium text-fg hover:underline">
                  {p.title}
                </Link>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  <span className="pill pill-muted">{categoryLabel(p.category)}</span>
                  {p.is_sample ? <span className="pill border border-dashed border-line-strong text-muted">Sample</span> : null}
                  <span className={`pill ${p.is_published ? "pill-success" : "pill-muted"}`}>{p.is_published ? "Published" : "Draft"}</span>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <form action={moveProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="dir" value="up" />
                  <button className="btn btn-ghost btn-sm px-2.5" disabled={i === 0} aria-label={`Move ${p.title} up`}>
                    ↑
                  </button>
                </form>
                <form action={moveProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="dir" value="down" />
                  <button className="btn btn-ghost btn-sm px-2.5" disabled={i === projects.length - 1} aria-label={`Move ${p.title} down`}>
                    ↓
                  </button>
                </form>
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="next" value={String(!p.is_published)} />
                  <button className="btn btn-ghost btn-sm">{p.is_published ? "Unpublish" : "Publish"}</button>
                </form>
                <Link href={`/admin/projects/${p.id}`} className="btn btn-ghost btn-sm">
                  Edit
                </Link>
                <form action={deleteProject}>
                  <input type="hidden" name="id" value={p.id} />
                  <ConfirmSubmit message={`Delete "${p.title}"? This can't be undone.`} className="btn btn-ghost btn-sm px-2.5 text-danger">
                    <Icon name="trash" size={16} />
                    <span className="sr-only">Delete {p.title}</span>
                  </ConfirmSubmit>
                </form>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="card mt-6 p-10 text-center">
          <p className="text-fg">No projects yet.</p>
          <p className="mt-1 text-sm text-muted">Add your first one and it will appear on /work once published.</p>
          <Link href="/admin/projects/new" className="btn btn-primary mt-4">
            New project
          </Link>
        </div>
      )}
    </>
  );
}
