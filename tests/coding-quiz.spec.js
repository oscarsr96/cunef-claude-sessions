const { test, expect } = require("@playwright/test");

// Guía «Construye tu quiz» (sesión 4): la siguen los asistentes mientras Javier
// la proyecta. Todo en ES y EN. Se descargan la carpeta de partida de cada idioma
// (la que se abre en VS Code: Claude lee todo lo que hay en ella) y, aparte, el
// paso a paso (la demo ya hecha), construidos con materiales/sesion4/fuentes/construir.py.
// Cada paso que cita la guía para «si te atascas» tiene que existir en ese ZIP.
const PASO_A_PASO = "./materiales/sesion4/quiz-paso-a-paso.zip";
const ZIP = {
  en: {
    inicio: "./materiales/sesion4/build-your-quiz.en.zip",
    raiz: "build-your-quiz",
    dentro: ["CLAUDE.md", "README.md", "notes/", "brand/cunef-logo.png"],
  },
  es: {
    inicio: "./materiales/sesion4/construye-tu-quiz.es.zip",
    raiz: "construye-tu-quiz",
    dentro: ["CLAUDE.md", "LEEME.md", "apuntes/", "marca/cunef-logo.png"],
  },
};
const PRIMER_PROMPT = { en: /^I want to build a quiz so my students/, es: /^Quiero hacer un quiz para que mis alumnos/ };

async function abrir(page, lang, ruta = "/coding-quiz.html") {
  await page.goto("about:blank");
  await page.addInitScript((l) => localStorage.setItem("cunef-lang", l), lang);
  await page.goto(ruta);
}

// Nombres del directorio central de un ZIP publicado.
async function nombresDelZip(request, href) {
  const res = await request.get(href.replace(/^\./, ""));
  expect(res.status(), href).toBe(200);
  const zip = await res.body();
  const fin = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  let p = zip.readUInt32LE(fin + 16);
  const nombres = [];
  for (let i = zip.readUInt16LE(fin + 10); i > 0; i--) {
    const largo = zip.readUInt16LE(p + 28);
    nombres.push(zip.toString("utf8", p + 46, p + 46 + largo));
    p += 46 + largo + zip.readUInt16LE(p + 30) + zip.readUInt16LE(p + 32);
  }
  return nombres;
}

test("la guía trae los dos idiomas completos, con las mismas cifras, y el logo lleva al home", async ({ page, request }) => {
  const html = await (await request.get("/coding-quiz.html")).text();
  expect(html).not.toContain("\u2014");
  await page.goto("/coding-quiz.html");
  const pares = await page.evaluate(() => {
    const en = Array.from(document.querySelectorAll('.lx[lang="en"]'));
    // Sin contar el <code>: las carpetas del paso a paso (es/11, en/12) difieren por idioma.
    const cifras = (e) => {
      const copia = e.cloneNode(true);
      copia.querySelectorAll("code").forEach((c) => c.remove());
      return (copia.textContent.match(/\d+/g) || []).join(",");
    };
    return {
      en: en.length,
      es: document.querySelectorAll('.lx[lang="es"]').length,
      // Cada texto EN va seguido de su par ES: las cifras tienen que coincidir.
      distintos: en
        .filter((e) => e.nextElementSibling && e.nextElementSibling.matches('.lx[lang="es"]'))
        .filter((e) => cifras(e) !== cifras(e.nextElementSibling))
        .map((e) => e.textContent.trim().slice(0, 60)),
    };
  });
  expect(pares.en).toBeGreaterThan(100);
  expect(pares.en).toBe(pares.es);
  expect(pares.distintos).toEqual([]);
  await expect(page.locator(".bar-brand")).toHaveAttribute("href", "./index.html");
  for (const lang of ["en", "es"]) {
    await abrir(page, lang);
    const otro = lang === "en" ? "es" : "en";
    const visiblesDelOtro = await page.evaluate(
      (o) => Array.from(document.querySelectorAll(`.lx[lang="${o}"]`)).filter((e) => e.offsetParent !== null).length,
      otro,
    );
    expect(visiblesDelOtro, lang).toBe(0);
  }
});

test("los cinco hitos llevan prompt con Copiar y el texto en los dos idiomas", async ({ page }) => {
  await page.goto("/coding-quiz.html");
  for (let n = 1; n <= 5; n++) {
    const hito = page.locator(`#hito-${n}`);
    await expect(hito).toHaveCount(1);
    expect(await hito.locator(".copy-btn").count(), `hito ${n}`).toBeGreaterThan(0);
  }
  const cajas = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".ex-prompt")).map((c) => [
      c.querySelectorAll(".copy-btn").length,
      c.querySelectorAll('[data-copy][lang="en"]').length,
      c.querySelectorAll('[data-copy][lang="es"]').length,
    ]),
  );
  expect(cajas.length).toBe(10);
  for (const caja of cajas) expect(caja).toEqual([1, 1, 1]);
});

test.describe("Copiar", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  for (const lang of ["en", "es"]) {
    test(`${lang}: el prompt sale en una línea y el código con sus saltos`, async ({ page }) => {
      await abrir(page, lang);
      await page.locator("#hito-1 .copy-btn").first().click();
      const prompt = await page.evaluate(() => navigator.clipboard.readText());
      expect(prompt).toMatch(PRIMER_PROMPT[lang]);
      expect(prompt).not.toContain("\n");
      await expect(page.locator("#hito-1 .copy-btn").first()).toHaveClass(/is-copied/);

      await page.locator("#hito-4 .copy-btn").first().click();
      // El portapapeles de Windows devuelve los saltos como CRLF.
      const codigo = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
      expect(codigo.startsWith("  {\n")).toBe(true);
      expect(codigo).toContain(lang === "en" ? 'correct: "2",\n' : 'correcta: "2",\n');
      expect(codigo.endsWith("  }")).toBe(true);
    });
  }
});

test("se descargan la carpeta de partida, sola, y el paso a paso; el plan B lleva a la demo", async ({ page, request }) => {
  for (const lang of ["en", "es"]) {
    const z = ZIP[lang];
    await abrir(page, lang);
    const enlaces = page.locator(`#preparar a[download][lang="${lang}"]`);
    await expect(enlaces).toHaveCount(2);
    await expect(enlaces.nth(0)).toHaveAttribute("href", z.inicio);
    await expect(enlaces.nth(1)).toHaveAttribute("href", PASO_A_PASO);
    await expect(page.locator(`.plan-b a[lang="${lang}"]`)).toHaveAttribute(
      "href",
      `./materiales/sesion4/paso-a-paso/index.html#${lang}-01`,
    );

    const inicio = await nombresDelZip(request, z.inicio);
    expect(inicio.every((n) => n.startsWith(`${z.raiz}/`)), `${lang}: carpeta raíz`).toBe(true);
    expect(inicio.map((n) => n.slice(z.raiz.length + 1)).sort()).toEqual([...z.dentro].sort());
  }
});

test("cada hito dice qué paso copiar si te atascas, y ese fichero está en el paso a paso", async ({ page, request }) => {
  const nombres = await nombresDelZip(request, PASO_A_PASO);
  for (const lang of ["en", "es"]) {
    await abrir(page, lang);
    const porHito = await page.evaluate(
      (l) =>
        [1, 2, 3, 4, 5].map((n) =>
          Array.from(document.querySelectorAll(`#hito-${n} .lx[lang="${l}"] code`))
            .map((c) => c.textContent.trim())
            .filter((t) => new RegExp(`^${l}/\\d\\d(/|$)`).test(t)),
        ),
      lang,
    );
    porHito.forEach((rutas, i) => {
      expect(rutas.length, `${lang}: hito ${i + 1} sin paso de rescate`).toBeGreaterThan(0);
      for (const r of rutas) {
        const ruta = `quiz-paso-a-paso/${r}`;
        expect(nombres.some((n) => n === ruta || n.startsWith(ruta + "/")), `${lang}: ${r}`).toBe(true);
      }
    });
  }
});

test("el home enlaza la guía desde la sesión 4, en los dos idiomas", async ({ page }) => {
  for (const lang of ["en", "es"]) {
    await abrir(page, lang, "/index.html");
    const enlace = page.locator('a.guide-link[href="./coding-quiz.html"]');
    await expect(enlace).toHaveCount(1);
    await expect(enlace.locator(`.lx[lang="${lang}"]`)).toBeVisible();
  }
  await page.locator("a.guide-link").click();
  await expect(page).toHaveURL(/coding-quiz\.html$/);
});

test.describe("móvil a 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  for (const lang of ["en", "es"]) {
    test(`${lang}: sin scroll lateral, Copiar e idioma a la vista y texto a 16 px`, async ({ page }) => {
      await abrir(page, lang);
      // Con isMobile, innerWidth crece con el contenido: se compara con el viewport.
      const ancho = page.viewportSize().width;
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(ancho);
      for (const b of await page.locator("#langToggle button").all()) {
        const caja = await b.boundingBox();
        expect(caja.x + caja.width, "selector de idioma").toBeLessThanOrEqual(ancho);
      }
      const fuera = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".ex-prompt")).filter((c) => {
          const b = c.querySelector(".copy-btn").getBoundingClientRect();
          return b.right > c.getBoundingClientRect().right + 0.5;
        }).length,
      );
      expect(fuera).toBe(0);
      const pequenos = await page.evaluate(() =>
        Array.from(document.querySelectorAll(".intro, .ex-why, .ex-step > span:not(.ex-step-num), .ex-facts dd, .ex-prompt-text, .prep-note, .close-text"))
          .filter((e) => e.offsetParent !== null && parseFloat(getComputedStyle(e).fontSize) < 16)
          .map((e) => e.className + ": " + e.textContent.trim().slice(0, 30)),
      );
      expect(pequenos).toEqual([]);
      await abrir(page, lang, "/index.html");
      const guia = await page.locator("a.guide-link").boundingBox();
      expect(guia.x + guia.width).toBeLessThanOrEqual(ancho);
    });
  }
});
