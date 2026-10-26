const { test, expect } = require("@playwright/test");

// Sesión 4 en VS Code: la slide del taller (5) y las cinco demos llevan el
// proyecto descargable (materiales/sesion4/). Si se inserta o quita una slide,
// la lista se desfasa y el test lo canta, como en adjuntos.spec.js.
const CON_PROYECTO = [5, 13, 19, 25, 31, 37];
const DEMOS = [13, 19, 25, 31, 37];
const ZIP = {
  en: { href: "./materiales/sesion4/claude-vscode-workshop.en.zip", raiz: "claude-vscode-workshop" },
  es: { href: "./materiales/sesion4/taller-claude-vscode.es.zip", raiz: "taller-claude-vscode" },
};

test("el proyecto se descarga justo en la slide del taller y en las cinco demos", async ({ page }) => {
  await page.goto("/coding.html");
  const conDescarga = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".slide"))
      .map((s, i) => (s.querySelector(".dl-btn") ? i + 1 : null))
      .filter(Boolean),
  );
  expect(conDescarga).toEqual(CON_PROYECTO);
  const demosConPrompt = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".slide"))
      .map((s, i) => (s.querySelector(".mini-ex-prompt .copy-btn") ? i + 1 : null))
      .filter(Boolean),
  );
  expect(demosConPrompt).toEqual(DEMOS);
});

test("cada enlace lleva al ZIP de su idioma, con la carpeta del proyecto como raíz", async ({ page, request }) => {
  await page.goto("/coding.html");
  for (const n of CON_PROYECTO) {
    const slide = page.locator(".slide").nth(n - 1);
    for (const lang of ["en", "es"]) {
      const enlace = slide.locator(`.dl-btn[lang="${lang}"]`);
      await expect(enlace).toHaveCount(1);
      await expect(enlace).toHaveAttribute("download", "");
      await expect(enlace).toHaveAttribute("href", ZIP[lang].href);
    }
  }
  for (const lang of ["en", "es"]) {
    const res = await request.get(ZIP[lang].href.replace(/^\./, ""));
    expect(res.status()).toBe(200);
    const nombres = (await res.body()).toString("latin1");
    for (const f of ["CLAUDE.md", lang === "es" ? "LEEME.md" : "README.md"]) {
      expect(nombres, `${lang}: ${f}`).toContain(`${ZIP[lang].raiz}/${f}`);
    }
    expect(nombres).toMatch(new RegExp(`${ZIP[lang].raiz}/python/4_\\w+\\.py`));
    expect(nombres).toMatch(new RegExp(`${ZIP[lang].raiz}/r/4_\\w+\\.R`));
  }
});

test("la sesión 4 ya no habla de Colab ni descarta Claude Code", async ({ request }) => {
  for (const pagina of ["/coding.html", "/coding-practica.html", "/coding-repaso.html", "/index.html"]) {
    const html = await (await request.get(pagina)).text();
    expect(html, pagina).not.toMatch(/\bColab\b/);
    expect(html, pagina).not.toMatch(/Nada de Claude Code|No Claude Code|Usar Claude Code \(/);
  }
});

test("los bloques de código se ven tal cual se teclean (sin ligaduras)", async ({ page }) => {
  await page.goto("/coding.html#6");
  const lig = await page.evaluate(
    () => getComputedStyle(document.querySelector(".slide.active .code-block")).fontVariantLigatures,
  );
  expect(lig).toBe("none");
});

test("tras descargar el proyecto en una demo, Espacio avanza de slide", async ({ page }) => {
  await page.goto("/coding.html#31");
  const descarga = page.waitForEvent("download");
  await page.locator(".slide.active .dl-btn:visible").click();
  expect((await descarga).suggestedFilename()).toBe("claude-vscode-workshop.en.zip");
  await expect(page.locator("#slideNum")).toHaveText("31");
  await page.keyboard.press("Space");
  await expect(page.locator("#slideNum")).toHaveText("32");
});

test("la práctica trae el «Antes de la sesión» enlazable, con el ZIP de cada idioma", async ({ page }) => {
  await page.goto("/coding-practica.html#preparar");
  const prep = page.locator("#preparar");
  await expect(prep).toBeVisible();
  for (const lang of ["en", "es"]) {
    await expect(prep.locator(`a[download][lang="${lang}"]`)).toHaveAttribute("href", ZIP[lang].href);
  }
});

test.describe("móvil a 390 px", () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test("Copiar y la descarga caben dentro de la caja en las cinco demos", async ({ page }) => {
    for (const lang of ["en", "es"]) {
      for (const n of DEMOS) {
        await page.goto("about:blank");
        await page.addInitScript((l) => localStorage.setItem("cunef-lang", l), lang);
        await page.goto(`/coding.html#${n}`);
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

// Vídeo de cada movimiento en su slide divisoria (materiales/sesion4/videos/),
// uno por idioma; al pasar de slide o cambiar de idioma no sigue sonando.
const CON_VIDEO = [9, 15, 21, 27, 33];

test("cada divisoria de bloque lleva el vídeo de su movimiento en los dos idiomas", async ({ page, request }) => {
  await page.goto("/coding.html");
  const videos = await page.evaluate(() =>
    Array.from(document.querySelectorAll(".slide")).flatMap((s, i) =>
      Array.from(s.querySelectorAll("video")).map((v) => ({
        n: i + 1,
        divider: s.classList.contains("slide-divider"),
        lang: v.getAttribute("lang"),
        src: v.getAttribute("src"),
        poster: v.getAttribute("poster"),
      })),
    ),
  );
  expect([...new Set(videos.map((v) => v.n))]).toEqual(CON_VIDEO);
  for (const v of videos) {
    expect(v.divider).toBe(true);
    expect(v.src).toMatch(new RegExp(`-${v.lang}\.mp4$`));
    for (const url of [v.src, v.poster]) {
      expect((await request.get(url)).status(), url).toBe(200);
    }
  }
  expect(videos.filter((v) => v.lang === "es")).toHaveLength(5);
  expect(videos.filter((v) => v.lang === "en")).toHaveLength(5);
});

test("el vídeo se pausa al pasar de slide y al cambiar de idioma", async ({ page }) => {
  const playVisible = () =>
    page.evaluate(async () => {
      const v = Array.from(document.querySelectorAll(".slide.active video")).find(
        (x) => getComputedStyle(x).display !== "none",
      );
      v.muted = true;
      await v.play();
      return !v.paused;
    });
  const allPaused = () => page.evaluate(() => Array.from(document.querySelectorAll("video")).every((v) => v.paused));

  await page.goto(`/coding.html#${CON_VIDEO[0]}`);
  expect(await playVisible()).toBe(true);
  await page.keyboard.press("ArrowRight");
  expect(await allPaused()).toBe(true);

  await page.keyboard.press("ArrowLeft");
  expect(await playVisible()).toBe(true);
  const otro = await page.evaluate(() => (document.documentElement.getAttribute("data-lang") === "es" ? "en" : "es"));
  await page.click(`#langToggle [data-lang="${otro}"]`);
  expect(await allPaused()).toBe(true);
});
