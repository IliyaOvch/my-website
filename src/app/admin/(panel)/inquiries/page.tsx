import type { Metadata } from "next";
import Link from "next/link";
import { AdminPageHeader, Notice, STATUS_LABELS, StatusPill } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { requireAdmin } from "@/lib/admin/auth";
import { formatRange } from "@/lib/format";

export const metadata: Metadata = { title: "Inquiries" };

const dateFmt = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const { supabase } = await requireAdmin();
  const sp = await searchParams;
  const status = typeof sp.status === "string" && sp.status in STATUS_LABELS ? sp.status : null;

  let query = supabase
    .from("inquiries")
    .select("id, name, email, site_type, budget_range, estimated_min, estimated_max, status, created_at")
    .order("created_at", { ascending: false })
    .limit(200);
  if (status) query = query.eq("status", status);
  const { data: rows, error } = await query;

  const filters = [{ value: null, label: "All" }, ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))];

  return (
    <>
      <AdminPageHeader
        title="Inquiries"
        description="Website requests from the /start form, newest first. Times are UTC."
        action={
          // A plain <a>, not <Link>: it's a file download, so no prefetching.
          <a href={status ? `/admin/inquiries/export?status=${status}` : "/admin/inquiries/export"} className="btn btn-ghost btn-sm" download>
            <Icon name="download" size={16} /> Export CSV{status ? ` (${STATUS_LABELS[status]})` : ""}
          </a>
        }
      />
      {sp.deleted ? (
        <div className="mt-6">
          <Notice tone="success">Inquiry deleted.</Notice>
        </div>
      ) : null}
      <nav aria-label="Filter by status" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          {filters.map((f) => (
            <li key={f.label}>
              <Link
                href={f.value ? `/admin/inquiries?status=${f.value}` : "/admin/inquiries"}
                aria-current={status === f.value ? "page" : undefined}
                className="inline-flex h-8 items-center rounded-full border border-line px-3 text-sm text-muted hover:text-fg aria-[current=page]:border-transparent aria-[current=page]:bg-[var(--btn-bg)] aria-[current=page]:text-[var(--btn-ink)]"
              >
                {f.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {error ? (
        <div className="mt-6">
          <Notice tone="error">Couldn&apos;t load inquiries: {error.message}</Notice>
        </div>
      ) : null}
      {rows?.length ? (
        <ul className="mt-6 divide-y divide-line rounded-card border border-line bg-card">
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/inquiries/${r.id}`} className="grid gap-1 p-4 hover:bg-line-soft sm:grid-cols-12 sm:items-center sm:gap-4">
                <span className="sm:col-span-4">
                  <span className="block font-medium text-fg">{r.name}</span>
                  <span className="block truncate text-sm text-muted">{r.email}</span>
                </span>
                <span className="text-sm text-muted sm:col-span-3">
                  {r.site_type} · {r.budget_range}
                </span>
                <span className="text-sm text-muted tabular-nums sm:col-span-2">
                  {r.estimated_min != null && r.estimated_max != null ? formatRange(r.estimated_min, r.estimated_max) : "—"}
                </span>
                <span className="sm:col-span-1">
                  <StatusPill status={r.status} />
                </span>
                <time className="text-xs text-muted sm:col-span-2 sm:text-right" dateTime={r.created_at}>
                  {dateFmt.format(new Date(r.created_at))}
                </time>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card mt-6 p-10 text-center">
          <p className="text-fg">{status ? `No ${STATUS_LABELS[status].toLowerCase()} inquiries.` : "No inquiries yet."}</p>
          <p className="mt-1 text-sm text-muted">New requests from the project form show up here.</p>
        </div>
      )}
    </>
  );
}
