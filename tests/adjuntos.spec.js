const { test, expect } = require("@playwright/test");

// Las cajas «Prompt real» de sesion3 que necesitan material llevan un enlace de
// descarga por idioma (materiales/sesion3/). Si se inserta o quita una slide, la
// lista se desfasa y el test lo canta, como en copy-prompt.spec.js.
const CON_ADJUNTO = [13, 15, 17, 19];

test("las cajas con descarga son exactamente las que necesitan material", async ({
  page,
}) => {
  await page.goto("/sesion3.html");
  const conDescarga = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".slide"))
      .map((s, i) => (s.querySelector(".mini-ex-prompt .dl-btn") ? i + 1 : null))
      .filter(Boolean),
  );
  expect(conDescarga).toEqual(CON_ADJUNTO);
});

test("cada caja enlaza el fichero de su idioma y el fichero existe", async ({
  page,
  request,
}) => {
  await page.goto("/sesion3.html");
  for (const n of CON_ADJUNTO) {
    const caja = page.locator(".slide").nth(n - 1).locator(".mini-ex-prompt");
    for (const lang of ["en", "es"]) {
      const enlace = caja.locator(`.dl-btn[lang="${lang}"]`);
      await expect(enlace).toHaveCount(1);
      await expect(enlace).toHaveAttribute("download", "");
      const href = await enlace.getAttribute("href");
      expect(href).toMatch(new RegExp(`^\\./materiales/sesion3/s${n}-.+\\.${lang}\\.(md|pdf|zip)$`));
      const res = await request.get(href.replace(/^\./, ""));
      expect(res.status(), href).toBe(200);
      expect((await res.body()).length, href).toBeGreaterThan(1000);
    }
  }
});

test("solo se ve el enlace del idioma activo", async ({ page }) => {
  await page.goto("/sesion3.html#13");
  const caja = page.locator(".slide.active .mini-ex-prompt");
  await expect(caja.locator('.dl-btn[lang="en"]')).toBeVisible();
  await expect(caja.locator('.dl-btn[lang="es"]')).toBeHidden();
  await page.click('#langToggle [data-lang="es"]');
  await expect(caja.locator('.dl-btn[lang="es"]')).toBeVisible();
  await expect(caja.locator('.dl-btn[lang="en"]')).toBeHidden();
});

test("tras descargar, Espacio avanza de slide", async ({ page }) => {
  await page.goto("/sesion3.html#15");
  const descarga = page.waitForEvent("download");
  await page.locator(".slide.active .dl-btn:visible").click();
  expect((await descarga).suggestedFilename()).toBe("s15-thesis-chapter.en.pdf");
  await expect(page.locator("#slideNum")).toHaveText("15");
  await page.keyboard.press("Space");
  await expect(page.locator("#slideNum")).toHaveText("16");
});

test.describe("móvil a 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  // Con el contexto en la fila de los botones, Copiar se salía de la caja.
  test("Copiar y la descarga caben dentro de la caja", async ({ page }) => {
    for (const lang of ["en", "es"]) {
      for (const n of CON_ADJUNTO) {
        await page.goto("about:blank");
        await page.addInitScript((l) => localStorage.setItem("cunef-lang", l), lang);
        await page.goto(`/sesion3.html#${n}`);
        const caja = page.locator(".slide").nth(n - 1).locator(".mini-ex-prompt");
        const c = await caja.boundingBox();
        for (const sel of [".copy-btn", `.dl-btn[lang="${lang}"]`]) {
          const b = await caja.locator(sel).boundingBox();
          expect(b.x + b.width, `${lang} #${n} ${sel}`).toBeLessThanOrEqual(c.x + c.width);
        }
      }
    }
  });
});
