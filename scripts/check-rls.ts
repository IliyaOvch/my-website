/**
 * Proves the database's Row Level Security works:
 *   1. The anon (publishable) key CANNOT read, write or delete inquiries or admins.
 *   2. The anon key cannot see unpublished projects or write content.
 *   3. A signed-in user who is NOT an admin is treated the same as anon.
 *   4. A signed-in admin CAN read inquiries.
 *   5. Anon and non-admins cannot upload to the project-images bucket.
 *
 * It creates throwaway rows and users with the service key, and deletes them at the end.
 * Usage:  npm run check:rls        (reads .env.local; exits 1 on any failure)
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

try {
  process.loadEnvFile(".env.local");
} catch {
  /* env may already be set by the shell / CI */
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !anonKey || !serviceKey) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY and SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(url, serviceKey, opts);
const anon = createClient(url, anonKey, opts);

let failures = 0;
function check(label: string, ok: boolean, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failures++;
}

/** A read is "blocked" if it errors OR returns zero rows. */
async function readBlocked(client: SupabaseClient, table: string) {
  const { data, error } = await client.from(table).select("*").limit(5);
  return { blocked: Boolean(error) || (data?.length ?? 0) === 0, detail: error ? error.message : `${data?.length ?? 0} rows` };
}

async function asUser(email: string, password: string) {
  const c = createClient(url!, anonKey!, opts);
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) throw new Error(`sign-in failed for ${email}: ${error.message}`);
  return c;
}

async function main() {
  const tag = randomUUID().slice(0, 8);
  const password = `Rls-${randomUUID()}`;
  const created = { inquiry: "", project: "", users: [] as string[] };

  try {
    // ── Fixtures (service role bypasses RLS) ──────────────────────────
    const inq = await service
      .from("inquiries")
      .insert({
        name: "RLS check",
        email: `rls-${tag}@example.test`,
        site_type: "Business",
        budget_range: "Not sure yet",
        timeline: "Flexible",
        details: "Row level security verification row. Safe to delete.",
        ip_hash: `rls-check-${tag}`,
      })
      .select("id")
      .single();
    if (inq.error) throw inq.error;
    created.inquiry = inq.data.id;

    const proj = await service
      .from("projects")
      .insert({ slug: `rls-hidden-${tag}`, title: "Hidden", category: "business", summary: "Unpublished", is_published: false })
      .select("id")
      .single();
    if (proj.error) throw proj.error;
    created.project = proj.data.id;

    const mkUser = async (kind: string) => {
      const { data, error } = await service.auth.admin.createUser({
        email: `rls-${kind}-${tag}@example.test`,
        password,
        email_confirm: true,
      });
      if (error) throw error;
      created.users.push(data.user.id);
      return data.user;
    };
    const plainUser = await mkUser("user");
    const adminUser = await mkUser("admin");
    const a = await service.from("admins").insert({ user_id: adminUser.id });
    if (a.error) throw a.error;

    // ── 1. Anonymous visitor ──────────────────────────────────────────
    for (const table of ["inquiries", "admins"]) {
      const r = await readBlocked(anon, table);
      check(`anon cannot read ${table}`, r.blocked, r.detail);
    }
    {
      const { error } = await anon.from("inquiries").insert({
        name: "x", email: "x@example.test", site_type: "x", budget_range: "x", timeline: "x",
        details: "anonymous insert attempt that must fail", ip_hash: "x",
      });
      check("anon cannot insert inquiries", Boolean(error), error?.message);
    }
    {
      const { data } = await anon.from("inquiries").update({ status: "lost" }).eq("id", created.inquiry).select();
      const after = await service.from("inquiries").select("status").eq("id", created.inquiry).single();
      check("anon cannot update inquiries", (data?.length ?? 0) === 0 && after.data?.status === "new");
    }
    {
      await anon.from("inquiries").delete().eq("id", created.inquiry);
      const still = await service.from("inquiries").select("id").eq("id", created.inquiry).maybeSingle();
      check("anon cannot delete inquiries", Boolean(still.data));
    }
    {
      const { error } = await anon.from("admins").insert({ user_id: plainUser.id });
      check("anon cannot add admins", Boolean(error), error?.message);
    }
    {
      const { data } = await anon.from("projects").select("id").eq("id", created.project);
      check("anon cannot see unpublished projects", (data?.length ?? 0) === 0);
      const pub = await anon.from("projects").select("id").eq("is_published", true);
      check("anon CAN see published projects", (pub.data?.length ?? 0) > 0, `${pub.data?.length ?? 0} rows`);
    }
    {
      const { error } = await anon.from("projects").insert({ slug: `anon-${tag}`, title: "x", category: "business", summary: "x" });
      check("anon cannot insert projects", Boolean(error), error?.message);
      const { error: e2 } = await anon.from("pricing_features").insert({ name: "x", price_min: 1, price_max: 2 });
      check("anon cannot insert pricing", Boolean(e2), e2?.message);
      const { error: e3 } = await anon.from("testimonials").insert({ quote: "fake", name: "fake", rating: 5 });
      check("anon cannot insert testimonials", Boolean(e3), e3?.message);
    }
    {
      const { error } = await anon.storage.from("project-images").upload(`rls-${tag}.png`, new Blob(["x"], { type: "image/png" }));
      check("anon cannot upload images", Boolean(error), error?.message);
    }

    // ── 2. Signed-in, but NOT an admin ────────────────────────────────
    const user = await asUser(plainUser.email!, password);
    {
      const r = await readBlocked(user, "inquiries");
      check("non-admin cannot read inquiries", r.blocked, r.detail);
      const { data } = await user.from("admins").select("user_id");
      check("non-admin sees no admin rows", (data?.length ?? 0) === 0);
      const { error } = await user.from("admins").insert({ user_id: plainUser.id });
      check("non-admin cannot make themselves admin", Boolean(error), error?.message);
      const { data: upd } = await user.from("projects").update({ title: "hacked" }).eq("is_published", true).select();
      check("non-admin cannot edit projects", (upd?.length ?? 0) === 0);
      const { error: up } = await user.storage
        .from("project-images")
        .upload(`rls-user-${tag}.png`, new Blob(["x"], { type: "image/png" }));
      check("non-admin cannot upload images", Boolean(up), up?.message);
      const { error: rpc } = await user.schema("private" as "public").rpc("is_admin" as never);
      check("is_admin() is not callable over the API", Boolean(rpc), rpc?.message);
    }

    // ── 3. Admin ──────────────────────────────────────────────────────
    const admin = await asUser(adminUser.email!, password);
    {
      const { data, error } = await admin.from("inquiries").select("id").eq("id", created.inquiry);
      check("admin CAN read inquiries", !error && (data?.length ?? 0) === 1, error?.message);
      const { data: hidden } = await admin.from("projects").select("id").eq("id", created.project);
      check("admin CAN see unpublished projects", (hidden?.length ?? 0) === 1);
    }
  } finally {
    // ── Cleanup ───────────────────────────────────────────────────────
    if (created.inquiry) await service.from("inquiries").delete().eq("id", created.inquiry);
    if (created.project) await service.from("projects").delete().eq("id", created.project);
    for (const id of created.users) await service.auth.admin.deleteUser(id);
    await service.from("inquiries").delete().like("ip_hash", "x");
    await service.storage.from("project-images").remove([`rls-${tag}.png`, `rls-user-${tag}.png`]);
  }

  console.log(failures ? `\n${failures} check(s) FAILED` : "\nAll RLS checks passed.");
  process.exit(failures ? 1 : 0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
