const { test, expect } = require("@playwright/test");

// La slide 2 de sesion.html es la Agenda: ol.agenda con 4 li => 4 fragmentos.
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
  const agendaItems = 4;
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
  // #10 es un separador (Bloque 2): sin fragmentos, así el primer ArrowLeft
  // retrocede de slide en vez de ocultar un fragmento.
  await page.goto("/sesion.html#10");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#slideNum")).toHaveText("9");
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

// Regresión: ninguna slide de contenido debe quedarse sin animación.
// Solo portadas y separadores pueden tener 0 fragmentos.
const decks = [
  "sesion.html",
  "sesion2.html",
  "sesion3.html",
  "guia.html",
  "coding.html",
  "coding-practica.html",
];
for (const deck of decks) {
  test(`toda slide de contenido de ${deck} anima`, async ({ page }) => {
    await page.goto("/" + deck + "#1");
    const dead = await page.evaluate(() =>
      Array.from(document.querySelectorAll(".slide"))
        .map((s, i) => ({
          n: i + 1,
          title: s.dataset.title || "",
          cover: s.matches(".slide-cover, .slide-divider"),
          frags: s.querySelectorAll(".frag").length,
        }))
        .filter((s) => !s.cover && s.frags === 0),
    );
    expect(dead, "slides de contenido sin fragmentos: " + JSON.stringify(dead)).toEqual([]);
  });
}

test("la slide 'Qué es Claude' revela sus 3 bloques uno a uno", async ({ page }) => {
  await page.goto("/sesion.html#1");
  // Avanza hasta la slide 3 agotando los fragmentos de la 2 (Agenda).
  await page.keyboard.press("ArrowRight"); // entra en slide 2
  while ((await page.locator("#slideNum").textContent()) === "2") {
    await page.keyboard.press("ArrowRight");
  }
  await expect(page.locator("#slideNum")).toHaveText("3");
  await expect(page.locator(".slide.active .frag")).toHaveCount(3);
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(3);
  await expect(page.locator("#slideNum")).toHaveText("3");
});
