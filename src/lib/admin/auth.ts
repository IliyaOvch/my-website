import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

/**
 * Second admin check (after proxy.ts; RLS is the third).
 * Use at the top of every admin page AND every admin Server Action:
 * actions are public HTTP endpoints, so they must authorise themselves.
 */
export async function requireAdmin() {
  // Auth checks read the clock (token expiry), so wait for the real request
  // instead of letting the prerender evaluate Date.now().
  await connection();
  if (!isSupabaseConfigured()) redirect("/admin/login");
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/admin/login");

  const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
  if (!row) redirect("/admin/login?error=not-admin");

  return { supabase, userId, email: (data?.claims?.email as string | undefined) ?? "" };
}
