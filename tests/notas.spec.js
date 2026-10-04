const { test, expect } = require("@playwright/test");

// S3-28: cada ficha de notas debe corresponder a la slide del mismo número del deck.
// Insertar o quitar una slide desfasa todas las fichas siguientes: estos tests lo detectan.
const PARES = [
  { notas: "notas.html", deck: "sesion.html" },
  { notas: "notas2.html", deck: "sesion2.html" },
  { notas: "notas3.html", deck: "sesion3.html" },
];

// "DIVIDER BLOQUE 1" <-> "Bloque 1" y "DEMO: X" <-> "Demo · X"; mayúsculas, sin tildes.
const norm = (s) =>
  s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toUpperCase()
    .replace(/[:·]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^DIVIDER /, "");

async function leerNotas(page, notas) {
  await page.goto(`/${notas}`);
  return page.locator("article.ficha").evaluateAll((els) =>
    els.map((el) => ({
      num: el.querySelector(".ficha-num")?.textContent.trim() ?? "",
      src: el.querySelector("iframe[src]")?.getAttribute("src") ?? "",
    })),
  );
}

for (const { notas, deck } of PARES) {
  test.describe(`notas: ${notas} frente a ${deck}`, () => {
    test("una ficha por slide", async ({ page }) => {
      const fichas = await leerNotas(page, notas);
      await page.goto(`/${deck}`);
      const total = Number(await page.locator("#slideTotal").textContent());
      expect(fichas.length).toBe(total);
    });

    test("los iframes recorren el deck de 1 a N sin huecos ni repeticiones", async ({
      page,
    }) => {
      const fichas = await leerNotas(page, notas);
      expect(fichas.map((f) => f.src)).toEqual(
        fichas.map((_, i) => `./${deck}#${i + 1}`),
      );
    });

    test("el rótulo «SLIDE n / N» de cada ficha es su posición y el total del deck", async ({
      page,
    }) => {
      const fichas = await leerNotas(page, notas);
      await page.goto(`/${deck}`);
      const total = Number(await page.locator("#slideTotal").textContent());
      expect(fichas.map((f) => f.num.match(/SLIDE\s+(\d+)\s*\/\s*(\d+)/i)?.slice(1).map(Number))).toEqual(
        fichas.map((_, i) => [i + 1, total]),
      );
    });
  });
}

// (c) Solo notas3: el título de cada ficha es el data-title de la slide a la que apunta su iframe.
test.describe("notas3: cada ficha habla de su slide", () => {
  test("el título del ficha-num coincide con el data-title de la slide enlazada", async ({
    page,
  }) => {
    const fichas = await leerNotas(page, "notas3.html");
    await page.goto("/sesion3.html");
    const titulos = await page
      .locator("section.slide")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-title") ?? ""));

    const reales = fichas.map((f) => norm(f.num.split("·").slice(1).join("·")));
    const esperados = fichas.map((f) => {
      const n = Number(f.src.match(/#(\d+)$/)?.[1]);
      return norm(titulos[n - 1] ?? "");
    });
    expect(reales).toEqual(esperados);
    // y la slide enlazada es la de su número
    expect(fichas.map((f) => Number(f.src.match(/#(\d+)$/)?.[1]))).toEqual(
      fichas.map((_, i) => i + 1),
    );
  });
});
