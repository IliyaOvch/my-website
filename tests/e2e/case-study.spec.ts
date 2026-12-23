import { expect, test } from "@playwright/test";

test("gallery opens full-screen, steps with arrows and returns focus on close", async ({ page }) => {
  await page.goto("/work/harbor-street-cafe");
  const shots = page.getByTestId("gallery-open");
  await expect(shots).toHaveCount(2);

  await shots.first().click();
  const viewer = page.getByRole("dialog", { name: "Image viewer" });
  await expect(viewer).toBeVisible();
  await expect(viewer.getByText("(1 of 2)")).toBeVisible();
  await expect(page.getByRole("button", { name: "Close image viewer" })).toBeFocused();

  await page.keyboard.press("ArrowRight");
  await expect(viewer.getByText("(2 of 2)")).toBeVisible();
  await page.keyboard.press("ArrowRight"); // wraps around
  await expect(viewer.getByText("(1 of 2)")).toBeVisible();
  await viewer.getByRole("button", { name: "Previous image" }).click();
  await expect(viewer.getByText("(2 of 2)")).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(viewer).toBeHidden();
  await expect(shots.first()).toBeFocused();
});

test("clicking a project card opens its case study", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("link", { name: "Harbor Street Café" }).click();
  await expect(page).toHaveURL(/\/work\/harbor-street-cafe$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Harbor Street Café/);
});

test("footer copy button puts the email address on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  const button = page.getByTestId("copy-email");
  await button.click();
  await expect(button).toHaveAccessibleName("Email address copied");
  const email = await page.locator('footer a[href^="mailto:"]').first().textContent();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(email?.trim());
});
