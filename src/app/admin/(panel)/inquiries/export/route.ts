import { STATUS_LABELS } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin/auth";
import { toCsv } from "@/lib/csv";

/** GET /admin/inquiries/export[?status=new]: every matching inquiry as a CSV download. Admins only. */
export async function GET(request: Request) {
  const { supabase } = await requireAdmin();
  const statusParam = new URL(request.url).searchParams.get("status");
  const status = statusParam && statusParam in STATUS_LABELS ? statusParam : null;

  let query = supabase
    .from("inquiries")
    .select("created_at, status, name, email, site_type, features, budget_range, timeline, estimated_min, estimated_max, reference_links, details, id")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  if (error) return new Response(`Couldn't export inquiries: ${error.message}`, { status: 500 });

  const csv = toCsv([
    ["Received (UTC)", "Status", "Name", "Email", "Site type", "Features", "Budget", "Timeline", "Estimate min", "Estimate max", "Reference sites", "Details", "ID"],
    ...data.map((r) => [
      r.created_at.replace("T", " ").slice(0, 19),
      STATUS_LABELS[r.status] ?? r.status,
      r.name,
      r.email,
      r.site_type,
      r.features.join("; "),
      r.budget_range,
      r.timeline,
      r.estimated_min,
      r.estimated_max,
      r.reference_links.join(" "),
      r.details,
      r.id,
    ]),
  ]);

  const date = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inquiries-${status ?? "all"}-${date}.csv"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
