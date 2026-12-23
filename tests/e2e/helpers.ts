import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Page } from "@playwright/test";
import type { Database } from "../../src/types/database";

export const TEST_EMAIL_DOMAIN = "e2e.example.test";

export function service() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

/** Same hashing as src/lib/rate-limit.ts. */
export function hashIp(ip: string) {
  return createHash("sha256").update(`${process.env.IP_HASH_SALT}:${ip}`).digest("hex");
}

export async function deleteTestInquiries() {
  await service().from("inquiries").delete().like("email", `%@${TEST_EMAIL_DOMAIN}`);
}

/** Each test gets its own fake client IP so the 3-per-hour limit never interferes. */
export function uniqueIp() {
  return `198.51.100.${Math.floor(Math.random() * 200) + 20}`;
}

export async function fillStepYou(page: Page, name = "Test Person", email = `tester-${Date.now()}@${TEST_EMAIL_DOMAIN}`) {
  await page.getByLabel("Your name").fill(name);
  await page.getByLabel("Email", { exact: true }).fill(email);
  return email;
}

export async function fillStepProject(page: Page) {
  await page.getByLabel("Type of site").selectOption("Business");
  await page.getByRole("checkbox", { name: /Landing page/ }).check();
  await page.getByRole("checkbox", { name: /Contact or booking form/ }).check();
  await page.getByLabel("Budget").selectOption("$1k – $3k");
  await page.getByLabel("Timeline").selectOption("1 month");
}

export async function fillStepDetails(page: Page) {
  await page.getByLabel("Reference site 1").fill("https://example.com");
  await page.getByLabel("Describe your project").fill("A simple site for my bakery with a menu, opening hours and a contact form.");
}

export const next = (page: Page) => page.getByRole("button", { name: "Next" }).click();
