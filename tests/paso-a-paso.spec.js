const { test, expect } = require("@playwright/test");

// «Construye tu quiz · Paso a paso»: la demo ya hecha de los 5 hitos, en ES y EN,
// para enseñarla si falla la conexión. La monta materiales/sesion4/fuentes/construir.py
// (paso_a_paso.py) en materiales/sesion4/paso-a-paso/ y en quiz-paso-a-paso.zip.
const DEMO = "/materiales/sesion4/paso-a-paso/index.html";

async function abrir(page, lang, ancla = "") {
  await page.goto("about:blank");
  await page.addInitScript((l) => localStorage.setItem("cunef-lang", l), lang);
  await page.goto(DEMO + ancla);
}

test("los dos idiomas recorren los 5 hitos, un paso a la vista y con su menú", async ({ page }) => {
  for (const lang of ["es", "en"]) {
    await abrir(page, lang);
    const datos = await page.evaluate((l) => {
      const pasos = Array.from(document.querySelectorAll(`.paso[lang="${l}"]`));
      return {
        pasos: pasos.length,
        visibles: pasos.filter((p) => !p.hidden).length,
        menu: document.querySelectorAll(`.menu[lang="${l}"] a`).length,
        hitos: [...new Set(pasos.map((p) => p.querySelector(".mov").textContent.match(/\d/)[0]))],
        sinContenido: pasos.filter((p) => !p.querySelector(".mensaje, .accion")).map((p) => p.id),
      };
    }, lang);
    expect(datos.pasos, lang).toBeGreaterThanOrEqual(15);
    expect(datos.visibles, lang).toBe(1);
    expect(datos.menu, lang).toBe(datos.pasos);
    expect(datos.hitos, lang).toEqual(["1", "2", "3", "4", "5"]);
    expect(datos.sinContenido, lang).toEqual([]);
    await expect(page).toHaveURL(new RegExp(`#${lang}-01$`));
  }
});

test("las flechas del teclado y los botones pasan de paso, y el idioma conserva el número", async ({ page }) => {
  await abrir(page, "es");
  await expect(page.locator("#ant")).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#es-02$/);
  await page.locator("#sig").click();
  await expect(page).toHaveURL(/#es-03$/);
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/#es-02$/);
  await page.locator('.idioma button[data-lang="en"]').click();
  await expect(page).toHaveURL(/#en-02$/);
  await expect(page.locator("#p-en-02")).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});

test("cada quiz de la demo carga sin errores y con el logo de CUNEF", async ({ page }) => {
  await page.goto(DEMO);
  const quizzes = await page.evaluate(() =>
    Array.from(document.querySelectorAll("iframe[data-src]")).map((f) => f.getAttribute("data-src")),
  );
  expect(quizzes.length).toBeGreaterThanOrEqual(20);
  for (const src of quizzes) {
    const errores = [];
    page.removeAllListeners("pageerror");
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto(DEMO.replace("index.html", src));
    const logo = await page.evaluate(() => {
      const i = document.querySelector('img[src*="cunef-logo"]');
      return i ? i.complete && i.naturalWidth > 0 : false;
    });
    expect(logo, src).toBe(true);
    expect(errores, src).toEqual([]);
  }
});

test("el ZIP del paso a paso trae la página, el logo y los ficheros de cada paso", async ({ page, request }) => {
  await page.goto(DEMO);
  const esperados = await page.evaluate(() => [
    "index.html",
    "logo/cunef-logo.png",
    ...Array.from(document.querySelectorAll("iframe[data-src]")).map((f) => f.getAttribute("data-src")),
  ]);
  const res = await request.get("/materiales/sesion4/quiz-paso-a-paso.zip");
  expect(res.status()).toBe(200);
  const zip = await res.body();
  const fin = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = zip.readUInt32LE(fin + 16);
  const nombres = [];
  for (let i = zip.readUInt16LE(fin + 10); i > 0; i--) {
    const largo = zip.readUInt16LE(p + 28);
    nombres.push(zip.toString("utf8", p + 46, p + 46 + largo));
    p += 46 + largo + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
  }
  for (const f of esperados) expect(nombres, f).toContain(`quiz-paso-a-paso/${f}`);
});

test.describe("móvil a 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  for (const lang of ["es", "en"]) {
    test(`${lang}: sin scroll lateral en la página`, async ({ page }) => {
      await abrir(page, lang);
      const ancho = page.viewportSize().width;
      expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(ancho);
    });
  }
});
