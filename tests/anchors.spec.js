const { test, expect } = require("@playwright/test");

// A02: anclas por id de slide (los enlaces a guia.html#privacidad)
test.describe("hash por id de slide", () => {
  test("guia.html#privacidad abre la slide de privacidad (8)", async ({ page }) => {
    await page.goto("/guia.html#privacidad");
    await expect(page.locator("#slideNum")).toHaveText("8");
    await expect(page.locator(".slide.active")).toHaveAttribute("id", "privacidad");
  });

  test("el hash numérico sigue funcionando en guia.html", async ({ page }) => {
    await page.goto("/guia.html#7");
    await expect(page.locator("#slideNum")).toHaveText("7");
    await page.goto("/sesion.html#5");
    await expect(page.locator("#slideNum")).toHaveText("5");
  });

  test("un hash desconocido abre la portada", async ({ page }) => {
    await page.goto("/guia.html#no-existe");
    await expect(page.locator("#slideNum")).toHaveText("1");
  });
});

// A15: Espacio sobre un botón enfocado dispara su clic, no "siguiente"
test.describe("Espacio y foco", () => {
  test("Espacio con el foco en Anterior retrocede", async ({ page }) => {
    // Primer divisor (sin fragmentos): así Anterior cambia de slide en vez de
    // ocultar un fragmento. Se localiza por clase para no acoplarse al número.
    await page.goto("/sesion.html");
    const n = await page.evaluate(
      () =>
        Array.from(document.querySelectorAll(".slide")).findIndex((s) =>
          s.classList.contains("slide-divider"),
        ) + 1,
    );
    expect(n).toBeGreaterThan(1);
    await page.goto("about:blank");
    await page.goto("/sesion.html#" + n);
    await expect(page.locator("#slideNum")).toHaveText(String(n));
    await page.focus("#prevBtn");
    await page.keyboard.press("Space");
    await expect(page.locator("#slideNum")).toHaveText(String(n - 1));
  });

  test("Espacio con el foco en body sigue avanzando", async ({ page }) => {
    await page.goto("/sesion.html#1");
    await page.keyboard.press("Space");
    await expect(page.locator("#slideNum")).toHaveText("2");
  });

  test("clic de ratón en ES y luego Espacio avanza (el foco no se queda en el toggle)", async ({ page }) => {
    await page.goto("/sesion.html#1");
    await page.click('#langToggle [data-lang="es"]');
    await expect(page.locator("html")).toHaveAttribute("data-lang", "es");
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
    await page.keyboard.press("Space");
    await expect(page.locator("#slideNum")).toHaveText("2");
  });

  test("Tab hasta ES y Espacio cambia el idioma sin avanzar", async ({ page }) => {
    await page.goto("/sesion.html#1");
    const esFocused = () =>
      page.evaluate(
        () => document.activeElement === document.querySelector('#langToggle [data-lang="es"]'),
      );
    for (let i = 0; i < 10 && !(await esFocused()); i++) await page.keyboard.press("Tab");
    expect(await esFocused()).toBe(true);
    await page.keyboard.press("Space");
    await expect(page.locator("html")).toHaveAttribute("data-lang", "es");
    await expect(page.locator("#slideNum")).toHaveText("1");
  });
});

// A09: el swipe ignora los gestos más verticales que horizontales (scroll)
test.describe("swipe con deriva vertical", () => {
  test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

  const swipe = (page, from, to) =>
    page.evaluate(([from, to]) => {
      const touch = (x, y) =>
        new Touch({ identifier: 1, target: document.body, clientX: x, clientY: y });
      document.dispatchEvent(
        new TouchEvent("touchstart", {
          touches: [touch(from.x, from.y)],
          changedTouches: [touch(from.x, from.y)],
        }),
      );
      document.dispatchEvent(
        new TouchEvent("touchend", { touches: [], changedTouches: [touch(to.x, to.y)] }),
      );
    }, [from, to]);

  test("un scroll diagonal (dx=-70, dy=400) no cambia de slide", async ({ page }) => {
    await page.goto("/sesion.html#5");
    await swipe(page, { x: 200, y: 100 }, { x: 130, y: 500 });
    await expect(page.locator("#slideNum")).toHaveText("5");
  });

  test("un swipe horizontal (dx=-100, dy=0) sí cambia de slide", async ({ page }) => {
    await page.goto("/sesion.html#5");
    await swipe(page, { x: 200, y: 300 }, { x: 100, y: 300 });
    await expect(page.locator("#slideNum")).toHaveText("6");
  });
});
