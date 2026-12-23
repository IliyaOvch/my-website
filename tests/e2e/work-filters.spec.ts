import { expect, test } from "@playwright/test";

test("category filters change the results and the URL", async ({ page }) => {
  await page.goto("/work");
  const cards = page.getByTestId("work-grid").getByRole("article");
  await expect(cards).toHaveCount(4);

  await page.getByRole("link", { name: "Portfolio", exact: true }).click();
  await expect(page).toHaveURL(/\/work\?category=portfolio$/);
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Fieldnote Photography");
  await expect(page.getByRole("link", { name: "Portfolio", exact: true })).toHaveAttribute("aria-current", "page");

  await page.getByRole("link", { name: "All", exact: true }).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(cards).toHaveCount(4);
});

test("a filtered URL can be shared and opened directly", async ({ page }) => {
  await page.goto("/work?category=web-app");
  const cards = page.getByTestId("work-grid").getByRole("article");
  await expect(cards).toHaveCount(1);
  await expect(cards.first()).toContainText("Club Event Hub");
});

test("filters work with the keyboard", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Landing Page", exact: true }).focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/category=landing-page/);
  await expect(page.getByTestId("work-grid").getByRole("article")).toHaveCount(1);
});

test("an unknown category falls back to all projects", async ({ page }) => {
  await page.goto("/work?category=nonsense");
  await expect(page.getByTestId("work-grid").getByRole("article")).toHaveCount(4);
});

test("header 'Work' menu: opens with the keyboard, lists types with counts, closes on Escape", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/pricing");
  const toggle = page.getByRole("button", { name: "Project types" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const menu = page.locator(`#${await toggle.getAttribute("aria-controls")}`);
  await expect(menu.getByRole("link", { name: /^All work/ })).toBeVisible();
  await expect(menu.getByRole("link")).toHaveCount(6); // All work + 5 types
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await page.keyboard.press("Enter");
  await menu.getByRole("link", { name: /^Portfolio/ }).click();
  await expect(page).toHaveURL(/\/work\?category=portfolio$/);
  await expect(page.getByTestId("work-grid").getByRole("article")).toHaveCount(1);
});

test("an empty category shows a friendly empty state with next steps", async ({ page }) => {
  await page.goto("/work?category=store");
  await expect(page.getByTestId("work-empty")).toContainText("No store projects to show yet.");
  await expect(page.getByTestId("work-empty").getByRole("link", { name: /Start a project/ })).toHaveAttribute("href", "/start");
});

test("clicks still work while cards are animating", async ({ page }) => {
  await page.goto("/work");
  // Slow the transition right down so the click certainly lands during it.
  await page.addStyleTag({ content: "::view-transition-group(*) { animation-duration: 4s !important; }" });
  await page.getByRole("link", { name: "Portfolio", exact: true }).click();
  const running = () =>
    page.evaluate(() => document.getAnimations().some((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith("::view-transition")));
  await expect.poll(running).toBe(true);

  const box = (await page.getByRole("button", { name: /theme|light|dark/i }).first().boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
  await expect(page.locator("html")).toHaveClass(/\blight\b/, { timeout: 1500 });
  expect(await running()).toBe(true);
});
