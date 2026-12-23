import { expect, test } from "@playwright/test";
import {
  deleteTestInquiries,
  fillStepDetails,
  fillStepProject,
  fillStepYou,
  hashIp,
  next,
  service,
  TEST_EMAIL_DOMAIN,
  uniqueIp,
} from "./helpers";

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": uniqueIp() });
});
test.afterEach(deleteTestInquiries);

test("happy path: submits, shows success and saves the request", async ({ page }) => {
  await page.goto("/start");
  const email = await fillStepYou(page);
  await next(page);

  await expect(page.getByTestId("estimate")).toHaveText(/Pick features/);
  await fillStepProject(page);
  // Landing page $500–$1,500 + Contact form $100–$400 (seed placeholders)
  await expect(page.getByTestId("estimate")).toHaveText("$600 – $1,900");
  await next(page);

  await fillStepDetails(page);
  await next(page);

  await expect(page.getByRole("heading", { name: "Review and send" })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
  await page.getByRole("button", { name: /Send request/ }).click();

  await expect(page.getByTestId("start-success")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Got it\. We.ll reply within 48 hours\./ })).toBeFocused();
  await expect(page.getByRole("link", { name: "Browse our work" })).toHaveAttribute("href", "/work");

  const { data } = await service().from("inquiries").select("*").eq("email", email);
  expect(data).toHaveLength(1);
  expect(data![0]).toMatchObject({
    name: "Test Person",
    site_type: "Business",
    budget_range: "$1k – $3k",
    timeline: "1 month",
    estimated_min: 600,
    estimated_max: 1900,
    status: "new",
    reference_links: ["https://example.com"],
  });
  expect(data![0].features).toEqual(["Landing page", "Contact or booking form"]);
  expect(data![0].ip_hash).toMatch(/^[a-f0-9]{64}$/);
});

test("step 1 blocks on empty and invalid input with visible errors", async ({ page }) => {
  await page.goto("/start");
  await next(page);
  await expect(page.getByText("Enter your name.")).toBeVisible();
  await expect(page.getByText("Enter your email so we can reply.")).toBeVisible();
  await expect(page.getByLabel("Your name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Your name")).toBeFocused();
  await expect(page.getByTestId("form-announcer")).toHaveText(/Please fix 2 fields/);

  await page.getByLabel("Your name").fill("Sam");
  await page.getByLabel("Email", { exact: true }).fill("not-an-email");
  await next(page);
  await expect(page.getByText("Enter a valid email, like name@example.com")).toBeVisible();
  await expect(page.getByText("Step 1 of 4")).toBeVisible();
});

test("step 2 blocks until type, budget and timeline are chosen", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page);
  await next(page);
  await next(page);
  await expect(page.getByText("Choose the type of site.")).toBeVisible();
  await expect(page.getByText("Choose a budget range.")).toBeVisible();
  await expect(page.getByText("Choose a timeline.")).toBeVisible();
  await expect(page.getByText("Step 2 of 4")).toBeVisible();
});

test("step 3 blocks on a short description and a bad link", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page);
  await next(page);
  await fillStepProject(page);
  await next(page);

  await page.getByLabel("Reference site 1").fill("not a url");
  await page.getByLabel("Describe your project").fill("Too short");
  await next(page);
  await expect(page.getByText("Enter a full web address, like https://example.com")).toBeVisible();
  await expect(page.getByText(/at least 20 characters/)).toBeVisible();
  await expect(page.getByText("Step 3 of 4")).toBeVisible();
});

test("Back keeps everything you typed", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page, "Keep Me", `keep@${TEST_EMAIL_DOMAIN}`);
  await next(page);
  await fillStepProject(page);
  await next(page);
  await fillStepDetails(page);

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Type of site")).toHaveValue("Business");
  await expect(page.getByRole("checkbox", { name: /Landing page/ })).toBeChecked();
  await expect(page.getByLabel("Timeline")).toHaveValue("1 month");

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("Your name")).toHaveValue("Keep Me");
  await expect(page.getByLabel("Email", { exact: true })).toHaveValue(`keep@${TEST_EMAIL_DOMAIN}`);

  await next(page);
  await next(page);
  await expect(page.getByLabel("Describe your project")).toHaveValue(/bakery/);
  await expect(page.getByLabel("Reference site 1")).toHaveValue("https://example.com");
});

test("review Edit link jumps back to that step", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page);
  await next(page);
  await fillStepProject(page);
  await next(page);
  await fillStepDetails(page);
  await next(page);
  await page.getByRole("button", { name: "Edit you" }).click();
  await expect(page.getByText("Step 1 of 4")).toBeVisible();
  await expect(page.getByRole("heading", { name: "First, who are you?" })).toBeFocused();
});

test("the honeypot blocks submission (nothing is saved)", async ({ page }) => {
  await page.goto("/start");
  const email = await fillStepYou(page);
  await page.locator('input[name="website"]').fill("http://spam.example", { force: true });
  await next(page);
  await fillStepProject(page);
  await next(page);
  await fillStepDetails(page);
  await next(page);
  await page.getByRole("button", { name: /Send request/ }).click();

  // The bot is shown a success screen, but nothing is stored.
  await expect(page.getByTestId("start-success")).toBeVisible();
  const { data } = await service().from("inquiries").select("id").eq("email", email);
  expect(data).toHaveLength(0);
});

test("rate limit: a 4th request from the same IP within an hour is refused", async ({ page, context }) => {
  const ip = "203.0.113.77";
  await context.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  const rows = Array.from({ length: 3 }, (_, i) => ({
    name: `Earlier ${i}`,
    email: `earlier-${i}@${TEST_EMAIL_DOMAIN}`,
    site_type: "Business",
    budget_range: "Not sure yet",
    timeline: "Flexible",
    details: "An earlier request from the same connection.",
    ip_hash: hashIp(ip),
  }));
  const { error } = await service().from("inquiries").insert(rows);
  expect(error).toBeNull();

  await page.goto("/start");
  const email = await fillStepYou(page);
  await next(page);
  await fillStepProject(page);
  await next(page);
  await fillStepDetails(page);
  await next(page);
  await page.getByRole("button", { name: /Send request/ }).click();

  await expect(page.getByRole("alert").filter({ hasText: /several requests in the last hour/ })).toBeVisible();
  const { data } = await service().from("inquiries").select("id").eq("email", email);
  expect(data).toHaveLength(0);
});

test("the form works with the keyboard only", async ({ page }) => {
  await page.goto("/start");
  await page.getByLabel("Your name").focus();
  await page.keyboard.type("Key Board");
  await page.keyboard.press("Tab");
  await page.keyboard.type(`kb-${Date.now()}@${TEST_EMAIL_DOMAIN}`);
  await page.keyboard.press("Enter"); // Enter submits the step
  await expect(page.getByText("Step 2 of 4")).toBeVisible();
  await expect(page.getByRole("heading", { name: "What are we building?" })).toBeFocused();
});

test("a draft survives a reload in the same tab, and 'Start over' clears it", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page, "Draft Person", `draft@${TEST_EMAIL_DOMAIN}`);
  await next(page);
  await fillStepProject(page);

  await page.reload();
  await expect(page.getByTestId("draft-restored")).toBeVisible();
  await expect(page.getByRole("heading", { name: /What are you after/i }).or(page.getByLabel("Type of site"))).toBeVisible();
  await expect(page.getByLabel("Type of site")).toHaveValue("Business");
  await expect(page.getByRole("checkbox", { name: /Landing page/ })).toBeChecked();
  await expect(page.getByTestId("estimate")).toHaveText("$600 – $1,900");

  await page.getByRole("button", { name: "Start over" }).click();
  await expect(page.getByLabel("Your name")).toHaveValue("");
  await page.reload();
  await expect(page.getByTestId("draft-restored")).toHaveCount(0);
});

test("the draft is cleared after a successful send", async ({ page }) => {
  await page.goto("/start");
  await fillStepYou(page);
  await next(page);
  await fillStepProject(page);
  await next(page);
  await fillStepDetails(page);
  await next(page);
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByTestId("start-success")).toBeVisible();
  expect(await page.evaluate(() => sessionStorage.getItem("start-draft-v1"))).toBeNull();
  await page.reload();
  await expect(page.getByTestId("draft-restored")).toHaveCount(0);
  await expect(page.getByLabel("Your name")).toHaveValue("");
});
