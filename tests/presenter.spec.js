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

test("G abre la rejilla y clic en una miniatura salta a esa slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("g");
  await expect(page.locator(".grid-view")).toBeVisible();
  await page.locator(".grid-item").nth(4).click();
  await expect(page.locator(".grid-view")).toBeHidden();
  await expect(page.locator("#slideNum")).toHaveText("5");
  // Al saltar desde la rejilla la slide se muestra completa
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("Escape cierra la rejilla", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("g");
  await expect(page.locator(".grid-view")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".grid-view")).toBeHidden();
});

test("la rejilla muestra una miniatura por slide", async ({ page }) => {
  await page.goto("/sesion.html");
  const total = Number(await page.locator("#slideTotal").textContent());
  await page.keyboard.press("g");
  await expect(page.locator(".grid-item")).toHaveCount(total);
});
