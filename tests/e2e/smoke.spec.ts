import { expect, test } from "@playwright/test";

test("development login reaches dashboard routes", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "Development login" }).click();
  await page.waitForURL("**/dashboard", { waitUntil: "commit" });
  await expect(page.getByRole("heading", { name: "Portfolio dashboard" })).toBeVisible();

  await page.getByRole("link", { name: "Project tracker", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Project tracker" })).toBeVisible();

  await page.getByRole("link", { name: "People tracker", exact: true }).click();
  await expect(page.getByRole("heading", { name: "People tracker" })).toBeVisible();

  await page.getByRole("link", { name: "Resource finder", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Resource finder" })).toBeVisible();
});
