const { test, expect } = require("@playwright/test");

test("la tecla B funde a negro y restaura", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await page.keyboard.press("b");
  await expect(page.locator(".blackout")).toHaveClass(/is-on/);
  await page.keyboard.press("b");
  await expect(page.locator(".blackout")).not.toHaveClass(/is-on/);
});

test("clic sobre el negro lo quita", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await page.keyboard.press("b");
  await page.locator(".blackout").click();
  await expect(page.locator(".blackout")).not.toHaveClass(/is-on/);
});
