import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { AdminPageHeader, Notice } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin/auth";
import { deleteTestimonial } from "./actions";

export const metadata: Metadata = { title: "Testimonials" };

export default async function TestimonialsPage({ searchParams }: PageProps<"/admin/testimonials">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const { data: items } = await supabase.from("testimonials").select("*").order("sort_order").order("created_at", { ascending: false });

  return (
    <>
      <AdminPageHeader
        title="Testimonials"
        description="Real quotes from real clients. Hidden on the site until at least one is published."
        action={
          <Link href="/admin/testimonials/new" className="btn btn-primary">
            <Icon name="plus" size={16} /> New testimonial
          </Link>
        }
      />
      <div className="mt-6 space-y-3">
        {sp.saved ? <Notice tone="success">Testimonial saved.</Notice> : null}
        {sp.deleted ? <Notice tone="success">Testimonial deleted.</Notice> : null}
      </div>
      {items?.length ? (
        <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
          {items.map((t) => (
            <li key={t.id} className="flex flex-wrap items-start gap-4 p-4">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-fg">&ldquo;{t.quote}&rdquo;</p>
                <p className="mt-1 text-sm text-muted">
                  {t.name}
                  {t.project_label ? ` · ${t.project_label}` : ""} · {t.rating}/5
                </p>
              </div>
              <span className={`pill ${t.is_published ? "pill-success" : "pill-muted"}`}>{t.is_published ? "Published" : "Hidden"}</span>
              <Link href={`/admin/testimonials/${t.id}`} className="btn btn-ghost btn-sm">
                Edit
              </Link>
              <form action={deleteTestimonial}>
                <input type="hidden" name="id" value={t.id} />
                <ConfirmSubmit message="Delete this testimonial?" className="btn btn-ghost btn-sm px-2.5 text-danger">
                  <Icon name="trash" size={16} />
                  <span className="sr-only">Delete testimonial from {t.name}</span>
                </ConfirmSubmit>
              </form>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-6 p-10 text-center">
          <p className="text-fg">No testimonials yet.</p>
          <p className="mt-1 text-sm text-muted">When a client is happy, ask if you can quote them and add it here.</p>
        </div>
      )}
    </>
  );
}
