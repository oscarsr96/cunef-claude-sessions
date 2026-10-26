const { test, expect } = require("@playwright/test");

// Guía «Construye tu quiz» (sesión 4): es la demo ya hecha, paso a paso, y los asistentes
// la siguen en la web mientras Javier la proyecta. Todo en ES y EN. La única descarga es la
// carpeta de partida (la que se abre en VS Code); los ficheros de cada paso se bajan sueltos.
// La monta materiales/sesion4/fuentes/construir.py (paso_a_paso.py + guia_quiz.py).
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

async function abrir(page, lang, ancla = "", ruta = "/coding-quiz.html") {
  await page.goto("about:blank");
  await page.addInitScript((l) => localStorage.setItem("cunef-lang", l), lang);
  await page.goto(ruta + ancla);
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

test("los dos idiomas recorren los 5 hitos, un paso a la vista, con su menú y el logo al home", async ({ page, request }) => {
  const html = await (await request.get("/coding-quiz.html")).text();
  expect(html).not.toContain("—");
  for (const lang of ["es", "en"]) {
    await abrir(page, lang);
    const datos = await page.evaluate((l) => {
      const pasos = Array.from(document.querySelectorAll(`.paso[lang="${l}"]`));
      const otro = l === "es" ? "en" : "es";
      return {
        ids: pasos.map((p) => p.id),
        visibles: pasos.filter((p) => !p.hidden).length,
        menu: Array.from(document.querySelectorAll(`.menu[lang="${l}"] a`)).map((a) => "p-" + a.getAttribute("href").slice(1)),
        hitos: [...new Set(pasos.slice(1).map((p) => p.dataset.hito))],
        sinContenido: pasos.slice(1).filter((p) => !p.querySelector(".mensaje, .accion")).map((p) => p.id),
        delOtro: Array.from(document.querySelectorAll(`.lx[lang="${otro}"]`)).filter((e) => e.offsetParent !== null).length,
      };
    }, lang);
    expect(datos.ids.length, lang).toBeGreaterThanOrEqual(16);
    expect(datos.ids[0], lang).toBe(`p-${lang}-00`);
    expect(datos.visibles, lang).toBe(1);
    expect(datos.menu, lang).toEqual(datos.ids);
    expect(datos.hitos, lang).toEqual(["1", "2", "3", "4", "5"]);
    expect(datos.sinContenido, lang).toEqual([]);
    expect(datos.delOtro, lang).toBe(0);
    await expect(page).toHaveURL(new RegExp(`#${lang}-00$`));
    await expect(page.locator(`#p-${lang}-00 h1`)).toBeVisible();
  }
  await expect(page.locator(".bar-brand")).toHaveAttribute("href", "./index.html");
});

test("cada hito abre con su recuadro y las cifras coinciden en los dos idiomas", async ({ page }) => {
  await page.goto("/coding-quiz.html");
  const datos = await page.evaluate(() => {
    // Sin <code> ni enlaces a pasos: los números de paso difieren por idioma (es/11, en/12).
    const cifras = (e) => {
      const copia = e.cloneNode(true);
      copia.querySelectorAll("code, .ir-paso").forEach((c) => c.remove());
      return (copia.textContent.match(/\d+/g) || []).join(",");
    };
    const de = (lang) => {
      const pasos = Array.from(document.querySelectorAll(`.paso[lang="${lang}"]`));
      const cajas = pasos.filter((p) => p.querySelector(".hito-box"));
      return {
        primeros: cajas.map((p) => [p.dataset.hito, p.dataset.i]),
        filas: cajas.map((p) => p.querySelectorAll(".hito-box dd").length),
        cifras: [pasos[0].querySelector(".prep"), pasos[0].querySelector(".meta-row"), ...cajas.map((p) => p.querySelector(".hito-box"))].map(cifras),
      };
    };
    return { es: de("es"), en: de("en") };
  });
  for (const lang of ["es", "en"]) {
    expect(datos[lang].primeros, lang).toEqual([["1", "0"], ["2", "0"], ["3", "0"], ["4", "0"], ["5", "0"]]);
    expect(datos[lang].filas, lang).toEqual([4, 4, 4, 4, 4]);
  }
  expect(datos.es.cifras).toEqual(datos.en.cifras);
});

test("antes de empezar, la única descarga es la carpeta de partida, con lo suyo dentro", async ({ page, request }) => {
  for (const lang of ["en", "es"]) {
    const z = ZIP[lang];
    await abrir(page, lang);
    const enlaces = page.locator(`#p-${lang}-00 a[download]`);
    await expect(enlaces).toHaveCount(1);
    await expect(enlaces).toHaveAttribute("href", z.inicio);
    await expect(enlaces).toBeVisible();
    const inicio = await nombresDelZip(request, z.inicio);
    expect(inicio.every((n) => n.startsWith(`${z.raiz}/`)), `${lang}: carpeta raíz`).toBe(true);
    expect(inicio.map((n) => n.slice(z.raiz.length + 1)).sort()).toEqual([...z.dentro].sort());
  }
  const zips = await page.evaluate(() =>
    Array.from(document.querySelectorAll("a[href]")).map((a) => a.getAttribute("href")).filter((h) => h.endsWith(".zip")),
  );
  expect([...new Set(zips)].sort()).toEqual([ZIP.en.inicio, ZIP.es.inicio].sort());
  expect((await request.get("/materiales/sesion4/quiz-paso-a-paso.zip")).status()).toBe(404);
});

test.describe("Copiar", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  for (const lang of ["en", "es"]) {
    test(`${lang}: cada mensaje lleva Copiar; el prompt sale en una línea y el código con sus saltos`, async ({ page }) => {
      await abrir(page, lang, `#${lang}-01`);
      const cuentas = await page.evaluate(
        (l) => [
          document.querySelectorAll(`.paso[lang="${l}"] .mensaje`).length,
          document.querySelectorAll(`.paso[lang="${l}"] .mensaje .copy-btn`).length,
          document.querySelectorAll(`.paso[lang="${l}"] .codigo .copy-btn`).length,
        ],
        lang,
      );
      expect(cuentas[0]).toBeGreaterThanOrEqual(15);
      expect(cuentas[1]).toBe(cuentas[0]);
      expect(cuentas[2]).toBe(1);

      const boton = page.locator(`#p-${lang}-01 .mensaje .copy-btn`);
      await boton.click();
      const prompt = await page.evaluate(() => navigator.clipboard.readText());
      expect(prompt).toMatch(PRIMER_PROMPT[lang]);
      expect(prompt).not.toContain("\n");
      await expect(boton).toHaveClass(/is-copied/);

      const paso = await page.evaluate((l) => document.querySelector(`.paso[lang="${l}"] .codigo`).closest(".paso").id, lang);
      await page.goto("about:blank");
      await page.goto(`/coding-quiz.html#${paso.slice(2)}`);
      await page.locator(`#${paso} .codigo .copy-btn`).click();
      // El portapapeles de Windows devuelve los saltos como CRLF.
      const codigo = (await page.evaluate(() => navigator.clipboard.readText())).replace(/\r\n/g, "\n");
      expect(codigo.startsWith("  {\n")).toBe(true);
      expect(codigo).toContain(lang === "en" ? 'correct: "2",\n' : 'correcta: "2",\n');
      expect(codigo.endsWith("  }")).toBe(true);
    });
  }
});

test("cada fichero de cada paso se descarga, y «si te atascas» lleva a un paso que trae lo que cita", async ({ page, request }) => {
  await page.goto("/coding-quiz.html");
  const datos = await page.evaluate(() => ({
    descargas: Array.from(document.querySelectorAll(".paso .dl")).map((a) => ({
      paso: a.closest(".paso").id,
      href: a.getAttribute("href"),
      fichero: a.closest(".fichero").querySelector("code").textContent,
    })),
    sinRescate: Array.from(document.querySelectorAll(".paso:not([id$='-00'])"))
      .filter((p) => !p.querySelector(".hito-box, .atasco-nota"))
      .map((p) => p.id),
    saltos: Array.from(document.querySelectorAll(".paso .ir-paso")).map((a) => ({
      desde: a.closest(".paso").getAttribute("lang"),
      destino: "p-" + a.getAttribute("href").slice(1),
      citados: Array.from(a.parentElement.querySelectorAll("code"))
        .map((c) => c.textContent)
        .filter((t) => /\.(js|html)$/.test(t)),
    })),
  }));
  expect(datos.descargas.length).toBeGreaterThanOrEqual(60);
  expect(datos.sinRescate).toEqual([]);
  for (const d of datos.descargas) {
    const [, lang, n] = d.paso.split("-");
    expect(d.href, d.paso).toBe(`./materiales/sesion4/paso-a-paso/${lang}/${n}/${d.fichero}`);
    expect((await request.get(d.href.replace(/^\./, ""))).status(), d.href).toBe(200);
  }
  // El botón descarga el fichero con su nombre, no abre el código en el navegador.
  await page.goto("about:blank");
  await page.goto("/coding-quiz.html#es-03");
  const [descarga] = await Promise.all([page.waitForEvent("download"), page.locator("#p-es-03 .dl").first().click()]);
  expect(descarga.suggestedFilename()).toBe("preguntas.js");
  // Hitos 1, 2, 3 y 5 en cada idioma (recuadro y nota de los demás pasos), y el aviso del hito 4.
  expect(datos.saltos.length).toBeGreaterThanOrEqual(10);
  for (const s of datos.saltos) {
    expect(s.destino.split("-")[1], s.destino).toBe(s.desde);
    expect(s.citados.length, s.destino).toBeGreaterThan(0);
    for (const f of s.citados) {
      expect(datos.descargas.some((d) => d.paso === s.destino && d.fichero === f), `${s.destino}: ${f}`).toBe(true);
    }
  }
});

test("las flechas y los botones pasan de paso, y al cambiar de idioma sigue en el mismo hito", async ({ page }) => {
  await abrir(page, "es");
  await expect(page.locator("#ant")).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/#es-01$/);
  await page.locator("#sig").click();
  await expect(page).toHaveURL(/#es-02$/);
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/#es-01$/);
  // El hito 4 empieza en es-12 y en en-13: el idioma lleva al mismo punto del hito, no al mismo número.
  await page.locator('.menu[lang="es"] a[href="#es-12"]').click();
  await expect(page.locator("#p-es-12 .hito-box")).toBeVisible();
  await page.locator('#langToggle button[data-lang="en"]').click();
  await expect(page).toHaveURL(/#en-13$/);
  await expect(page.locator("#p-en-13 .hito-box")).toBeVisible();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  await page.locator('#langToggle button[data-lang="es"]').click();
  await expect(page).toHaveURL(/#es-12$/);
  // Hito 5: ES tiene «busca en el resto» y «hazlo», que el ensayo EN no necesitó.
  for (const [desde, hasta] of [["es-19", "en-18"], ["es-17", "en-16"], ["en-17", "es-18"], ["en-19", "es-20"]]) {
    await page.locator(`#langToggle button[data-lang="${desde.slice(0, 2)}"]`).click();
    await page.locator(`.menu a[href="#${desde}"]`).click();
    await page.locator(`#langToggle button[data-lang="${hasta.slice(0, 2)}"]`).click();
    await expect(page, desde).toHaveURL(new RegExp(`#${hasta}$`));
  }
});

test("el home enlaza la guía desde la sesión 4, en los dos idiomas", async ({ page }) => {
  for (const lang of ["en", "es"]) {
    await abrir(page, lang, "", "/index.html");
    const enlace = page.locator('a.guide-link[href="./coding-quiz.html"]');
    await expect(enlace).toHaveCount(1);
    await expect(enlace.locator(`.lx[lang="${lang}"]`)).toBeVisible();
  }
  await page.locator("a.guide-link").click();
  await expect(page).toHaveURL(/coding-quiz\.html(#en-00)?$/);
});

test.describe("móvil a 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  for (const lang of ["en", "es"]) {
    test(`${lang}: sin scroll lateral, índice plegado, botones dentro de su caja y texto a 16 px`, async ({ page }) => {
      await abrir(page, lang);
      // Con isMobile, innerWidth crece con el contenido: se compara con el viewport.
      const ancho = page.viewportSize().width;
      expect(await page.locator(`.menu[lang="${lang}"] details`).evaluate((d) => d.open)).toBe(false);
      for (const b of await page.locator("#langToggle button").all()) {
        const caja = await b.boundingBox();
        expect(caja.x + caja.width, "selector de idioma").toBeLessThanOrEqual(ancho);
      }
      const ids = await page.evaluate((l) => Array.from(document.querySelectorAll(`.paso[lang="${l}"]`)).map((p) => p.id.slice(2)), lang);
      for (const id of ids) {
        await page.evaluate((i) => { location.hash = i; }, id);
        await expect(page.locator(`#p-${id}`)).toBeVisible();
        const fallos = await page.evaluate((w) => {
          const paso = document.querySelector(".paso:not([hidden])");
          const fuera = Array.from(paso.querySelectorAll(".copy-btn, .dl")).filter((b) => {
            const caja = b.closest(".bloque, .copiable").getBoundingClientRect();
            return b.getBoundingClientRect().right > Math.min(caja.right, w) + 0.5;
          });
          const pequenos = Array.from(
            paso.querySelectorAll(".intro, .ex-step > span:not(.ex-step-num), .prep-note, .hito-porque, .ex-facts dd, .bloque > p, .respuesta li, .respuesta td, .close-text"),
          )
            .concat(Array.from(document.querySelectorAll(".aviso .lx")).filter((e) => e.offsetParent !== null))
            .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 16);
          return {
            ancho: document.documentElement.scrollWidth,
            fuera: fuera.map((b) => b.textContent),
            pequenos: pequenos.map((e) => e.className + ": " + e.textContent.trim().slice(0, 30)),
          };
        }, ancho);
        expect(fallos.ancho, id).toBeLessThanOrEqual(ancho);
        expect(fallos.fuera, id).toEqual([]);
        expect(fallos.pequenos, id).toEqual([]);
      }
      await abrir(page, lang, "", "/index.html");
      const guia = await page.locator("a.guide-link").boundingBox();
      expect(guia.x + guia.width).toBeLessThanOrEqual(ancho);
    });
  }
});
