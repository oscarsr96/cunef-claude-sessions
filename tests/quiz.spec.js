const { test, expect } = require("@playwright/test");

test("flujo completo hasta resultados y reinicio", async ({ page }) => {
  // recorre los 12 retos: con la suite en paralelo tarda de 20 a 30 s
  test.setTimeout(60000);
  await page.goto("/repaso.html");
  await page.click("#startBtn");
  await expect(page.locator("#qCounter")).toHaveText("Challenge 1 / 12");
  await expect(page.locator("#scoreNum")).toHaveText("0");
  expect(await page.locator("#barFill").evaluate((el) => el.style.width)).toBe("0%");

  for (let i = 0; i < 12; i++) {
    const citems = page.locator(".citem");
    const citemCount = await citems.count();
    if (citemCount > 0) {
      for (let c = 0; c < citemCount; c++) {
        await citems.nth(c).locator(".bkt").first().click();
      }
    } else {
      await page.locator(".opt").first().click();
    }
    await page.click("#checkBtn");
    await page.click("#nextBtn");
  }

  await expect(page.locator("#resultScreen")).toBeVisible();
  await page.click("#replayBtn");
  await expect(page.locator("#quizScreen")).toBeVisible();
  await expect(page.locator("#qCounter")).toHaveText("Challenge 1 / 12");
  await expect(page.locator("#scoreNum")).toHaveText("0");
  expect(await page.locator("#barFill").evaluate((el) => el.style.width)).toBe("0%");
});

test("Enter con el foco en otra opción no califica la anterior (A07)", async ({ page }) => {
  await page.goto("/repaso.html");
  await page.click("#startBtn");
  const opts = page.locator(".opt");
  await opts.nth(0).click();
  await opts.nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#feedback")).toBeHidden();
  await expect(opts.nth(1)).toHaveClass(/\bsel\b/);
});

test("tras comprobar la respuesta el foco pasa al botón Siguiente", async ({ page }) => {
  await page.goto("/repaso.html");
  await page.click("#startBtn");
  await page.locator(".opt").first().click();
  await page.click("#checkBtn");
  await expect(page.locator("#nextBtn")).toBeFocused();
});

test("el feedback y el contador se anuncian a lectores de pantalla", async ({ page }) => {
  await page.goto("/repaso.html");
  await expect(page.locator("#feedback")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("#qCounter")).toHaveAttribute("aria-live", "polite");
});

test("Enter con el foco en Siguiente no preselecciona la primera opción de la siguiente pregunta", async ({ page }) => {
  await page.goto("/repaso.html");
  await page.click("#startBtn");
  await page.locator(".opt").first().click();
  await page.click("#checkBtn");
  await expect(page.locator("#nextBtn")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#qCounter")).toHaveText("Challenge 2 / 12");
  await expect(page.locator(".sel")).toHaveCount(0);
  await expect(page.locator("#checkBtn")).toBeDisabled();
});
