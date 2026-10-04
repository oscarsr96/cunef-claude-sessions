const { test, expect } = require("@playwright/test");

// Las tres practicas comparten selector de idioma y bloques bilingues.
// `casos`: lleva "ejemplo resuelto" (.ex-case) y puntos finos (.ex-notes).
const PRACTICAS = [
  { file: "practica.html", ejercicios: 12, casos: false },
  { file: "practica2.html", ejercicios: 7, casos: true },
  { file: "practica3.html", ejercicios: 5, casos: true },
];

for (const { file, ejercicios, casos } of PRACTICAS) {
  test.describe(file, () => {
    test(`tiene ${ejercicios} ejercicios`, async ({ page }) => {
      await page.goto(`/${file}`);
      await expect(page.locator("article.ex")).toHaveCount(ejercicios);
    });

    test("conmuta de idioma y el texto no sale duplicado", async ({ page }) => {
      await page.goto(`/${file}`);
      const en = page.locator('article.ex .lx[lang="en"]').first();
      const es = page.locator('article.ex .lx[lang="es"]').first();
      await expect(en).toBeVisible();
      await expect(es).toBeHidden();

      await page.click('#langToggle [data-lang="es"]');
      await expect(es).toBeVisible();
      await expect(en).toBeHidden();

      await page.click('#langToggle [data-lang="en"]');
      await expect(en).toBeVisible();
      await expect(es).toBeHidden();
    });

    test("no desborda a lo ancho en movil", async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.goto(`/${file}`);
      for (const lang of ["en", "es"]) {
        await page.click(`#langToggle [data-lang="${lang}"]`);
        const desborde = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(desborde, lang).toBeLessThanOrEqual(0);
      }
    });

    test.describe("selector de idioma en movil", () => {
      // un telefono real es tactil: pointer coarse, que es donde el selector se ensancha
      test.use({
        viewport: { width: 390, height: 900 },
        isMobile: true,
        hasTouch: true,
      });

      test("el boton ES del selector cabe en el viewport", async ({ page }) => {
        await page.goto(`/${file}`);
        for (const lang of ["en", "es"]) {
          await page.click(`#langToggle [data-lang="${lang}"]`);
          const derecha = await page.evaluate(
            () =>
              document
                .querySelector('#langToggle [data-lang="es"]')
                .getBoundingClientRect().right,
          );
          expect(derecha, lang).toBeLessThanOrEqual(390);
        }
      });
    });

    if (casos) {
      test("cada ejercicio trae ejemplo resuelto y puntos finos", async ({
        page,
      }) => {
        await page.goto(`/${file}`);
        await expect(page.locator("article.ex")).toHaveCount(ejercicios);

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

      test("el ejemplo resuelto conmuta de idioma", async ({ page }) => {
        await page.goto(`/${file}`);
        await page.click('#langToggle [data-lang="es"]');
        await expect(
          page.locator('.ex-case-prompt[lang="es"]').first(),
        ).toBeVisible();
        await expect(
          page.locator('.ex-case-prompt[lang="en"]').first(),
        ).toBeHidden();

        await page.click('#langToggle [data-lang="en"]');
        await expect(
          page.locator('.ex-case-prompt[lang="en"]').first(),
        ).toBeVisible();
        await expect(
          page.locator('.ex-case-prompt[lang="es"]').first(),
        ).toBeHidden();
      });
    }
  });
}
