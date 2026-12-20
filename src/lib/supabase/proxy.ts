import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";
import { supabasePublishableKey, supabaseUrl } from "./env";

/**
 * Refreshes the auth session cookie and returns who is signed in and whether they are an admin.
 * This is the FIRST of three admin checks (proxy → admin layout → database RLS).
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(supabaseUrl(), supabasePublishableKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  // getClaims() verifies the JWT; don't put code between createServerClient and this call.
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub ?? null;

  let isAdmin = false;
  if (userId) {
    const { data: row } = await supabase.from("admins").select("user_id").eq("user_id", userId).maybeSingle();
    isAdmin = Boolean(row);
  }

  return { response, userId, isAdmin };
}
