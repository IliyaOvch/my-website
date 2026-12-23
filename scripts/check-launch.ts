/**
 * Lists what still needs doing before the site goes live: placeholder name,
 * email and prices, sample projects, and missing settings. Changes nothing.
 * Usage:  npm run check:launch     (reads .env.local; exits 1 if anything is left)
 */
import { createClient } from "@supabase/supabase-js";
import { site } from "../src/config/site";

try {
  process.loadEnvFile(".env.local");
} catch {
  /* env may already be set by the shell */
}

const env = process.env;
let todo = 0;
function check(ok: boolean, done: string, fix: string) {
  console.log(ok ? `  OK    ${done}` : `  TODO  ${fix}`);
  if (!ok) todo++;
}

async function main() {
  console.log("\nBusiness details (src/config/site.ts)");
  check(site.name !== "Studio Name", `Name: ${site.name}`, 'Replace the placeholder name "Studio Name".');
  check(!site.email.endsWith("@example.com"), `Email: ${site.email}`, `Replace the placeholder email ${site.email}.`);

  console.log("\nSettings (.env.local here; set the same ones in Vercel)");
  const url = env.NEXT_PUBLIC_SITE_URL ?? "";
  check(url.startsWith("https://"), `Site address: ${url}`, "Set NEXT_PUBLIC_SITE_URL to your https:// address.");
  check(
    Boolean(env.RESEND_API_KEY && env.INQUIRY_NOTIFY_EMAIL),
    "New requests are emailed to you",
    "Set RESEND_API_KEY and INQUIRY_NOTIFY_EMAIL so new requests reach your inbox.",
  );
  check(Boolean(env.IP_HASH_SALT), "Rate-limit secret is set", "Set IP_HASH_SALT (openssl rand -hex 32).");

  console.log("\nContent");
  const { NEXT_PUBLIC_SUPABASE_URL: dbUrl, SUPABASE_SERVICE_ROLE_KEY: key } = env;
  if (!dbUrl || !key) {
    check(false, "", "Supabase isn't connected: the site shows sample projects and placeholder prices, and the admin is off.");
  } else {
    const db = createClient(dbUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const [samples, prices, admins] = await Promise.all([
      db.from("projects").select("title").eq("is_published", true).eq("is_sample", true),
      db.from("pricing_features").select("name").eq("is_published", true).eq("is_placeholder", true),
      db.from("admins").select("user_id"),
    ]);
    const error = samples.error ?? prices.error ?? admins.error;
    if (error) throw new Error(`Couldn't read the database: ${error.message}`);
    const list = (names: string[]) => names.join(", ");
    check(!samples.data!.length, "No sample projects are published", `Replace or unpublish sample projects: ${list(samples.data!.map((p) => p.title))}.`);
    check(!prices.data!.length, "Prices are confirmed", `Confirm placeholder prices: ${list(prices.data!.map((p) => p.name))}.`);
    check(admins.data!.length > 0, "An admin account exists", "Create your admin account (see the README).");
  }

  console.log(todo ? `\n${todo} thing${todo === 1 ? "" : "s"} left before launch.\n` : "\nReady to launch.\n");
  process.exitCode = todo ? 1 : 0;
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exitCode = 1;
});
