import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmSubmit } from "@/components/admin/ConfirmSubmit";
import { AdminPageHeader, STATUS_LABELS, StatusPill } from "@/components/admin/ui";
import { Icon } from "@/components/ui/Icon";
import { site } from "@/config/site";
import { requireAdmin } from "@/lib/admin/auth";
import { formatRange } from "@/lib/format";
import { deleteInquiry, setInquiryStatus } from "../actions";

export const metadata: Metadata = { title: "Inquiry" };

const dateFmt = new Intl.DateTimeFormat("en-US", { dateStyle: "full", timeStyle: "short", timeZone: "UTC" });

export default async function InquiryPage({ params }: PageProps<"/admin/inquiries/[id]">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { data: q } = await supabase.from("inquiries").select("*").eq("id", id).maybeSingle();
  if (!q) notFound();

  const subject = encodeURIComponent(`Re: your website request to ${site.name}`);
  const body = encodeURIComponent(`Hi ${q.name.split(" ")[0]},\n\nThanks for getting in touch about your ${q.site_type.toLowerCase()} site.\n\n`);
  const rows: [string, React.ReactNode][] = [
    ["Email", <a key="e" href={`mailto:${q.email}`} className="underline underline-offset-2">{q.email}</a>],
    ["Site type", q.site_type],
    ["Features", q.features.length ? q.features.join(", ") : "None selected"],
    ["Estimated range", q.estimated_min != null && q.estimated_max != null ? formatRange(q.estimated_min, q.estimated_max) : "—"],
    ["Budget", q.budget_range],
    ["Timeline", q.timeline],
    [
      "Reference sites",
      q.reference_links.length ? (
        <ul key="l" className="space-y-1">
          {q.reference_links.map((l) => (
            <li key={l}>
              <a href={l} target="_blank" rel="noopener noreferrer nofollow" className="break-all underline underline-offset-2">
                {l}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        "None"
      ),
    ],
    ["Received", <time key="t" dateTime={q.created_at}>{dateFmt.format(new Date(q.created_at))} UTC</time>],
  ];

  return (
    <>
      <Link href="/admin/inquiries" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-fg">
        <Icon name="arrowLeft" size={16} /> All inquiries
      </Link>
      <div className="mt-4">
        <AdminPageHeader
          title={q.name}
          description={<StatusPill status={q.status} />}
          action={
            <a href={`mailto:${q.email}?subject=${subject}&body=${body}`} className="btn btn-primary">
              <Icon name="mail" size={16} /> Reply by email
            </a>
          }
        />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <dl className="card divide-y divide-line">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 px-5 py-3 text-sm sm:grid-cols-[10rem_1fr]">
                <dt className="text-muted">{k}</dt>
                <dd className="text-fg">{v}</dd>
              </div>
            ))}
          </dl>
          <section className="card p-5">
            <h2 className="text-eyebrow text-muted">Project description</h2>
            <p className="mt-3 whitespace-pre-wrap text-fg">{q.details}</p>
          </section>
        </div>

        <aside className="space-y-4">
          <form action={setInquiryStatus} className="card space-y-3 p-5">
            <input type="hidden" name="id" value={q.id} />
            <label htmlFor="status" className="text-sm font-medium">
              Status
            </label>
            <select id="status" name="status" defaultValue={q.status} className="field">
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
            <button type="submit" className="btn btn-primary w-full">
              Update status
            </button>
          </form>
          <form action={deleteInquiry} className="px-1">
            <input type="hidden" name="id" value={q.id} />
            <ConfirmSubmit message={`Delete the request from ${q.name}? This can't be undone.`} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-danger">
              <Icon name="trash" size={14} /> Delete this inquiry
            </ConfirmSubmit>
          </form>
        </aside>
      </div>
    </>
  );
}
