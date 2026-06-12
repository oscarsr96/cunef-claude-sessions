const { test, expect } = require("@playwright/test");

test.use({ viewport: { width: 375, height: 667 }, hasTouch: true });

test("en móvil el contenido no se escala con transform", async ({ page }) => {
  await page.goto("/sesion.html#2");
  const transform = await page
    .locator(".slide.active .slide-inner")
    .evaluate((el) => getComputedStyle(el).transform);
  expect(transform).toBe("none");
});

test("en móvil no hay overflow horizontal", async ({ page }) => {
  await page.goto("/sesion.html#2");
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test("los botones de navegación son táctiles (>=44px) y visibles", async ({ page }) => {
  await page.goto("/sesion.html#2");
  const box = await page.locator("#nextBtn").boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test("el swipe sigue cambiando de slide o fragmento", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.evaluate(() => {
    const t = (type, x) =>
      document.dispatchEvent(
        new TouchEvent(type, {
          changedTouches: [new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 })],
          touches: type === "touchstart" ? [new Touch({ identifier: 1, target: document.body, clientX: x, clientY: 300 })] : [],
        }),
      );
    t("touchstart", 300);
    t("touchend", 100);
  });
  // La portada no fragmenta, así que avanza de slide
  await expect(page.locator("#slideNum")).toHaveText("2");
});
