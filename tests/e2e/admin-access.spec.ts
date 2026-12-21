import { expect, test, type Page } from "@playwright/test";
import { randomUUID } from "node:crypto";
import { service, TEST_EMAIL_DOMAIN } from "./helpers";

const password = `Pw-${randomUUID()}`;
const adminEmail = `admin-${Date.now()}@${TEST_EMAIL_DOMAIN}`;
const userEmail = `user-${Date.now()}@${TEST_EMAIL_DOMAIN}`;
const created: string[] = [];

test.beforeAll(async () => {
  const db = service();
  for (const email of [adminEmail, userEmail]) {
    const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
    if (error) throw error;
    created.push(data.user.id);
  }
  const { error } = await db.from("admins").insert({ user_id: created[0] });
  if (error) throw error;
});

test.afterAll(async () => {
  const db = service();
  for (const id of created) await db.auth.admin.deleteUser(id);
  await db.from("projects").delete().like("slug", "e2e-%");
  await db.from("testimonials").delete().like("name", "E2E %");
  await db.from("inquiries").delete().like("email", `%@${TEST_EMAIL_DOMAIN}`);
});

async function login(page: Page, email: string) {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
  if (email === adminEmail) await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
}

test("signed-out visitors are redirected to the login page", async ({ page }) => {
  for (const path of ["/admin", "/admin/projects", "/admin/inquiries", "/admin/pricing"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/admin\/login/);
    await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
  }
});

test("admin pages are marked noindex", async ({ request }) => {
  const res = await request.get("/admin/login");
  expect(res.headers()["x-robots-tag"]).toContain("noindex");
  expect(await res.text()).toContain('name="robots" content="noindex, nofollow');
});

test("a signed-in non-admin can't get in", async ({ page }) => {
  await login(page, userEmail);
  await expect(page.getByRole("alert").filter({ hasText: "doesn't have admin access" })).toBeVisible();
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("wrong password shows an error", async ({ page }) => {
  await page.goto("/admin/login");
  await page.getByLabel("Email", { exact: true }).fill(adminEmail);
  await page.getByLabel("Password").fill("wrong-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "don't match" })).toBeVisible();
});

test("an admin can sign in, sees the TODO price flag and can sign out", async ({ page }) => {
  await login(page, adminEmail);
  await expect(page).toHaveURL(/\/admin$/);
  await expect(page.getByRole("heading", { name: "Overview" })).toBeVisible();
  await expect(page.getByText("TODO: set real prices.")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/admin\/login/);
  await page.goto("/admin");
  await expect(page).toHaveURL(/\/admin\/login/);
});

test("admin: create a project, see it on /work, then delete it", async ({ page }) => {
  await login(page, adminEmail);
  await page.goto("/admin/projects/new");
  await page.getByLabel("Title").fill("E2E Bakery Site");
  await expect(page.getByLabel("URL slug")).toHaveValue("e2e-bakery-site");
  await page.getByLabel("Category").selectOption("business");
  await page.getByLabel("One-line summary").fill("A test project created by the end-to-end suite.");
  await page.getByLabel("Published").check();
  await page.getByLabel("Sample project").check();
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/admin\/projects\?saved=/);
  await expect(page.getByRole("link", { name: "E2E Bakery Site" })).toBeVisible();

  await page.goto("/work/e2e-bakery-site");
  await expect(page.getByRole("heading", { level: 1, name: "E2E Bakery Site" })).toBeVisible();
  await expect(page.getByText("Sample project").first()).toBeVisible();

  await page.goto("/admin/projects");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete E2E Bakery Site" }).click();
  await expect(page.getByText("Project deleted.")).toBeVisible();
  // With Cache Components the shell streams first, so notFound() arrives as a
  // "soft 404": status 200 plus a noindex tag (documented Next.js behaviour).
  await page.goto("/work/e2e-bakery-site");
  await expect(page.getByRole("heading", { level: 1, name: /This page doesn.t exist/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "E2E Bakery Site" })).toHaveCount(0);
  await expect(page.locator('meta[name="robots"][content*="noindex"]').first()).toBeAttached();
});

test("admin: duplicate slugs are rejected with a field error", async ({ page }) => {
  await login(page, adminEmail);
  await page.goto("/admin/projects/new");
  await page.getByLabel("Title").fill("Anything");
  await page.getByLabel("URL slug").fill("harbor-street-cafe");
  await page.getByLabel("Category").selectOption("business");
  await page.getByLabel("One-line summary").fill("Duplicate slug test.");
  await page.getByRole("button", { name: "Create project" }).click();
  await expect(page.getByText("Another project already uses this slug.")).toBeVisible();
});

test("admin: change an inquiry's status and the New count updates", async ({ page }) => {
  const db = service();
  const { data } = await db
    .from("inquiries")
    .insert({
      name: "Status Test",
      email: `status@${TEST_EMAIL_DOMAIN}`,
      site_type: "Business",
      budget_range: "Not sure yet",
      timeline: "Flexible",
      details: "Testing the status workflow in the admin inbox.",
      ip_hash: "e2e",
    })
    .select("id")
    .single();

  await login(page, adminEmail);
  const before = Number(await page.getByTestId("new-count").textContent());
  await page.goto(`/admin/inquiries/${data!.id}`);
  await expect(page.getByRole("heading", { name: "Status Test" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Reply by email" })).toHaveAttribute("href", /^mailto:status@/);
  await page.getByLabel("Status").selectOption("contacted");
  await page.getByRole("button", { name: "Update status" }).click();
  await expect(page.getByTestId("new-count")).toHaveText(String(before - 1));
  const { data: row } = await db.from("inquiries").select("status").eq("id", data!.id).single();
  expect(row?.status).toBe("contacted");
});

test("admin: a published testimonial makes the home section appear", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What clients say" })).toHaveCount(0);

  await login(page, adminEmail);
  await page.goto("/admin/testimonials/new");
  await page.getByLabel("Quote").fill("Great to work with.");
  await page.getByLabel("Name").fill("E2E Person");
  await page.getByLabel("Published").check();
  await page.getByRole("button", { name: "Add testimonial" }).click();
  await expect(page.getByText("Testimonial saved.")).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What clients say" })).toBeVisible();
  await expect(page.getByText("Great to work with.")).toBeVisible();

  await page.goto("/admin/testimonials");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete testimonial from E2E Person" }).click();
  await expect(page.getByText("Testimonial deleted.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "What clients say" })).toHaveCount(0);
});

test("admin: saving a price clears its TODO flag (then restored)", async ({ page }) => {
  const db = service();
  const { data: f } = await db.from("pricing_features").select("*").eq("name", "SEO setup").single();
  await login(page, adminEmail);
  await page.goto("/admin/pricing");
  const row = page.getByRole("form", { name: "Edit SEO setup" });
  await expect(row.getByText("TODO: set real price")).toBeVisible();
  await row.getByLabel("Max $").fill("100");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row.getByText("Max must be at least the min.")).toBeVisible();
  await row.getByLabel("Max $").fill("650");
  await row.getByRole("button", { name: "Save" }).click();
  await expect(row.getByText("Saved.")).toBeVisible();

  await page.goto("/pricing");
  await expect(page.getByText("$150 – $650")).toBeVisible();

  // restore seed values
  await db.from("pricing_features").update({ price_max: f!.price_max, is_placeholder: true }).eq("id", f!.id);
});

test("admin: inquiries export as CSV, with formulas neutralised", async ({ page, request }) => {
  // Signed-out visitors can't download it.
  const anon = await request.get("/admin/inquiries/export", { maxRedirects: 0 });
  expect(anon.status()).toBe(307);
  expect(anon.headers()["location"]).toContain("/admin/login");

  await service()
    .from("inquiries")
    .insert({
      name: '=HYPERLINK("http://evil.example","click")',
      email: `csv@${TEST_EMAIL_DOMAIN}`,
      site_type: "Business",
      budget_range: "$1k – $3k",
      timeline: "Flexible",
      details: 'Line one, with a comma\nand a "quote" on line two.',
      ip_hash: "e2e",
    });

  await login(page, adminEmail);
  await page.goto("/admin/inquiries");
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: /Export CSV/ }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(/^inquiries-all-\d{4}-\d{2}-\d{2}\.csv$/);

  const { readFile } = await import("node:fs/promises");
  const csv = await readFile((await download.path())!, "utf8");
  expect(csv.startsWith("\uFEFFReceived (UTC),Status,Name,Email")).toBe(true);
  expect(csv).toContain(`"'=HYPERLINK(""http://evil.example"",""click"")"`);
  expect(csv).toContain('"Line one, with a comma\nand a ""quote"" on line two."');
  expect(csv).toContain("$1k – $3k");
});
