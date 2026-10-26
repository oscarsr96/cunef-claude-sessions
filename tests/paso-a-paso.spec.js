const { test, expect } = require("@playwright/test");

// Los ficheros de cada paso de la guía «Construye tu quiz» (coding-quiz.html): el quiz de cada
// paso se juega dentro de la guía y se descarga si te atascas. Los monta
// materiales/sesion4/fuentes/construir.py (paso_a_paso.py) en materiales/sesion4/paso-a-paso/.

test("cada quiz de la guía carga sin errores y con el logo de CUNEF", async ({ page }) => {
  await page.goto("/coding-quiz.html");
  const quizzes = await page.evaluate(() =>
    Array.from(document.querySelectorAll("iframe[data-src]")).map((f) => f.getAttribute("data-src")),
  );
  expect(quizzes.length).toBeGreaterThanOrEqual(30);
  for (const src of quizzes) {
    expect(src).toMatch(/^\.\/materiales\/sesion4\/paso-a-paso\/(es|en)\/\d\d\/index\.html$/);
    const errores = [];
    page.removeAllListeners("pageerror");
    page.on("pageerror", (e) => errores.push(e.message));
    await page.goto(src.replace(/^\./, ""));
    const logo = await page.evaluate(() => {
      const i = document.querySelector('img[src*="cunef-logo"]');
      return i ? i.complete && i.naturalWidth > 0 : false;
    });
    expect(logo, src).toBe(true);
    expect(errores, src).toEqual([]);
  }
});

test("el quiz se carga al llegar a su paso, no antes", async ({ page }) => {
  await page.goto("about:blank");
  await page.goto("/coding-quiz.html#es-04");
  await expect(page.locator("#p-es-04 iframe")).toHaveAttribute("src", "./materiales/sesion4/paso-a-paso/es/04/index.html");
  expect(await page.locator("#p-es-05 iframe").getAttribute("src")).toBeNull();
});

test("la dirección vieja del paso a paso lleva a la guía, con su ancla", async ({ page }) => {
  await page.goto("/materiales/sesion4/paso-a-paso/index.html#es-07");
  await expect(page).toHaveURL(/\/coding-quiz\.html#es-07$/);
  await expect(page.locator("#p-es-07")).toBeVisible();
  await page.goto("about:blank");
  await page.goto("/materiales/sesion4/paso-a-paso/");
  await expect(page).toHaveURL(/\/coding-quiz\.html#(es|en)-00$/);
});
