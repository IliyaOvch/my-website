import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createServiceClient } from "@/lib/supabase/admin";

export const MAX_PER_HOUR = 3;

/** Client IP from the proxy headers (Vercel sets x-forwarded-for; the first entry is the visitor). */
export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || "unknown";
}

/** One-way, salted hash so the database never stores a raw IP. */
export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT;
  if (!salt) throw new Error("Missing environment variable IP_HASH_SALT.");
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

/** True when this IP hash has already sent MAX_PER_HOUR requests in the last hour. */
export async function isRateLimited(ipHash: string): Promise<boolean> {
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error } = await createServiceClient()
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (error) {
    // Fail open: never lose a real lead because the limiter check hiccupped.
    console.error("[rate-limit] count failed:", error.message);
    return false;
  }
  return (count ?? 0) >= MAX_PER_HOUR;
}

/**
 * Starter mode only (no database yet): an in-memory limit per server instance.
 * Weaker than the database check (instances don't share memory), but it still slows down
 * repeat submissions. Keys are hashed and live only in memory.
 */
const recent = new Map<string, number[]>();
export function isRateLimitedInMemory(ip: string): boolean {
  const key = createHash("sha256").update(`${process.env.IP_HASH_SALT ?? "starter"}:${ip}`).digest("hex");
  const now = Date.now();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < 60 * 60 * 1000);
  if (recent.size > 5000) recent.clear();
  if (hits.length >= MAX_PER_HOUR) {
    recent.set(key, hits);
    return true;
  }
  hits.push(now);
  recent.set(key, hits);
  return false;
}
