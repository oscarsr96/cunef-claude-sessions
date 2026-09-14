const { test, expect } = require("@playwright/test");

const EJERCICIOS = 7;

test("cada ejercicio trae ejemplo resuelto y puntos finos", async ({ page }) => {
  await page.goto("/practica2.html");
  await expect(page.locator("article.ex")).toHaveCount(EJERCICIOS);

  const porEjercicio = await page.evaluate(() =>
    Array.from(document.querySelectorAll("article.ex")).map((ex) => ({
      case: ex.querySelectorAll(".ex-case").length,
      notas: ex.querySelectorAll(".ex-notes .ex-note").length,
      // el ejemplo resuelto necesita las dos mitades del par bilingue
      promptEn: ex.querySelectorAll('.ex-case-prompt[lang="en"]').length,
      promptEs: ex.querySelectorAll('.ex-case-prompt[lang="es"]').length,
      outEn: ex.querySelectorAll('.ex-case-out[lang="en"]').length,
      outEs: ex.querySelectorAll('.ex-case-out[lang="es"]').length,
      subEn: ex.querySelectorAll('.ex-case-sub[lang="en"]').length,
      subEs: ex.querySelectorAll('.ex-case-sub[lang="es"]').length,
    })),
  );

  for (const [i, e] of porEjercicio.entries()) {
    expect(e, `ejercicio ${i + 1}`).toEqual({
      case: 1,
      notas: 2,
      promptEn: 1,
      promptEs: 1,
      outEn: 1,
      outEs: 1,
      subEn: 1,
      subEs: 1,
    });
  }
});

test("el ejemplo resuelto conmuta de idioma y no sale duplicado", async ({
  page,
}) => {
  await page.goto("/practica2.html");
  await page.click('#langToggle [data-lang="es"]');
  await expect(page.locator('.ex-case-prompt[lang="es"]').first()).toBeVisible();
  await expect(page.locator('.ex-case-prompt[lang="en"]').first()).toBeHidden();

  await page.click('#langToggle [data-lang="en"]');
  await expect(page.locator('.ex-case-prompt[lang="en"]').first()).toBeVisible();
  await expect(page.locator('.ex-case-prompt[lang="es"]').first()).toBeHidden();
});

test("los bloques nuevos no desbordan a lo ancho en movil", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto("/practica2.html");
  const desborde = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(desborde).toBeLessThanOrEqual(0);
});
