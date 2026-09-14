const { test, expect } = require("@playwright/test");

// Las 16 slides de sesion2.html que llevan caja de ejemplo, ahora convertida en
// prompt real ejecutable. Si se inserta o quita una slide, esta lista se desfasa
// y el test lo canta: es el mismo desfase que ya mordio en notas2.html.
const SLIDES_CON_PROMPT = [
  4, 5, 6, 7, 8, 9, 10, 14, 15, 16, 17, 21, 22, 27, 28, 31,
];

test.use({ permissions: ["clipboard-read", "clipboard-write"] });

test("las cajas de prompt estan en las slides esperadas", async ({ page }) => {
  await page.goto("/sesion2.html");
  const conCaja = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".slide"))
      .map((s, i) => (s.querySelector(".mini-ex-prompt") ? i + 1 : null))
      .filter(Boolean),
  );
  expect(conCaja).toEqual(SLIDES_CON_PROMPT);
});

test("cada caja trae el par bilingue completo y su boton", async ({ page }) => {
  await page.goto("/sesion2.html");
  const n = SLIDES_CON_PROMPT.length;
  await expect(page.locator(".mini-ex-prompt .copy-btn")).toHaveCount(n);
  for (const lang of ["en", "es"]) {
    await expect(
      page.locator(`.mini-ex-prompt .mini-ex-text[lang="${lang}"]`),
    ).toHaveCount(n);
    await expect(
      page.locator(`.mini-ex-prompt .mini-ex-ctx[lang="${lang}"]`),
    ).toHaveCount(n);
  }
});

test("el boton anuncia el cambio a lectores de pantalla", async ({ page }) => {
  await page.goto("/sesion2.html#4");
  // Sin aria-live el paso de "Copiar" a "Copiado" es solo visual: quien navega
  // con lector de pantalla no sabe si la copia salio.
  await expect(page.locator('.copy-btn[aria-live="polite"]')).toHaveCount(
    SLIDES_CON_PROMPT.length,
  );

  const boton = page.locator(".slide.active .copy-btn");
  const reposo = boton.locator(".copy-btn-idle");
  const hecho = boton.locator(".copy-btn-done");
  await expect(reposo).toBeVisible();
  await expect(hecho).toBeHidden();

  await boton.click();
  await expect(hecho).toBeVisible();
  await expect(reposo).toBeHidden();
});

test("el boton copia el prompt del idioma activo", async ({ page }) => {
  await page.goto("/sesion2.html#4");
  const caja = page.locator(".slide.active .mini-ex-prompt");
  const boton = caja.locator(".copy-btn");

  await boton.click();
  await expect(boton).toHaveClass(/is-copied/);

  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  const enPantalla = (
    await caja.locator('.mini-ex-text[lang="en"]').textContent()
  )
    .replace(/\s+/g, " ")
    .trim();
  expect(copiado).toBe(enPantalla);
  expect(copiado).toContain("present value");
});

test("al conmutar a espanol copia la version espanola", async ({ page }) => {
  await page.goto("/sesion2.html#4");
  await page.click('#langToggle [data-lang="es"]');
  await page.locator(".slide.active .copy-btn").click();

  const copiado = await page.evaluate(() => navigator.clipboard.readText());
  expect(copiado).toContain("valor actual");
  expect(copiado).not.toContain("present value");
});

test("tras copiar, Espacio avanza de slide en vez de recopiar", async ({
  page,
}) => {
  await page.goto("/sesion2.html#4");
  await page.locator(".slide.active .copy-btn").click();
  await expect(page.locator("#slideNum")).toHaveText("4");
  await page.keyboard.press("Space");
  await expect(page.locator("#slideNum")).toHaveText("5");
});
