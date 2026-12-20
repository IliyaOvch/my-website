/**
 * Creates (or promotes) an admin user in the Supabase project from .env.local.
 *
 *   npm run create-admin -- you@example.com "a-long-password"
 */
import { createClient } from "@supabase/supabase-js";

const [, , email, password] = process.argv;
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

async function main() {
  if (!email || !password) throw new Error('Usage: npm run create-admin -- you@example.com "a-long-password"');
  if (password.length < 10) throw new Error("Use a password of at least 10 characters.");
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first.");

  const db = createClient(url, key, { auth: { persistSession: false } });
  const created = await db.auth.admin.createUser({ email, password, email_confirm: true });
  let userId = created.data.user?.id;
  if (created.error) {
    // Already exists: find the user and just make sure they're an admin.
    const { data, error } = await db.auth.admin.listUsers({ perPage: 1000 });
    if (error) throw error;
    userId = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase())?.id;
    if (!userId) throw created.error;
    console.log("User already exists; the password was not changed.");
  }
  const { error } = await db.from("admins").upsert({ user_id: userId! });
  if (error) throw error;
  console.log(`${email} is an admin. Sign in at /admin.`);
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});
