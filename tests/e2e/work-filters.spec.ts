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
