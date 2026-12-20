import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, Notice, StatusPill, TextLink } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";

export const metadata: Metadata = { title: "Overview" };

export default async function AdminHome() {
  const { supabase } = await requireAdmin();
  const [newQ, projects, published, placeholders, testimonials, latest] = await Promise.all([
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("pricing_features").select("id", { count: "exact", head: true }).eq("is_placeholder", true),
    supabase.from("testimonials").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("inquiries").select("id, name, site_type, status, created_at").order("created_at", { ascending: false }).limit(5),
  ]);
  const samples = await supabase.from("projects").select("id", { count: "exact", head: true }).eq("is_sample", true).eq("is_published", true);

  const stats = [
    { label: "New inquiries", value: newQ.count ?? 0, href: "/admin/inquiries?status=new" },
    { label: "Published projects", value: `${published.count ?? 0} / ${projects.count ?? 0}`, href: "/admin/projects" },
    { label: "Placeholder prices", value: placeholders.count ?? 0, href: "/admin/pricing" },
    { label: "Published testimonials", value: testimonials.count ?? 0, href: "/admin/testimonials" },
  ];

  return (
    <>
      <AdminPageHeader title="Overview" />
      <div className="mt-6 space-y-3">
        {placeholders.count ? (
          <Notice tone="todo">
            <strong className="font-semibold">TODO: set real prices.</strong> {placeholders.count} pricing features still use
            placeholder numbers. <TextLink href="/admin/pricing">Update pricing</TextLink>
          </Notice>
        ) : null}
        {samples.count ? (
          <Notice>
            {samples.count} published sample {samples.count === 1 ? "project is" : "projects are"} labelled &ldquo;Sample project&rdquo; on
            the site. Replace or unpublish them once you have real work. <TextLink href="/admin/projects">Manage projects</TextLink>
          </Notice>
        ) : null}
      </div>

      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <li key={s.label}>
            <Link href={s.href} className="card block p-5 hover:border-line-strong">
              <span className="block text-sm text-muted">{s.label}</span>
              <span className="mt-1 block text-2xl font-semibold tabular-nums">{s.value}</span>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="text-h3 mt-10">Latest inquiries</h2>
      {latest.data?.length ? (
        <ul className="mt-3 divide-y divide-line rounded-card border border-line bg-card">
          {latest.data.map((q) => (
            <li key={q.id}>
              <Link href={`/admin/inquiries/${q.id}`} className="flex items-center justify-between gap-4 p-4 hover:bg-line-soft">
                <span>
                  <span className="font-medium text-fg">{q.name}</span>
                  <span className="text-sm text-muted"> · {q.site_type}</span>
                </span>
                <StatusPill status={q.status} />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted">No inquiries yet. Share your /start link to get the first one.</p>
      )}
    </>
  );
}
