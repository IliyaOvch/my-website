import { expect, test } from "@playwright/test";
import { fillStepYou, next } from "./helpers";

test("estimator adds up picks and carries them into the project form", async ({ page }) => {
  await page.goto("/pricing");
  const landing = page.getByRole("button", { name: /Landing page/ });
  const form = page.getByRole("button", { name: /Contact or booking form/ });

  await expect(page.getByTestId("estimator-total")).toHaveText("$0");
  await landing.click();
  await form.click();
  await expect(landing).toHaveAttribute("aria-pressed", "true");
  // Landing page $500–$1,500 + Contact form $100–$400
  await expect(page.getByTestId("estimator-total")).toHaveText("$600 – $1,900");
  await expect(page.getByText("2 features selected").first()).toBeVisible();

  // Toggling off removes it again.
  await form.click();
  await expect(form).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByTestId("estimator-total")).toHaveText("$500 – $1,500");
  await form.click();

  await page.getByTestId("estimator-continue").click();
  await expect(page).toHaveURL(/\/start$/); // query is tidied away after reading it
  await expect(page.getByTestId("preset-banner")).toBeVisible();

  await fillStepYou(page);
  await next(page);
  await expect(page.getByRole("checkbox", { name: /Landing page/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Contact or booking form/ })).toBeChecked();
  await expect(page.getByRole("checkbox", { name: /Online store/ })).not.toBeChecked();
  await expect(page.getByTestId("estimate")).toHaveText("$600 – $1,900");
});

test("unknown feature ids in the link are ignored", async ({ page }) => {
  await page.goto("/start?features=not-a-feature");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("preset-banner")).toHaveCount(0);
});

test("clear selection resets the estimate", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Online store/ }).click();
  await expect(page.getByTestId("estimator-total")).toHaveText("$1,500 – $5,000");
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByTestId("estimator-total")).toHaveText("$0");
  await expect(page.getByTestId("estimator-continue")).toHaveAttribute("href", "/start");
});
