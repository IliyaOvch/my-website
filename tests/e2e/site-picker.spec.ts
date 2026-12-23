import { expect, test } from "@playwright/test";
import { fillStepYou, next } from "./helpers";

test("home picker: arrow keys switch type, and the form opens with it chosen", async ({ page }) => {
  await page.goto("/");
  const picker = page.getByTestId("site-picker");
  await expect(picker.getByRole("tab")).toHaveCount(5);
  await expect(picker.getByRole("tabpanel")).toHaveCount(1); // the others are hidden from everyone

  await picker.getByRole("tab", { name: "Business" }).click();
  await page.keyboard.press("ArrowRight");
  const portfolio = picker.getByRole("tab", { name: "Portfolio" });
  await expect(portfolio).toBeFocused();
  await expect(portfolio).toHaveAttribute("aria-selected", "true");
  await expect(picker.getByRole("tabpanel")).toContainText("Project galleries");
  await expect(picker.getByRole("link", { name: "See an example" })).toHaveAttribute("href", "/work?category=portfolio");

  await picker.getByRole("tab", { name: "Online store" }).click();
  await expect(picker.getByRole("link", { name: "See an example" })).toHaveCount(0); // no store project yet
  await picker.getByRole("link", { name: "Start with this" }).click();
  await expect(page).toHaveURL(/\/start$/);
  await expect(page.getByTestId("preset-banner")).toContainText("type of site");
  await fillStepYou(page);
  await next(page);
  await expect(page.getByRole("combobox", { name: "Type of site" })).toHaveValue("Online store");
});

test("an unknown type in the link is ignored", async ({ page }) => {
  await page.goto("/start?type=Spaceship");
  await expect(page.getByLabel("Your name")).toBeVisible();
  await expect(page.getByTestId("preset-banner")).toHaveCount(0);
});
