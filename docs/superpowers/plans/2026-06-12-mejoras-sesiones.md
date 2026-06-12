# Mejoras de las Sesiones: Plan de Implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Convertir los tres decks de slides en presentaciones con revelado progresivo, herramientas de presentador en directo (B, rejilla, QR), layout móvil real, contenido limpio de rasgos IA con mini-ejemplos CUNEF, y chuletas de presentador imprimibles.

**Architecture:** Toda la lógica de presentación vive en `script.js` (compartido por las 3 sesiones) y `styles.css`. El contenido bilingüe usa pares de nodos `.lx[lang="en"]`/`.lx[lang="es"]` (visibilidad controlada por `html[data-lang]` en CSS) más atributos `data-en`/`data-es` para `<title>`, meta description y atributos (`title`, `alt`, etc., aplicados por `i18n.js`). Las chuletas son páginas HTML independientes con CSS propio embebido. Tests E2E con Playwright sirviendo el sitio estático con `python -m http.server`.

**Tech Stack:** HTML/CSS/JS vanilla sin build step, Playwright (@playwright/test) para E2E, Python http.server para servir en tests.

**Spec:** `docs/superpowers/specs/2026-06-12-mejoras-sesiones-design.md`

**Rama:** `mejoras-sesiones` (ya creada, con el spec commiteado).

---

## Datos del codebase que necesitas

- Decks: `sesion.html` (34 slides), `sesion2.html` (32), `sesion3.html` (25). Todos cargan `./i18n.js` y `./script.js`.
- Estructura de un slide normal: `<section class="slide" data-title="...">` → `<div class="slide-inner">` (a veces `slide-inner two-col`). Portada: `section.slide.slide-cover` → `.cover-grid`. Separadores: `section.slide.slide-divider` → `.divider-inner`.
- Cabeceras dentro de un slide: `.kicker`, `.kicker-ex`, `h2`/`.h2`/`.h2-ex`, `.lead` (párrafo introductorio).
- Contenedores repetidos observados: `ol.agenda > li`, `.limit-grid > .limit-card`, `.vs-grid > .vs-card`, `.proj-steps > .proj-step`, `.files-grid > .file-card`, `.close-grid > .close-item`, `.ex-steps`, `.compare`, `.recipe`, `.tips`, listas `ul`/`ol` genéricas. Cada deck tiene clases propias adicionales (`pt-*`, `lg-*` en sesion2/3); por eso la detección es genérica, no una lista de selectores.
- **Patrón bilingüe crítico:** hay dos variantes. (a) El elemento repetido contiene dentro los pares `.lx` (ej.: `agenda > li`, cada `li` tiene spans EN y ES dentro). (b) El elemento repetido ES el nodo `.lx`, y van alternados EN,ES,EN,ES (ej.: `ul` dentro de `.vs-card`: `li.lx[lang=en]`, `li.lx[lang=es]`, `li.lx[lang=en]`...). En el caso (b), el par EN+ES debe revelarse como UN solo fragmento o el revelado se desincroniza entre idiomas.
- `script.js` actual: `showSlide(idx)`, `next()`, `prev()`, `fitSlide(slide)` (escala `.slide-inner/.divider-inner/.cover-grid` con `transform: scale()` para encajar sin scroll), `fitForPrint`, handler de teclado (flechas, espacio, Home/End, `?`/H ayuda, P imprimir, Escape cierra ayuda), swipe táctil, estado inicial desde hash `#n`, listener de `langchange` que re-ejecuta `fitSlide`.
- Botones flotantes `#prevBtn`/`#nextBtn` existen en el HTML (clase `.ctrl`, 48px, en `.controls`). Panel de ayuda: `#help` con `.help-inner`, lista de atajos `<kbd>`.
- `styles.css` (~1665 líneas): media queries existentes en 720px (puntuales) y 900px (colapsa `two-col`, `compare`, `recipe`, `limit-grid`, `ex-steps`, `proj-steps`, `files-grid`, `close-grid` a 1 columna; compacta topbar). `@media print` desde línea ~1780.
- URL de producción: `https://cunef-claude-sessions.vercel.app/` (verificada con HTTP 200). **Confirmar con el usuario antes de la Task 6 por si existe dominio propio.**
- `.gitignore` actual ignora `*.docx`, `.vercel`, `.playwright-mcp/`. No hay `package.json` todavía.

## Convenciones para TODO el plan

- Commits en español, modo imperativo, <72 chars, formato `tipo: descripción` como el historial existente (`feat:`, `fix:`, `docs:`).
- NUNCA uses em dashes (—) en contenido nuevo, ni en español ni en inglés. Español siempre con tildes.
- Todo texto visible nuevo en los decks debe ser bilingüe: par de nodos `.lx` EN+ES hermanos, EN primero, siguiendo el patrón exacto del HTML circundante.
- Después de cada task, ejecuta la suite completa: `npx playwright test`.

---

### Task 1: Infraestructura de tests E2E

**Files:**
- Create: `package.json`
- Create: `playwright.config.js`
- Create: `tests/nav.spec.js`
- Modify: `.gitignore`

- [ ] **Step 1: Crear package.json**

```json
{
  "name": "cunef-claude-sessions",
  "private": true,
  "scripts": {
    "test": "playwright test"
  },
  "devDependencies": {
    "@playwright/test": "^1.49.0"
  }
}
```

- [ ] **Step 2: Instalar dependencias y navegador**

Run: `npm install` y después `npx playwright install chromium`
Expected: instala sin errores. Si `playwright install` falla por permisos, reintenta con `npx playwright install chromium --with-deps`.

- [ ] **Step 3: Crear playwright.config.js**

```js
// @ts-check
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./tests",
  timeout: 30000,
  use: {
    baseURL: "http://localhost:8123",
  },
  webServer: {
    command: "python -m http.server 8123",
    port: 8123,
    reuseExistingServer: true,
  },
  projects: [{ name: "chromium", use: { browserName: "chromium" } }],
});
```

- [ ] **Step 4: Escribir el smoke test de navegación**

`tests/nav.spec.js`:

```js
const { test, expect } = require("@playwright/test");

const DECKS = ["sesion.html", "sesion2.html", "sesion3.html"];

for (const deck of DECKS) {
  test.describe(deck, () => {
    test("carga y muestra el contador de slides", async ({ page }) => {
      await page.goto(`/${deck}`);
      const totalText = await page.locator("#slideTotal").textContent();
      expect(Number(totalText)).toBeGreaterThan(10);
      await expect(page.locator("#slideNum")).toHaveText("1");
    });

    test("End y Home navegan a la última y primera slide", async ({ page }) => {
      await page.goto(`/${deck}`);
      const total = await page.locator("#slideTotal").textContent();
      await page.keyboard.press("End");
      await expect(page.locator("#slideNum")).toHaveText(total);
      await page.keyboard.press("Home");
      await expect(page.locator("#slideNum")).toHaveText("1");
    });

    test("el deep-link por hash abre la slide correcta", async ({ page }) => {
      await page.goto(`/${deck}#3`);
      await expect(page.locator("#slideNum")).toHaveText("3");
    });

    test("el toggle de idioma cambia data-lang", async ({ page }) => {
      await page.goto(`/${deck}`);
      await page.click('#langToggle [data-lang="es"]');
      await expect(page.locator("html")).toHaveAttribute("data-lang", "es");
      await page.click('#langToggle [data-lang="en"]');
      await expect(page.locator("html")).toHaveAttribute("data-lang", "en");
    });
  });
}
```

- [ ] **Step 5: Ejecutar y verificar que pasa**

Run: `npx playwright test`
Expected: todos los tests PASS (12 tests: 4 por deck). Si `python` no está en PATH del runner, cambia el comando del webServer a `py -m http.server 8123`.

- [ ] **Step 6: Actualizar .gitignore**

Añadir al final de `.gitignore`:

```
# Node / Playwright
node_modules/
test-results/
playwright-report/
```

- [ ] **Step 7: Commit**

```bash
git add package.json package-lock.json playwright.config.js tests/nav.spec.js .gitignore
git commit -m "test: infraestructura E2E con Playwright y smoke tests de navegación"
```

---

### Task 2: Revelado progresivo

**Files:**
- Modify: `script.js`
- Modify: `styles.css` (añadir sección de fragmentos al final, antes de `@media print`)
- Test: `tests/fragments.spec.js`

La detección es automática por reglas (spec, sección 1). Algoritmo:

1. Portada y separadores no fragmentan. Solo se procesa `.slide-inner`.
2. Los hijos directos se agrupan en "grupos": un elemento normal es un grupo de 1; los nodos `.lx` consecutivos con misma firma (tag+className) e idiomas distintos forman un grupo conjunto (par EN+ES).
3. Grupos cuya firma es de cabecera (`.kicker`, `.kicker-ex`, `h2`, `.h2`, `.h2-ex`, `.lead`) quedan siempre visibles.
4. El resto se expande: un `div` sin clases es un envoltorio y se procesa recursivamente (máx. 3 niveles); un `ul`/`ol` con ≥2 grupos `li` fragmenta por `li`; un contenedor con ≥2 grupos hijos de firma repetida (grid de tarjetas) fragmenta por esos hijos; cualquier otro bloque es un fragmento entero.
5. Si el slide produce <2 fragmentos, no se fragmenta (se muestra completo).

Los fragmentos ocultos conservan su espacio (`visibility: hidden`, no `display: none`) para que `fitSlide` calcule la escala con el layout completo y el slide no salte al revelar.

- [ ] **Step 1: Escribir los tests que van a fallar**

`tests/fragments.spec.js`:

```js
const { test, expect } = require("@playwright/test");

// La slide 2 de sesion.html es la Agenda: ol.agenda con 5 li => 5 fragmentos.
test("entrar avanzando muestra la slide con fragmentos ocultos", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(0);
  const hidden = await page.locator(".slide.active .frag").count();
  expect(hidden).toBeGreaterThan(0);
});

test("cada avance revela un fragmento y al agotarse pasa de slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight"); // entra en slide 2
  const agendaItems = 5;
  for (let i = 1; i <= agendaItems; i++) {
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("#slideNum")).toHaveText("2");
  }
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#slideNum")).toHaveText("3");
});

test("retroceder oculta el último fragmento antes de cambiar de slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("ArrowRight"); // slide 2, 0 revelados
  await page.keyboard.press("ArrowRight"); // revela 1
  await page.keyboard.press("ArrowLeft"); // oculta 1
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag.is-revealed")).toHaveCount(0);
  await page.keyboard.press("ArrowLeft"); // retrocede a slide 1
  await expect(page.locator("#slideNum")).toHaveText("1");
});

test("retroceder a una slide la muestra completa", async ({ page }) => {
  await page.goto("/sesion.html#3");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("#slideNum")).toHaveText("2");
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("la navegación por hash muestra la slide completa", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("portada y separadores no fragmentan", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await expect(page.locator(".slide.active .frag")).toHaveCount(0);
});

test("los pares EN/ES de un mismo fragmento se revelan juntos", async ({ page }) => {
  // Busca en sesion.html una slide con li.lx alternados (ej. vs-card).
  // Tras revelar todo en EN, cambiar a ES no debe dejar fragmentos a medias.
  await page.goto("/sesion.html#3");
  await page.click('#langToggle [data-lang="es"]');
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
  await page.click('#langToggle [data-lang="en"]');
});
```

- [ ] **Step 2: Ejecutar y verificar que fallan**

Run: `npx playwright test tests/fragments.spec.js`
Expected: FAIL (no existe la clase `.frag`).

- [ ] **Step 3: Añadir el CSS de fragmentos**

En `styles.css`, justo antes de la sección `@media print`:

```css
/* =========================================================
   FRAGMENTOS (revelado progresivo)
   ========================================================= */

.frag {
  opacity: 0;
  visibility: hidden;
  transform: translateY(8px);
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0s linear 0.25s;
}

.frag.is-revealed {
  opacity: 1;
  visibility: visible;
  transform: none;
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0s;
}

@media (prefers-reduced-motion: reduce) {
  .frag,
  .frag.is-revealed {
    transition: none;
  }
}
```

Y DENTRO del primer bloque `@media print` existente:

```css
  .frag {
    opacity: 1 !important;
    visibility: visible !important;
    transform: none !important;
  }
```

- [ ] **Step 4: Implementar la detección y el revelado en script.js**

Añadir después de la declaración de `slides` y antes de `fitSlide`:

```js
// ---- Fragmentos (revelado progresivo) ----
const HEADER_SEL = ".kicker, .kicker-ex, h2, .h2, .h2-ex, .lead";

// Agrupa hijos directos; los .lx consecutivos con misma firma e idiomas
// distintos son un único grupo (par EN+ES que se revela junto).
function groupChildren(el) {
  const kids = Array.from(el.children);
  const groups = [];
  let i = 0;
  while (i < kids.length) {
    const first = kids[i];
    const group = [first];
    if (first.classList.contains("lx")) {
      const langs = new Set([first.getAttribute("lang")]);
      while (
        i + 1 < kids.length &&
        kids[i + 1].classList.contains("lx") &&
        kids[i + 1].tagName === first.tagName &&
        kids[i + 1].className === first.className &&
        !langs.has(kids[i + 1].getAttribute("lang"))
      ) {
        i += 1;
        langs.add(kids[i].getAttribute("lang"));
        group.push(kids[i]);
      }
    }
    groups.push(group);
    i += 1;
  }
  return groups;
}

function signature(el) {
  return el.tagName + "|" + el.className;
}

function repeatedChildGroups(el) {
  const groups = groupChildren(el);
  const counts = {};
  groups.forEach(function (g) {
    const s = signature(g[0]);
    counts[s] = (counts[s] || 0) + 1;
  });
  const repeated = groups.filter(function (g) {
    return counts[signature(g[0])] >= 2;
  });
  return repeated.length >= 2 ? repeated : null;
}

function expandInto(group, out, depth) {
  const el = group[0];
  const isWrapper = el.tagName === "DIV" && el.classList.length === 0;
  if (isWrapper && depth < 3) {
    groupChildren(el).forEach(function (sub) {
      if (sub[0].matches(HEADER_SEL)) return;
      expandInto(sub, out, depth + 1);
    });
    return;
  }
  if (el.tagName === "UL" || el.tagName === "OL") {
    const lis = groupChildren(el);
    if (lis.length >= 2) {
      lis.forEach(function (g) {
        out.push(g);
      });
      return;
    }
  }
  const rep = repeatedChildGroups(el);
  if (rep) {
    rep.forEach(function (g) {
      out.push(g);
    });
    return;
  }
  out.push(group);
}

function computeFragments(slide) {
  if (slide.matches(".slide-cover, .slide-divider")) return [];
  const inner = slide.querySelector(".slide-inner");
  if (!inner) return [];
  const out = [];
  groupChildren(inner).forEach(function (g) {
    if (g[0].matches(HEADER_SEL)) return;
    expandInto(g, out, 0);
  });
  return out.length >= 2 ? out : [];
}

const slideFrags = slides.map(computeFragments);
slideFrags.forEach(function (frags) {
  frags.forEach(function (group) {
    group.forEach(function (el) {
      el.classList.add("frag");
    });
  });
});

let revealed = 0;

function applyFrags() {
  slideFrags[current].forEach(function (group, i) {
    group.forEach(function (el) {
      el.classList.toggle("is-revealed", i < revealed);
    });
  });
}
```

Modificar `showSlide` para aceptar un modo de entrada y aplicar fragmentos:

```js
function showSlide(idx, fragMode) {
  current = Math.max(0, Math.min(total - 1, idx));
  // ... (cuerpo existente sin cambios) ...
  revealed = fragMode === "start" ? 0 : slideFrags[current].length;
  applyFrags();
  fitSlide(slides[current]);
}
```

(La línea `fitSlide(slides[current])` ya existe al final de `showSlide`; inserta las dos líneas de fragmentos justo antes.)

Modificar `next` y `prev`:

```js
function next() {
  if (revealed < slideFrags[current].length) {
    revealed += 1;
    applyFrags();
    return;
  }
  if (current < total - 1) showSlide(current + 1, "start");
}

function prev() {
  if (revealed > 0) {
    revealed -= 1;
    applyFrags();
    return;
  }
  if (current > 0) showSlide(current - 1, "full");
}
```

Las llamadas existentes `showSlide(0)`, `showSlide(total - 1)`, `showSlide(initial - 1)` no se tocan: sin segundo argumento, `fragMode` es `undefined` y el slide se muestra completo (comportamiento correcto para Home/End/hash).

- [ ] **Step 5: Ejecutar los tests de fragmentos**

Run: `npx playwright test tests/fragments.spec.js`
Expected: PASS. Si "entrar avanzando" falla porque la slide 2 no genera fragmentos, depura `computeFragments` contra el HTML real de la agenda (ol.agenda con 5 li debe dar 5 grupos).

- [ ] **Step 6: Ejecutar la suite completa y revisar a mano**

Run: `npx playwright test`
Expected: PASS, incluida `nav.spec.js` (End/Home siguen funcionando porque van por `showSlide` directo).

Revisión manual obligatoria: abre `http://localhost:8000/sesion.html`, recorre las 34 slides con flecha derecha comprobando que el orden de revelado es razonable y que ningún slide queda vacío al entrar (solo cabecera está bien; vacío del todo no). Repite un muestreo de 8-10 slides en sesion2 y sesion3. Si alguna slide fragmenta mal de forma sistemática (categoría entera de slides), ajusta `HEADER_SEL` o las reglas; si es un caso aislado tolerable, anótalo y sigue (el spec acepta orden subóptimo puntual).

- [ ] **Step 7: Commit**

```bash
git add script.js styles.css tests/fragments.spec.js
git commit -m "feat: revelado progresivo de fragmentos estilo PowerPoint"
```

---

### Task 3: Tecla B (pantalla en negro)

**Files:**
- Modify: `script.js`
- Modify: `styles.css`
- Modify: `sesion.html`, `sesion2.html`, `sesion3.html` (panel de ayuda)
- Test: `tests/presenter.spec.js`

- [ ] **Step 1: Test que falla**

`tests/presenter.spec.js`:

```js
const { test, expect } = require("@playwright/test");

test("la tecla B funde a negro y restaura", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await page.keyboard.press("b");
  await expect(page.locator(".blackout")).toHaveClass(/is-on/);
  await page.keyboard.press("b");
  await expect(page.locator(".blackout")).not.toHaveClass(/is-on/);
});

test("clic sobre el negro lo quita", async ({ page }) => {
  await page.goto("/sesion.html#2");
  await page.keyboard.press("b");
  await page.locator(".blackout").click();
  await expect(page.locator(".blackout")).not.toHaveClass(/is-on/);
});
```

Run: `npx playwright test tests/presenter.spec.js`
Expected: FAIL.

- [ ] **Step 2: CSS**

En `styles.css`, tras la sección de fragmentos:

```css
/* ---- Pantalla en negro (tecla B) ---- */
.blackout {
  position: fixed;
  inset: 0;
  background: #000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.3s ease;
  z-index: 300;
}
.blackout.is-on {
  opacity: 1;
  pointer-events: auto;
}
@media print {
  .blackout {
    display: none;
  }
}
```

- [ ] **Step 3: JS**

En `script.js`, antes del handler de teclado:

```js
// ---- Pantalla en negro (B) ----
const blackout = document.createElement("div");
blackout.className = "blackout";
blackout.setAttribute("aria-hidden", "true");
document.body.appendChild(blackout);

function toggleBlackout() {
  blackout.classList.toggle("is-on");
}

blackout.addEventListener("click", function () {
  blackout.classList.remove("is-on");
});
```

En el handler de `keydown`, añadir antes del caso de Escape:

```js
  } else if (e.key === "b" || e.key === "B") {
    e.preventDefault();
    toggleBlackout();
```

Y en el caso de Escape, además de cerrar la ayuda: `blackout.classList.remove("is-on");`

- [ ] **Step 4: Añadir B al panel de ayuda de los 3 decks**

Localiza `#help` en cada deck (busca `id="help"`) y añade a la lista de atajos un `<li>` siguiendo el patrón bilingüe exacto de los `<li>` existentes (par `.lx` EN/ES), con `<kbd>B</kbd>` y texto EN "Black screen on/off" / ES "Pantalla en negro sí/no".

- [ ] **Step 5: Verificar y commit**

Run: `npx playwright test`
Expected: PASS.

```bash
git add script.js styles.css sesion.html sesion2.html sesion3.html
git commit -m "feat: tecla B para fundir la pantalla a negro"
```

---

### Task 4: Vista rejilla (G / Esc)

**Files:**
- Modify: `script.js`
- Modify: `styles.css`
- Modify: `sesion.html`, `sesion2.html`, `sesion3.html` (panel de ayuda)
- Test: `tests/presenter.spec.js` (ampliar)

Las miniaturas son clones del DOM de cada slide escalados con `transform: scale()`. Los clones llevan los fragmentos forzados a visible por CSS. Prioridad de Escape: rejilla abierta > panel de ayuda.

- [ ] **Step 1: Tests que fallan (añadir a tests/presenter.spec.js)**

```js
test("G abre la rejilla y clic en una miniatura salta a esa slide", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("g");
  await expect(page.locator(".grid-view")).toBeVisible();
  await page.locator(".grid-item").nth(4).click();
  await expect(page.locator(".grid-view")).toBeHidden();
  await expect(page.locator("#slideNum")).toHaveText("5");
  // Al saltar desde la rejilla la slide se muestra completa
  await expect(page.locator(".slide.active .frag:not(.is-revealed)")).toHaveCount(0);
});

test("Escape cierra la rejilla", async ({ page }) => {
  await page.goto("/sesion.html#1");
  await page.keyboard.press("g");
  await expect(page.locator(".grid-view")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator(".grid-view")).toBeHidden();
});

test("la rejilla muestra una miniatura por slide", async ({ page }) => {
  await page.goto("/sesion.html");
  const total = Number(await page.locator("#slideTotal").textContent());
  await page.keyboard.press("g");
  await expect(page.locator(".grid-item")).toHaveCount(total);
});
```

Run: `npx playwright test tests/presenter.spec.js`
Expected: FAIL los 3 nuevos.

- [ ] **Step 2: CSS de la rejilla**

Antes de escribirlo, lee las reglas de `.slide` al principio de `styles.css` para saber cómo se posiciona (los slides no activos suelen estar ocultos con `display: none` u `opacity`; el clon lleva la clase `active` para forzar visibilidad y se re-posiciona dentro de la miniatura). Ajusta los overrides si hace falta. Base:

```css
/* ---- Vista rejilla (G) ---- */
.grid-view {
  position: fixed;
  inset: 0;
  z-index: 250;
  background: rgba(26, 31, 108, 0.92);
  overflow-y: auto;
  padding: 64px 32px 32px;
}
.grid-view[hidden] {
  display: none;
}
.grid-view-inner {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
  max-width: 1400px;
  margin: 0 auto;
}
.grid-item {
  border: none;
  background: none;
  padding: 0;
  cursor: pointer;
  text-align: left;
}
.grid-thumb {
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 6px;
  background: var(--paper);
  position: relative;
  border: 2px solid transparent;
  transition: border-color 0.2s ease, transform 0.2s ease;
}
.grid-item:hover .grid-thumb {
  border-color: var(--accent);
  transform: translateY(-2px);
}
.grid-thumb .slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 1280px;
  height: 800px;
  transform: scale(var(--thumb-scale, 0.19));
  transform-origin: top left;
  display: block !important;
  opacity: 1 !important;
  pointer-events: none;
}
.grid-thumb .frag {
  opacity: 1 !important;
  visibility: visible !important;
  transform: none !important;
}
.grid-label {
  display: block;
  margin-top: 8px;
  font-family: var(--mono);
  font-size: 11px;
  color: var(--paper);
  letter-spacing: 0.06em;
}
@media print {
  .grid-view {
    display: none;
  }
}
```

Nota: `--thumb-scale` se calcula en JS como `anchoMiniatura / 1280` por ítem (con `ResizeObserver` no hace falta; basta calcularlo al abrir la rejilla y al `resize`).

- [ ] **Step 3: JS de la rejilla**

En `script.js`:

```js
// ---- Vista rejilla (G) ----
let gridEl = null;

function buildGrid() {
  gridEl = document.createElement("div");
  gridEl.className = "grid-view";
  gridEl.hidden = true;
  const inner = document.createElement("div");
  inner.className = "grid-view-inner";
  slides.forEach(function (s, i) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "grid-item";
    const thumb = document.createElement("div");
    thumb.className = "grid-thumb";
    const clone = s.cloneNode(true);
    clone.classList.add("active");
    clone.querySelectorAll("[id]").forEach(function (n) {
      n.removeAttribute("id");
    });
    thumb.appendChild(clone);
    const label = document.createElement("span");
    label.className = "grid-label";
    label.textContent = i + 1 + " · " + (s.dataset.title || "");
    item.appendChild(thumb);
    item.appendChild(label);
    item.addEventListener("click", function () {
      closeGrid();
      showSlide(i);
    });
    inner.appendChild(item);
  });
  gridEl.appendChild(inner);
  document.body.appendChild(gridEl);
}

function fitThumbs() {
  if (!gridEl) return;
  gridEl.querySelectorAll(".grid-thumb").forEach(function (t) {
    t.style.setProperty("--thumb-scale", (t.clientWidth / 1280).toFixed(4));
  });
}

function openGrid() {
  if (!gridEl) buildGrid();
  gridEl.hidden = false;
  fitThumbs();
}

function closeGrid() {
  if (gridEl) gridEl.hidden = true;
}

function gridIsOpen() {
  return gridEl && !gridEl.hidden;
}

window.addEventListener("resize", fitThumbs);
```

En el handler de teclado:

```js
  } else if (e.key === "g" || e.key === "G") {
    e.preventDefault();
    if (gridIsOpen()) closeGrid();
    else openGrid();
```

Y reescribir el caso Escape con prioridad:

```js
  } else if (e.key === "Escape") {
    if (gridIsOpen()) closeGrid();
    else if (blackout.classList.contains("is-on")) blackout.classList.remove("is-on");
    else helpEl.hidden = true;
  }
```

- [ ] **Step 4: Añadir G al panel de ayuda de los 3 decks**

Igual que con B: `<kbd>G</kbd>`, EN "Slide overview grid" / ES "Vista general de slides".

- [ ] **Step 5: Verificar y commit**

Run: `npx playwright test`
Expected: PASS. Revisión manual: abre la rejilla en los 3 decks, comprueba que las miniaturas se ven (si salen en blanco, revisa los overrides de posicionamiento de `.grid-thumb .slide` contra el CSS real de `.slide`).

```bash
git add script.js styles.css sesion.html sesion2.html sesion3.html
git commit -m "feat: vista rejilla de slides con tecla G"
```

---

### Task 5: Responsive móvil real

**Files:**
- Modify: `styles.css`
- Modify: `script.js` (desactivar fitSlide en móvil)
- Test: `tests/mobile.spec.js`

Breakpoint: 720px (ya usado en el CSS). En móvil no se escala: el slide hace scroll vertical interno y la tipografía es fluida.

- [ ] **Step 1: Tests que fallan**

`tests/mobile.spec.js`:

```js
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
  await page.touchscreen.tap(180, 300);
  // Swipe derecha->izquierda = avanzar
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
```

Run: `npx playwright test tests/mobile.spec.js`
Expected: FAIL al menos el primero (fitSlide escala) y posiblemente el de overflow.

- [ ] **Step 2: Desactivar fitSlide en móvil (script.js)**

Al principio de `fitSlide` (y de `fitForPrint` NO: imprimir siempre escala), añadir:

```js
const mobileMql = window.matchMedia("(max-width: 720px)");
```

(declaración a nivel de módulo, junto a las demás) y en `fitSlide`:

```js
function fitSlide(slide) {
  if (!slide) return;
  const box = slide.querySelector(".slide-inner, .divider-inner, .cover-grid");
  if (!box) return;
  box.style.transform = "none";
  if (mobileMql.matches) return; // móvil: sin escalado, scroll natural
  // ... resto igual ...
}
```

Añadir listener para re-evaluar al cruzar el breakpoint:

```js
mobileMql.addEventListener("change", function () {
  fitSlide(slides[current]);
});
```

(Si el target soporta solo Safari viejo usa el mismo patrón addListener que ya existe para printMql.)

- [ ] **Step 3: CSS móvil**

Sustituir o ampliar el bloque `@media (max-width: 900px)` existente NO: crear un bloque nuevo `@media (max-width: 720px)` al final de la sección RESPONSIVE de `styles.css`. Antes de escribirlo, lee las reglas base de `.slide`, `.slide-inner`, `.h2`, `.lead`, `.topbar` para ajustar los valores a la realidad. Contenido orientativo:

```css
@media (max-width: 720px) {
  .slide {
    height: auto;
    min-height: 100dvh;
    overflow-y: auto;
    padding: 70px 16px 110px;
    -webkit-overflow-scrolling: touch;
  }
  .slide-inner,
  .divider-inner,
  .cover-grid {
    transform: none !important;
    max-height: none;
  }
  .h2,
  h2.h2 {
    font-size: clamp(24px, 7vw, 34px);
  }
  .lead {
    font-size: clamp(14px, 4.2vw, 17px);
  }
  .cover-title {
    font-size: clamp(40px, 13vw, 64px);
  }
  .controls {
    bottom: 14px;
    right: 14px;
    gap: 8px;
  }
  .ctrl {
    width: 48px;
    height: 48px;
  }
  .counter {
    font-size: 11px;
  }
}
```

Comprueba que los grids ya colapsan a 1 columna por el bloque de 900px existente (cubre 720 también). Si algún grid de sesion2/3 (clases `pt-*`, `lg-*`, `limit-grid`, etc.) no está en esa lista, añádelo al bloque de 900px.

- [ ] **Step 4: Verificar**

Run: `npx playwright test`
Expected: PASS toda la suite.

Revisión manual: con el servidor local abierto, usa el modo responsive del navegador en 375px y 768px sobre 6-8 slides representativas de cada deck (una cargada de texto, una con grid de tarjetas, una con prompt-box, la portada y un separador). El texto debe leerse sin zoom y poderse hacer scroll vertical dentro del slide.

- [ ] **Step 5: Commit**

```bash
git add script.js styles.css tests/mobile.spec.js
git commit -m "feat: layout móvil con scroll natural en vez de escalado"
```

---

### Task 6: QR en las portadas

**Files:**
- Modify: `sesion.html`, `sesion2.html`, `sesion3.html` (portada)
- Modify: `styles.css`

**CHECKPOINT previo:** confirmar con el usuario la URL de producción. Por defecto: `https://cunef-claude-sessions.vercel.app/`. Si no hay respuesta disponible, usar la URL por defecto (verificada con HTTP 200).

- [ ] **Step 1: Generar los 3 QR como SVG**

```bash
npx --yes qrcode "https://cunef-claude-sessions.vercel.app/sesion.html" --type svg --output tmp-qr1.svg
npx --yes qrcode "https://cunef-claude-sessions.vercel.app/sesion2.html" --type svg --output tmp-qr2.svg
npx --yes qrcode "https://cunef-claude-sessions.vercel.app/sesion3.html" --type svg --output tmp-qr3.svg
```

Expected: 3 ficheros SVG. Verifica uno escaneándolo o decodificándolo (`npx --yes qrcode-terminal` no decodifica; basta abrir el SVG en el navegador y escanear con el móvil en la revisión manual final).

- [ ] **Step 2: Incrustar cada QR en su portada**

En cada deck, dentro de `.cover-grid` (junto a `.cover-meta`; mira el layout real de la portada y elige una esquina que no tape el título), añadir:

```html
<div class="cover-qr">
  <!-- pega aquí el contenido del SVG generado, quitando width/height fijos -->
  <svg viewBox="..." ...>...</svg>
  <span class="cover-qr-label lx" lang="en">Follow along on your phone</span>
  <span class="cover-qr-label lx" lang="es">Síguelo en tu móvil</span>
</div>
```

Borra los `tmp-qr*.svg` después de incrustar.

- [ ] **Step 3: CSS**

```css
/* ---- QR de portada ---- */
.cover-qr {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 92px;
}
.cover-qr svg {
  width: 92px;
  height: 92px;
  display: block;
}
.cover-qr-label {
  font-family: var(--mono);
  font-size: 9px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-mute);
  line-height: 1.4;
}
@media (max-width: 720px) {
  .cover-qr {
    display: none; /* en el móvil ya estás dentro */
  }
}
```

Ajusta la posición dentro de `.cover-grid` según su grid real (puede requerir `grid-area` o posicionarlo dentro de `.cover-meta` como un `meta-block` más).

- [ ] **Step 4: Verificar y commit**

Run: `npx playwright test` (no debe romper nada) + revisión visual de las 3 portadas + escanear un QR con el móvil de verdad.

```bash
git add sesion.html sesion2.html sesion3.html styles.css
git commit -m "feat: QR en portada para seguir el deck desde el móvil"
```

---

### Task 7: Limpieza editorial (rasgos IA) en las 8 páginas

**Files:**
- Modify: `sesion.html`, `sesion2.html`, `sesion3.html`, `index.html`, `practica.html`, `repaso.html`, `repaso2.html`, `repaso3.html`

Em dashes actuales: sesion (56), sesion2 (57), sesion3 (51), repaso3 (9), practica (7), repaso2 (6), index (5), repaso (4). Total 195.

**Reglas de sustitución del em dash (aplicar según contexto, en EN y ES):**
- Inciso a mitad de frase ("X — like Y — does Z") → coma o paréntesis.
- Antes de una explicación o consecuencia ("one rule — never do X") → dos puntos.
- Separador de etiqueta en metas/títulos ("Workshop — CUNEF") → "·" (el deck ya usa "·" como separador).
- Dentro de un ejemplo de prompt o salida de Claude donde el em dash sea parte literal del ejemplo: júzgalo; si el ejemplo enseña a escribir prompts, límpialo también (los prompts de ejemplo no necesitan em dashes); si reproduce una salida real citada, puede quedarse. Documenta en el commit cuántos quedan y por qué.

**Otros patrones IA a revisar en la misma pasada** (catálogo del skill `humanizer`, en `C:\Users\javie\.claude\skills\humanizer\SKILL.md`; léelo antes de empezar):
- Tríadas enumerativas sistemáticas ("X, Y y Z" como muletilla).
- Construcción "no es X, es Y" / "it's not about X, it's about Y".
- Exceso de negritas o cursivas de énfasis.
- Paralelismos repetidos y cierres grandilocuentes ("In short...", "En definitiva...").

**Restricción dura:** la limpieza es editorial. No cambies datos, estructura HTML, clases, atributos `data-*` ni el significado de ninguna frase. Cada texto tiene 2-3 copias (nodo EN, nodo ES, y a veces atributo data-*): corrige TODAS las copias de forma coherente.

- [ ] **Step 1: sesion.html**

Procedimiento: `grep -n "—" sesion.html` para listar las 56 apariciones; edítalas una a una con las reglas de arriba; después lee las slides completas buscando los otros patrones IA y corrige con criterio (frases que un profesor escribiría a mano).

Verify: `grep -c "—" sesion.html` → 0 (o el residuo justificado documentado).
Run: `npx playwright test tests/nav.spec.js` (el HTML sigue siendo válido).

```bash
git add sesion.html
git commit -m "style: limpieza editorial de rasgos IA en sesión 1"
```

- [ ] **Step 2: sesion2.html** (mismo procedimiento, commit `style: limpieza editorial de rasgos IA en sesión 2`)

- [ ] **Step 3: sesion3.html** (mismo procedimiento, commit `style: limpieza editorial de rasgos IA en sesión 3`)

- [ ] **Step 4: index.html, practica.html, repaso.html, repaso2.html, repaso3.html**

Mismo procedimiento, un solo commit:

```bash
git add index.html practica.html repaso.html repaso2.html repaso3.html
git commit -m "style: limpieza editorial de rasgos IA en index, práctica y repasos"
```

- [ ] **Step 5: Verificación global**

Run: `grep -rn "—" *.html | grep -v "<!--"` → vacío o solo residuos justificados.
Run: `npx playwright test` → PASS.

---

### Task 8: Mini-ejemplos CUNEF en la teoría

**Files:**
- Modify: `styles.css` (nueva caja de ejemplo)
- Modify: `sesion.html`, `sesion2.html`, `sesion3.html`

Cada concepto teórico sin ejemplo concreto gana un mini-ejemplo dentro de su slide, anclado al público CUNEF (profesores e investigadores de finanzas, economía, derecho; tareas de docencia e investigación). Nada de ejemplos genéricos de programador. El mini-ejemplo es un bloque a nivel de contenido del slide, así la detección automática de la Task 2 lo convierte en el último fragmento.

- [ ] **Step 1: Crear el estilo de la caja de ejemplo en styles.css**

Primero mira `.note`, `.callout` y `.prompt-mini` en `styles.css` para mantener coherencia visual. Caja nueva:

```css
/* ---- Mini-ejemplo inline ---- */
.mini-ex {
  margin-top: 18px;
  padding: 14px 18px;
  border-left: 3px solid var(--accent);
  background: rgba(255, 87, 0, 0.04);
  border-radius: 0 6px 6px 0;
}
.mini-ex-label {
  display: block;
  font-family: var(--mono);
  font-size: 10px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--accent);
  font-weight: 600;
  margin-bottom: 6px;
}
.mini-ex p,
.mini-ex span {
  font-family: var(--sans);
  font-size: 13.5px;
  line-height: 1.5;
  color: var(--ink);
}
```

Plantilla de marcado (respetando el patrón bilingüe):

```html
<div class="mini-ex">
  <span class="mini-ex-label lx" lang="en">Example</span
  ><span class="mini-ex-label lx" lang="es">Ejemplo</span>
  <p class="lx" lang="en">[ejemplo en inglés]</p>
  <p class="lx" lang="es">[ejemplo en español]</p>
</div>
```

- [ ] **Step 2: Auditoría y ejemplos de sesion.html**

Lee el deck entero slide a slide. Para cada slide TEÓRICA (explica un concepto: qué es Claude, límites, anatomía del prompt, proyectos...) que no tenga ya un ejemplo concreto (muchas ya tienen `prompt-box` con prompts reales: esas NO necesitan otro), añade un `mini-ex` con un ejemplo CUNEF realista. Criterios de calidad:
- Específico y verosímil: "Summarise these 40 pages of ECB minutes into the 5 decisions that affect my Monetary Policy course" sí; "summarise a document" no.
- Variedad de disciplinas a lo largo del deck: finanzas, economía, derecho mercantil, contabilidad, estadística, docencia (exámenes, rúbricas, feedback) e investigación (literatura, datos, referencias).
- 1-3 frases. Si necesita más, no es un mini-ejemplo y no toca añadirlo.
- No dupliques un ejemplo que ya exista en otra slide del mismo deck.

Objetivo orientativo: 6-10 mini-ejemplos por deck (no fuerces uno por slide).

Verify: `npx playwright test` PASS + revisión manual de que cada `mini-ex` se revela como fragmento (recorre las slides tocadas con flecha derecha).

```bash
git add sesion.html styles.css
git commit -m "feat: mini-ejemplos CUNEF en la teoría de sesión 1"
```

- [ ] **Step 3: sesion2.html** (mismo procedimiento; lee el deck para conocer sus temas antes de escribir ejemplos; commit `feat: mini-ejemplos CUNEF en la teoría de sesión 2`)

- [ ] **Step 4: sesion3.html** (mismo procedimiento, commit `feat: mini-ejemplos CUNEF en la teoría de sesión 3`)

---

### Task 9: Chuletas de presentador (notas.html, notas2.html, notas3.html)

**Files:**
- Create: `notas.html`, `notas2.html`, `notas3.html`

Documento del profesor, NO se enlaza desde index ni desde los decks. A4 apaisado para imprimir, legible también en tablet. Guion en inglés, acotaciones en español (decisión del spec). El contenido se redacta leyendo cada slide del deck correspondiente DESPUÉS de las tasks 7 y 8 (texto ya limpio y con ejemplos).

- [ ] **Step 1: Crear el esqueleto de notas.html**

Página autónoma (CSS embebido, sin dependencia de `styles.css` ni JS del deck). Estructura:

```html
<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <meta name="robots" content="noindex" />
  <title>Notas del presentador · Sesión 1</title>
  <style>
    :root {
      --ink: #1a1f6c;
      --accent: #ff5700;
      --mute: #6b7080;
      --line: #e3e5ec;
    }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Georgia, serif;
      color: #16181f;
      background: #f6f6f3;
      padding: 24px;
    }
    .ficha {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 24px;
      background: #fff;
      border: 1px solid var(--line);
      border-radius: 8px;
      padding: 20px;
      margin: 0 auto 20px;
      max-width: 1100px;
      page-break-inside: avoid;
    }
    .ficha-num {
      font-family: monospace;
      font-size: 12px;
      color: var(--accent);
      font-weight: 700;
      letter-spacing: 0.1em;
      margin-bottom: 6px;
    }
    .thumb {
      width: 300px;
      aspect-ratio: 16 / 10;
      overflow: hidden;
      border: 1px solid var(--line);
      border-radius: 4px;
      position: relative;
      background: #fff;
    }
    .thumb iframe {
      width: 1280px;
      height: 800px;
      border: 0;
      transform: scale(0.2344); /* 300 / 1280 */
      transform-origin: top left;
      pointer-events: none;
    }
    .script { font-size: 14px; line-height: 1.55; }
    .script p { margin-bottom: 8px; }
    .acot {
      font-family: system-ui, sans-serif;
      font-size: 12.5px;
      color: var(--ink);
      background: #eef0fb;
      border-radius: 4px;
      padding: 8px 12px;
      margin: 10px 0;
    }
    .acot strong { color: var(--accent); }
    .trans {
      font-style: italic;
      color: var(--mute);
      border-top: 1px dashed var(--line);
      padding-top: 8px;
      margin-top: 10px;
      font-size: 13px;
    }
    .pron {
      font-family: monospace;
      font-size: 12px;
      color: var(--mute);
      margin-top: 6px;
    }
    .qa {
      margin-top: 10px;
      font-size: 12.5px;
      background: #fff7f2;
      border-left: 3px solid var(--accent);
      padding: 8px 12px;
    }
    @media print {
      @page { size: A4 landscape; margin: 10mm; }
      body { background: #fff; padding: 0; }
      .ficha { border: 1px solid #ccc; max-width: none; }
    }
  </style>
</head>
<body>
  <h1 style="max-width:1100px;margin:0 auto 16px;font-size:20px;">
    Notas del presentador · Sesión 1: Getting started with Claude
  </h1>
  <!-- Una .ficha por slide, en orden -->
</body>
</html>
```

Plantilla de ficha (repetir por slide):

```html
<article class="ficha">
  <div>
    <div class="ficha-num">SLIDE 1 / 34 · PORTADA</div>
    <div class="thumb"><iframe src="./sesion.html#1" loading="lazy"></iframe></div>
    <div class="pron">agentic /ei-CHÉN-tik/ · retrieval /ri-TRÍ-val/</div>
  </div>
  <div>
    <div class="script">
      <p>"Good morning everyone. Today we are going to..."</p>
      <p>"By the end of these two hours, you will have..."</p>
    </div>
    <div class="acot"><strong>Énfasis:</strong> sonríe, ritmo lento al empezar. Presenta el QR: que lo escaneen ahora.</div>
    <div class="trans">→ "Let's look at what we are going to cover today."</div>
    <div class="qa"><strong>Posible pregunta:</strong> "Is this recorded?" → "The deck is online, I'll share the link at the end."</div>
  </div>
</article>
```

- [ ] **Step 2: Redactar el contenido de las 34 fichas de sesion.html**

Lee cada slide del deck (versión EN, que es la que se imparte) y escribe:
- **Guion (EN):** 3-6 frases habladas, registro oral natural (contracciones, frases cortas, segunda persona). NO repitas literalmente el texto de la slide: di lo que el presentador añade sobre ella. Para slides con fragmentos, ordena el guion siguiendo el orden de revelado.
- **Acotaciones (ES):** qué enfatizar, cuándo pausar o preguntar a la sala, avisos prácticos ("aquí cambia a la demo en claude.ai", "tecla B y cuenta la anécdota").
- **Transición (EN):** una frase puente hacia la slide siguiente.
- **Pronunciación:** SOLO términos que un hispanohablante suele pronunciar mal (agentic, retrieval, hierarchy, prompt caching...). Notación simple con sílaba tónica en mayúsculas. Omite el campo si no hay ninguno.
- **Q&A:** 1-2 preguntas probables con respuesta modelo breve en inglés, solo en slides que lo merezcan (límites, privacidad, precios, alucinaciones). Omite el campo en el resto.

Calidad: el guion debe poder leerse en voz alta tal cual y sonar a profesor, no a manual. Para las acotaciones usa los tiempos de la agenda del deck (la slide de agenda tiene minutos por bloque).

- [ ] **Step 3: Verificar notas.html**

Abre `http://localhost:8000/notas.html`: las miniaturas cargan (cada iframe muestra su slide completa porque la navegación por hash revela todo, Task 2). Lanza una vista previa de impresión: cada ficha cabe en su página sin cortarse. Si los iframes no se imprimen en el navegador del usuario, no es bloqueante (spec: el guion es lo esencial, fallback en tablet).

```bash
git add notas.html
git commit -m "feat: chuleta de presentador para sesión 1"
```

- [ ] **Step 4: notas2.html** (mismo esqueleto apuntando a `sesion2.html`, 32 fichas, commit `feat: chuleta de presentador para sesión 2`)

- [ ] **Step 5: notas3.html** (mismo esqueleto apuntando a `sesion3.html`, 25 fichas, commit `feat: chuleta de presentador para sesión 3`)

---

### Task 10: Verificación final

- [ ] **Step 1: Suite completa**

Run: `npx playwright test`
Expected: PASS todo.

- [ ] **Step 2: Verificación editorial**

Run: `grep -rn "—" *.html | grep -v "<!--"`
Expected: vacío o residuos justificados y documentados en commits.

- [ ] **Step 3: Checklist manual (con el servidor local)**

- [ ] Recorrer sesion.html completa con flechas: revelado correcto, sin slides vacías.
- [ ] Muestreo de 10 slides en sesion2 y sesion3.
- [ ] Toggle EN/ES en mitad de una slide a medio revelar: los dos idiomas muestran los mismos fragmentos.
- [ ] B funde a negro; G abre la rejilla; Esc cierra con la prioridad correcta; la ayuda (?) lista B y G.
- [ ] Viewport 375px y 768px: lectura cómoda, scroll interno, botones táctiles.
- [ ] Imprimir (P) un deck: el PDF muestra todos los fragmentos visibles.
- [ ] Escanear un QR de portada con un móvil real.
- [ ] Abrir las 3 notas*.html y vista previa de impresión.

- [ ] **Step 4: Resumen para el usuario**

Informar: commits de la rama, qué quedó con residuo justificado (em dashes en ejemplos literales, si los hay), slides con orden de revelado subóptimo anotadas, y recordatorio de que las notas*.html no están enlazadas (URLs directas).
