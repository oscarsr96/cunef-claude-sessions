const { test, expect } = require("@playwright/test");

// La slide 2 de sesion.html es la Agenda: ol.agenda con 5 li => 5 fragmentos.
test("entrar avanzando muestra la slide con fragmentos ocultos", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(0);
  const hidden = await page.locator(".slide.active .frag").count();
  expect(hidden).toBeGreaterThan(0);
});

test("cada avance revela un fragmento y al agotarse pasa de slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight"); // entra en slide 2
  const agendaItems = 5;
  for (let i = 1; i <= agendaItems; i++) {
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#slideNum")).toHaveText("2");
  }
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slideNum")).toHaveText("3");
});

test("retroceder oculta el último fragmento antes de cambiar de slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight"); // slide 2, 0 revelados
  await page.keyboard.press("ArrowRight"); // revela 1
  await page.keyboard.press("ArrowLeft"); // oculta 1
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(0);
  await page.keyboard.press("ArrowLeft"); // retrocede a slide 1
  await expect(page.locator("#slideNum")).toHaveText("1");
});

test("retroceder a una slide la muestra completa", async ({ page }) => {
  await page.goto("/sesion.html#3");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("la navegación por hash muestra la slide completa", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("portada y separadores no fragmentan", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await expect(page.locator(".slide.active .frag")).toHaveCount(0);
});

test("los pares EN/ES de un mismo fragmento se revelan juntos", async ({ page }) => {
  await page.goto("/sesion.html#3");
  await page.click('#langToggle [data-lang="es"]');
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
  await page.click('#langToggle [data-lang="en"]');
});
