const { test, expect } = require("@playwright/test");

// A04: los contadores de "slides" del home deben coincidir con #slideTotal real de cada deck.
const DECKS = ["sesion.html", "sesion2.html", "sesion3.html", "coding.html"];

// A04: los contadores de "exercises" del home deben coincidir con los <article class="ex"> reales.
const PRACTICAS = [
  "practica.html",
  "practica2.html",
  "practica3.html",
  "coding-practica.html",
];

// I2: los contadores de "challenges" del home deben coincidir con el #ringSub real de cada repaso.
const REPASOS = [
  "repaso.html",
  "repaso2.html",
  "repaso3.html",
  "coding-repaso.html",
];

test.describe("home: contadores de slides", () => {
  for (const deck of DECKS) {
    test(`la tarjeta de ${deck} anuncia el mismo número de slides que el deck`, async ({
      page,
    }) => {
      await page.goto("/index.html");
      const card = page.locator(`a.card[href="./${deck}"]`);
      const cardSlides = Number(
        (await card.locator('.card-meta .lx[lang="en"]').first().textContent()).match(
          /\d+/,
        )[0],
      );
      await page.goto(`/${deck}`);
      const deckSlides = Number(await page.locator("#slideTotal").textContent());
      expect(cardSlides).toBe(deckSlides);
    });
  }
});

test.describe("home: contadores de retos", () => {
  for (const repaso of REPASOS) {
    test(`la tarjeta de ${repaso} anuncia el mismo número de retos que la página`, async ({
      page,
    }) => {
      await page.goto("/index.html");
      const card = page.locator(`a.card[href="./${repaso}"]`);
      const cardChallenges = Number(
        (await card.locator('.card-meta .lx[lang="en"]').first().textContent()).match(
          /\d+/,
        )[0],
      );
      await page.goto(`/${repaso}`);
      const ringTotal = Number(
        (await page.locator("#ringSub").textContent()).match(/\/\s*(\d+)/)[1],
      );
      expect(cardChallenges).toBe(ringTotal);
    });
  }
});

test.describe("home: contadores de ejercicios", () => {
  for (const practica of PRACTICAS) {
    test(`la tarjeta de ${practica} anuncia el mismo número de ejercicios que la página`, async ({
      page,
    }) => {
      await page.goto("/index.html");
      const card = page.locator(`a.card[href="./${practica}"]`);
      const cardExercises = Number(
        (await card.locator('.card-meta .lx[lang="en"]').first().textContent()).match(
          /\d+/,
        )[0],
      );
      await page.goto(`/${practica}`);
      const realExercises = await page.locator("article.ex").count();
      expect(cardExercises).toBe(realExercises);
    });
  }
});

test.describe("home: contadores de duración", () => {
  for (const practica of PRACTICAS) {
    test(`la tarjeta de ${practica} anuncia la misma duración que la página`, async ({
      page,
    }) => {
      await page.goto("/index.html");
      const card = page.locator(`a.card[href="./${practica}"]`);
      const cardDuration = Number(
        (await card.locator('.card-meta .lx[lang="en"]').nth(1).textContent()).match(
          /\d+/,
        )[0],
      );
      await page.goto(`/${practica}`);
      const realDuration = Number(
        (await page.locator('.meta-row .lx[lang="en"]').nth(1).textContent()).match(
          /\d+/,
        )[0],
      );
      expect(cardDuration).toBe(realDuration);
    });
  }
});

test.describe("home: .picker-three a 1280px", () => {
  test("las 4 rejillas .picker-three renderizan 3 columnas", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/index.html");
    const grids = page.locator(".picker-three");
    await expect(grids).toHaveCount(4);
    const count = await grids.count();
    for (let i = 0; i < count; i++) {
      const columns = await grids.nth(i).evaluate(
        (el) => getComputedStyle(el).gridTemplateColumns,
      );
      expect(columns.trim().split(/\s+/)).toHaveLength(3);
    }
  });
});

// S3-04: los minutos de cada repaso en el home deben coincidir con los de la propia página.
test.describe("home: duración de los repasos", () => {
  for (const repaso of REPASOS) {
    test(`la tarjeta de ${repaso} anuncia la misma duración que la página`, async ({
      page,
    }) => {
      await page.goto("/index.html");
      const card = page.locator(`a.card[href="./${repaso}"]`);
      const cardMinutes = Number(
        (await card.locator('.card-meta .lx[lang="en"]').nth(1).textContent()).match(
          /\d+/,
        )[0],
      );
      await page.goto(`/${repaso}`);
      const realMinutes = Number(
        (await page.locator(".hero-meta .n").nth(1).textContent()).match(/\d+/)[0],
      );
      expect(cardMinutes).toBe(realMinutes);
    });
  }
});
