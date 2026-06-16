const { test, expect } = require("@playwright/test");

const DECKS = [
  "sesion.html",
  "sesion2.html",
  "sesion3.html",
  "guia.html",
  "coding.html",
  "coding-practica.html",
];

for (const deck of DECKS) {
  test.describe(deck, () => {
    test("carga y muestra el contador de slides", async ({ page }) => {
      await page.goto(`/${deck}`);
      const totalText = await page.locator("#slideTotal").textContent();
      expect(Number(totalText)).toBeGreaterThan(5);
      await expect(page.locator("#slideNum")).toHaveText("1");
    });

    test("End y Home navegan a la última y primera slide", async ({ page }) => {
      await page.goto(`/${deck}`);
      const total = await page.locator("#slideTotal").textContent();
      await page.keyboard.press("End");
      await expect(page.locator("#slideNum")).toHaveText(total);
      await page.keyboard.press("Home");
      await expect(page.locator("#slideNum")).toHaveText("1");
    });

    test("el deep-link por hash abre la slide correcta", async ({ page }) => {
      await page.goto(`/${deck}#3`);
      await expect(page.locator("#slideNum")).toHaveText("3");
    });

    test("el toggle de idioma cambia data-lang", async ({ page }) => {
      await page.goto(`/${deck}`);
      await page.click('#langToggle [data-lang="es"]');
      await expect(page.locator("html")).toHaveAttribute("data-lang", "es");
      await page.click('#langToggle [data-lang="en"]');
      await expect(page.locator("html")).toHaveAttribute("data-lang", "en");
    });
  });
}
