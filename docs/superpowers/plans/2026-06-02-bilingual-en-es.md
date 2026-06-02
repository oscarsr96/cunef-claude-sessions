# Bilingual EN/ES Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all content of the CUNEF × Claude training site available in English and Spanish, defaulting to English, with an in-page `[ EN | ES ]` toggle that switches language without reloading or losing the current slide/position.

**Architecture:** Each translatable text exists twice in the HTML, tagged with the native `lang` attribute and a `lx` class; a shared CSS rule hides the inactive language with `display:none`. A small shared `i18n.js` reads/writes the chosen language in `localStorage` (key `cunef-lang`, default `en`), wires the toggle, translates visible attributes (`title`/`alt`/`<title>`/meta), and emits a `langchange` event so `script.js` re-fits the visible slide. An inline anti-flash snippet in each `<head>` sets `data-lang` before first paint.

**Tech Stack:** Static HTML/CSS/vanilla JS. No build step. Verification via a local HTTP server + Playwright MCP (browser assertions). Spanish is the source; English is produced during translation tasks.

---

## File Structure

| File            | Responsibility                                                                                                                   | Change     |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| `i18n.js`       | Shared language controller (read/write storage, toggle wiring, attribute translation, `langchange` event)                        | **Create** |
| `styles.css`    | Add shared `.lx` hide rule + `.lang-toggle` styles (covers `sesion*.html`)                                                       | Modify     |
| `script.js`     | Re-fit visible slide on `langchange`                                                                                             | Modify     |
| `index.html`    | Anti-flash snippet, `i18n.js` include, `.lang-toggle` in `.bar`, inline `.lx`/`.lang-toggle` CSS, bilingual content              | Modify     |
| `sesion.html`   | Anti-flash snippet, `i18n.js` include, `.lang-toggle` in `.topbar`, bilingual content                                            | Modify     |
| `sesion2.html`  | Same as `sesion.html`                                                                                                            | Modify     |
| `sesion3.html`  | Same as `sesion.html`                                                                                                            | Modify     |
| `repaso.html`   | Anti-flash, `i18n.js`, `.lang-toggle` in `.bar`, inline `.lx`/`.lang-toggle` CSS, bilingual content + bilingual feedback strings | Modify     |
| `repaso2.html`  | Same as `repaso.html`                                                                                                            | Modify     |
| `practica.html` | Anti-flash, `i18n.js`, `.lang-toggle` in `.bar`, inline `.lx`/`.lang-toggle` CSS, bilingual content                              | Modify     |

**Markup convention (used in every translation task):**

```html
<!-- Block-level: duplicate the whole element -->
<h1 class="lx" lang="en">Personalize and think with Claude</h1>
<h1 class="lx" lang="es">Personalizar y pensar con Claude</h1>

<!-- Inline inside a sentence, preserving inner markup (em, code, br) -->
<p>
  <span class="lx" lang="en">Write a prompt <em>like this</em></span
  ><span class="lx" lang="es">Escribe un prompt <em>así</em></span>
</p>
```

Rules:

- Block text (`h1`–`h6`, `p`, `li`, `td`, `figcaption`, `button` label, `summary`…) → duplicate the whole block element, both carrying `class="lx" lang="…"`.
- Inline text mixed with markup → wrap each language in `<span class="lx" lang="…">`.
- Keep untranslated: brand/logo `alt="CUNEF"`, the literal product terms `Claude`, `Projects`, `prompt`, function/feature names, code samples inside `<code>`/`.prompt-text-mono`.
- Visible attributes (`title`, `alt`, `placeholder`, `aria-label`) → add `data-en-<attr>` and `data-es-<attr>`; `i18n.js` copies the right one into the live attribute.
- `<title>` and `<meta name="description">` → add `data-en` and `data-es`; `i18n.js` applies them.

**Verification helper (used in every translation task).** Start a local server once:

```bash
cd /Users/oscarsanchezrueda/Repos/cunef_claude_sessions
python3 -m http.server 8123 >/tmp/cunef-http.log 2>&1 &
```

Then in Playwright MCP, after navigating to a page, this assertion must return `{es:0, enHidden:0, lang:"en"}` (no Spanish visible, all English visible, default English):

```js
() => {
  const visible = (el) => el.offsetParent !== null;
  const es = [...document.querySelectorAll('.lx[lang="es"]')].filter(
    visible,
  ).length;
  const enHidden = [...document.querySelectorAll('.lx[lang="en"]')].filter(
    (e) => !visible(e),
  ).length;
  return { es, enHidden, lang: document.documentElement.lang };
};
```

---

## Task 1: Shared i18n mechanism (controller, CSS, slide re-fit)

**Files:**

- Create: `i18n.js`
- Modify: `styles.css` (append rules)
- Modify: `script.js:172` area (add `langchange` listener near other listeners)

- [ ] **Step 1: Create `i18n.js`**

Create `/Users/oscarsanchezrueda/Repos/cunef_claude_sessions/i18n.js`:

```js
// =========================================================
// i18n.js — Controlador de idioma compartido (EN por defecto)
// =========================================================
(function () {
  "use strict";

  var STORAGE_KEY = "cunef-lang";
  var DEFAULT_LANG = "en";
  var LANGS = ["en", "es"];
  var ATTRS = ["title", "alt", "placeholder", "aria-label"];

  function readLang() {
    var v = null;
    try {
      v = localStorage.getItem(STORAGE_KEY);
    } catch (e) {}
    return LANGS.indexOf(v) !== -1 ? v : DEFAULT_LANG;
  }

  function writeLang(lang) {
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {}
  }

  function applyAttributes(lang) {
    ATTRS.forEach(function (attr) {
      var sel = "[data-" + lang + "-" + attr + "]";
      document.querySelectorAll(sel).forEach(function (el) {
        el.setAttribute(attr, el.getAttribute("data-" + lang + "-" + attr));
      });
    });
    var titleEl = document.querySelector("title[data-en][data-es]");
    if (titleEl) document.title = titleEl.getAttribute("data-" + lang);
    var meta = document.querySelector(
      'meta[name="description"][data-en][data-es]',
    );
    if (meta) meta.setAttribute("content", meta.getAttribute("data-" + lang));
  }

  function updateToggleUI(lang) {
    var toggle = document.getElementById("langToggle");
    if (!toggle) return;
    toggle.querySelectorAll("[data-lang]").forEach(function (btn) {
      var active = btn.getAttribute("data-lang") === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function setLang(lang, persist) {
    if (LANGS.indexOf(lang) === -1) lang = DEFAULT_LANG;
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("data-lang", lang);
    if (persist) writeLang(lang);
    applyAttributes(lang);
    updateToggleUI(lang);
    document.dispatchEvent(
      new CustomEvent("langchange", { detail: { lang: lang } }),
    );
  }

  function init() {
    var toggle = document.getElementById("langToggle");
    if (toggle) {
      toggle.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-lang]");
        if (!btn) return;
        setLang(btn.getAttribute("data-lang"), true);
      });
    }
    setLang(readLang(), false);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
```

- [ ] **Step 2: Append shared CSS to `styles.css`**

Append to the end of `/Users/oscarsanchezrueda/Repos/cunef_claude_sessions/styles.css`:

```css
/* ---------- i18n: ocultar idioma inactivo ---------- */
html[data-lang="en"] .lx[lang="es"] {
  display: none !important;
}
html[data-lang="es"] .lx[lang="en"] {
  display: none !important;
}

/* ---------- Selector de idioma ---------- */
.lang-toggle {
  display: inline-flex;
  align-items: stretch;
  border: 1px solid var(--line, #d8d8d8);
  border-radius: 999px;
  overflow: hidden;
  font-family: var(--sans, system-ui, sans-serif);
}
.lang-toggle button {
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  background: transparent;
  color: var(--ink-mute, #777);
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  padding: 5px 12px;
  line-height: 1;
  cursor: pointer;
}
.lang-toggle button.is-active {
  background: var(--accent, #ff5700);
  color: #fff;
}
@media print {
  .lang-toggle {
    display: none !important;
  }
}
```

- [ ] **Step 3: Add `langchange` listener to `script.js`**

In `/Users/oscarsanchezrueda/Repos/cunef_claude_sessions/script.js`, immediately after the `helpCloseBtn.addEventListener(...)` block near line 172, add:

```js
// Reajustar la slide visible al cambiar de idioma (el texto cambia de altura)
document.addEventListener("langchange", () => fitSlide(slides[current]));
```

- [ ] **Step 4: Commit**

```bash
cd /Users/oscarsanchezrueda/Repos/cunef_claude_sessions
git add i18n.js styles.css script.js
git commit -m "feat(i18n): add shared language controller, CSS and slide re-fit hook"
```

---

## Task 2: Wire mechanism into all 7 files (head snippet, script include, toggle)

This task only adds the plumbing to each file (no translation yet). After it, the toggle exists and English is the default, but ES/EN duplicate content is added later per file.

**Files:** Modify all 7 HTML files.

- [ ] **Step 1: Add anti-flash snippet to each `<head>`**

In every HTML file, as the **first** element inside `<head>` after `<meta charset>`, add:

```html
<script>
  document.documentElement.setAttribute(
    "data-lang",
    localStorage.getItem("cunef-lang") || "en",
  );
</script>
```

- [ ] **Step 2: Include `i18n.js`**

- In `sesion.html`, `sesion2.html`, `sesion3.html`: add `<script src="./i18n.js" defer></script>` **immediately before** the existing `<script src="./script.js"></script>` line.
- In `index.html`, `repaso.html`, `repaso2.html`, `practica.html`: add `<script src="./i18n.js" defer></script>` just before the closing `</body>` (and before any existing inline `<script>` that reads page content, so the toggle is wired first).

- [ ] **Step 3: Add the toggle markup to each topbar**

Toggle component (identical everywhere):

```html
<div
  class="lang-toggle"
  id="langToggle"
  role="group"
  aria-label="Language / Idioma"
>
  <button type="button" data-lang="en" aria-pressed="true">EN</button>
  <button type="button" data-lang="es" aria-pressed="false">ES</button>
</div>
```

Insertion points:

- `sesion*.html`: inside `<div class="topbar">`, immediately **before** `<button class="topbar-pdf" …>`.
- `index.html`: inside `<header class="bar">`, append after `<span class="bar-sub">…</span>`.
- `repaso.html` / `repaso2.html`: inside `<header class="bar">`, append after the `<span class="bar-score">…</span>`.
- `practica.html`: inside `<header class="bar">`, append after `<a class="bar-back" …>` (or after `.bar-spacer`).

- [ ] **Step 4: Add inline `.lx` + `.lang-toggle` CSS to the 4 self-styled files**

`index.html`, `repaso.html`, `repaso2.html`, `practica.html` do not use `styles.css`. Append the **same CSS block from Task 1 Step 2** to the end of each file's inline `<style>` block.

- [ ] **Step 5: Verify plumbing in browser**

Start the server (see Verification helper). In Playwright MCP, navigate to `http://localhost:8123/sesion.html`, click the `ES` button, confirm `document.documentElement.dataset.lang === "es"`, reload, navigate to `http://localhost:8123/index.html`, confirm `dataset.lang === "es"` persisted. Then set back to EN:

```js
() => {
  localStorage.setItem("cunef-lang", "en");
  return localStorage.getItem("cunef-lang");
};
```

Expected: toggle visible on every page; clicking switches `data-lang`; choice persists across navigation. (No visible content change yet — duplicates not added.)

- [ ] **Step 6: Commit**

```bash
cd /Users/oscarsanchezrueda/Repos/cunef_claude_sessions
git add index.html sesion.html sesion2.html sesion3.html repaso.html repaso2.html practica.html
git commit -m "feat(i18n): add anti-flash snippet, i18n.js include and language toggle to all pages"
```

---

## Tasks 3–9: Per-file translation

Each of these tasks translates one file's content into English and duplicates it
using the `lx`/`lang` convention. They are independent and can be done in any
order. **Default English** means every translatable node gets BOTH an `en` and
`es` variant; the `en` one shows first because `styles.css`/inline CSS hides
`[lang="es"]` while `data-lang="en"`.

**Procedure for every file (apply identically):**

1. Walk the file top to bottom. For each Spanish text node:
   - If it is the only text in a block element → duplicate the block (Task 1 example, block form).
   - If it is inline text mixed with `<em>`, `<code>`, `<br>`, links → wrap each language in `<span class="lx" lang="…">` (inline form), keeping the inner markup in both.
2. Translate `<title>` and `<meta name="description">`: convert to
   `<title data-en="…" data-es="…">…</title>` (keep ES text as the element's text)
   and add `data-en`/`data-es` to the meta tag.
3. Translate visible attributes (`title`, `alt` that carry real words, `aria-label`,
   `placeholder`) by adding `data-en-<attr>` / `data-es-<attr>`. Leave neutral
   `alt="CUNEF"` untouched.
4. Do NOT translate: code/prompt samples, `Claude`, `Projects`, `prompt`, feature
   and function names.
5. Run the **Verification helper** assertion → must be `{es:0, enHidden:0, lang:"en"}`.
6. Visually confirm in Playwright at EN and after clicking ES that the layout is
   intact (for decks: navigate a few slides and confirm no overflow/scroll).
7. Commit.

> **Note on `<title data-en data-es>`:** the visible text content of the `<title>`
> element is irrelevant once `i18n.js` runs (it overwrites `document.title`), but
> keep the ES string as the element text so the page is sane before JS loads.

### Task 3: `index.html` (portal)

**Files:** Modify `index.html`.

- [ ] **Step 1:** Apply the per-file procedure above to all portal content: hero kicker/`h1`/subtitle, the level bands, session cards (titles, descriptions, CTA buttons), footer, and the intro-splash text in the inline `<script>` if it injects Spanish strings (move those to `data-en`/`data-es` or duplicated nodes).
- [ ] **Step 2:** Run verification assertion at `http://localhost:8123/index.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** Click ES, confirm Spanish renders and layout holds; click EN.
- [ ] **Step 4: Commit**

```bash
git add index.html && git commit -m "feat(i18n): bilingual content for index.html portal"
```

### Task 4: `sesion.html` (basic deck)

**Files:** Modify `sesion.html`.

- [ ] **Step 1:** Apply the per-file procedure to every slide: cover, dividers (`data-title` too if shown), headings, bullet lists, the "Plantilla" prompt blocks (translate the prose labels but keep the prompt sample text), captions, and the topbar `brand-text`.
- [ ] **Step 2:** Run verification at `http://localhost:8123/sesion.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** In Playwright, navigate slides 1→N at EN, then toggle ES on a content-heavy slide and confirm `fitSlide` re-runs (no clipping/scroll). Print preview optional.
- [ ] **Step 4: Commit**

```bash
git add sesion.html && git commit -m "feat(i18n): bilingual content for sesion.html (basic deck)"
```

### Task 5: `sesion2.html` (intermediate deck)

**Files:** Modify `sesion2.html`.

- [ ] **Step 1:** Apply the per-file procedure to all 20 slides.
- [ ] **Step 2:** Verify at `http://localhost:8123/sesion2.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** Toggle test on a heavy slide; confirm re-fit.
- [ ] **Step 4: Commit**

```bash
git add sesion2.html && git commit -m "feat(i18n): bilingual content for sesion2.html (intermediate deck)"
```

### Task 6: `sesion3.html` (advanced deck)

**Files:** Modify `sesion3.html`.

- [ ] **Step 1:** Apply the per-file procedure to all 20 slides.
- [ ] **Step 2:** Verify at `http://localhost:8123/sesion3.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** Toggle test on a heavy slide; confirm re-fit.
- [ ] **Step 4: Commit**

```bash
git add sesion3.html && git commit -m "feat(i18n): bilingual content for sesion3.html (advanced deck)"
```

### Task 7: `repaso.html` (basic quiz)

**Files:** Modify `repaso.html`.

- [ ] **Step 1:** Apply the per-file procedure to: intro screen, topbar `bar-sub` and the `bar-score` label ("Aciertos" → "Correct"), each question stem, every answer option, and per-question feedback text.
- [ ] **Step 2: Handle JS-built strings.** Read the inline `<script>` (around line 692). For any user-visible string built/assigned in JS (e.g. result messages, "Aciertos N/10", retry labels), replace the literal with a language lookup. Pattern: define near the top of the inline script

```js
function L(en, es) {
  return (document.documentElement.dataset.lang || "en") === "es" ? es : en;
}
```

and use `L("Correct", "Aciertos")`, `L("Try again", "Inténtalo de nuevo")`, etc. Re-render score/feedback text on `langchange`:

```js
document.addEventListener("langchange", () => {
  /* call the existing render/update function that paints score + any open feedback */
});
```

The scoring logic (indices, `data-*`) is unchanged — only display strings become bilingual.

- [ ] **Step 3:** Verify at `http://localhost:8123/repaso.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 4:** In Playwright, answer 2 questions at EN, confirm score/feedback are English; toggle ES and confirm the same UI flips to Spanish and the score value is preserved; toggle back to EN.
- [ ] **Step 5: Commit**

```bash
git add repaso.html && git commit -m "feat(i18n): bilingual content + feedback for repaso.html (basic quiz)"
```

### Task 8: `repaso2.html` (intermediate quiz)

**Files:** Modify `repaso2.html`.

- [ ] **Step 1:** Same procedure as Task 7, including the `bar-score` "Aciertos … /11" label and all 11 questions/options/feedback.
- [ ] **Step 2:** Same JS-string handling as Task 7 Step 2 (`L(en, es)` helper + `langchange` re-render).
- [ ] **Step 3:** Verify at `http://localhost:8123/repaso2.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 4:** Answer-flow + toggle test (preserve score across languages).
- [ ] **Step 5: Commit**

```bash
git add repaso2.html && git commit -m "feat(i18n): bilingual content + feedback for repaso2.html (intermediate quiz)"
```

### Task 9: `practica.html` (guided practice)

**Files:** Modify `practica.html`.

- [ ] **Step 1:** Apply the per-file procedure to topbar `bar-context` and `bar-back`, all practice steps, instructions, prompt templates (translate prose, keep prompt samples), and any tips/callouts. Check the inline `<script>` for user-visible strings and apply the `L(en, es)` pattern + `langchange` re-render if needed.
- [ ] **Step 2:** Verify at `http://localhost:8123/practica.html` → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** Toggle test; confirm layout holds in both languages.
- [ ] **Step 4: Commit**

```bash
git add practica.html && git commit -m "feat(i18n): bilingual content for practica.html (guided practice)"
```

---

## Task 10: Cross-site verification + cleanup

**Files:** none (verification only) unless issues found.

- [ ] **Step 1:** With the server running, in Playwright visit each of the 7 pages fresh (clear localStorage first) and confirm all default to English:

```js
() => {
  localStorage.removeItem("cunef-lang");
  location.reload();
};
```

- [ ] **Step 2:** On each page run the verification assertion → `{es:0, enHidden:0, lang:"en"}`.
- [ ] **Step 3:** Set ES on `index.html`, navigate through portal → each deck → each quiz → practica, confirming ES persists everywhere and no English leaks while in ES (mirror assertion: `[lang="en"]` visible count should be 0 when `data-lang="es"`).
- [ ] **Step 4:** Print-to-PDF one deck in each language; confirm only the active language prints and slides are not clipped.
- [ ] **Step 5:** Stop the server: `kill %1` (or `pkill -f "http.server 8123"`).
- [ ] **Step 6: Final commit (only if fixes were made)**

```bash
git add -A && git commit -m "fix(i18n): cross-site bilingual verification fixes"
```

---

## Self-Review Notes

- **Spec coverage:** mechanism (Task 1–2), toggle UX & default EN (Task 1–2), persistence (i18n.js `localStorage`), per-file translation incl. quizzes & practica (Tasks 3–9), PDF/print and quiz-scoring integrity (Task 10) — all mapped.
- **Type consistency:** the controller uses `setLang`, `langToggle` id, `lx`/`lang` markup, `data-lang` on `<html>`, and the `langchange` event consistently across `i18n.js`, `script.js`, CSS, and all tasks.
- **Known adaptation:** translation content cannot be pre-written as literal code (it is the deliverable); tasks specify the exact convention, worked examples, and a browser assertion as the objective acceptance gate instead of unit tests, since this is a static content site with no test harness.

```

```
