# Block 1 expansion — Session 1 (`sesion.html`)

**Date:** 2026-06-05
**Goal:** Add ~15 minutes of material to Block 1 ("What Claude is and what it is not") of the basic session, without touching the agenda timings (Block 1 stays labelled `15′`, total stays `2 h` — the new slides are buffer/depth material).

## Scope

Insert **4 new slides** into Block 1, interleaved with the 3 existing slides so concepts pay off the existing "what lies beneath" hook early and the practical slides land right after Limitations.

### New Block 1 order (➕ = new)

| #   | Slide                                  | Status   | Insert point               |
| --- | -------------------------------------- | -------- | -------------------------- |
| 1   | Qué es Claude (is / is not)            | existing | —                          |
| 2   | ➕ **How an LLM works**                | new      | after slide 1 (≈ line 375) |
| 3   | ➕ **Context window & memory**         | new      | after slide 2              |
| 4   | Buscador vs Claude                     | existing | —                          |
| 5   | Limitaciones (cutoff + hallucinations) | existing | —                          |
| 6   | ➕ **Spot & verify a hallucination**   | new      | after slide 5 (≈ line 511) |
| 7   | ➕ **Mini-exercise**                   | new      | after slide 6              |

## Consistency rules

- **Bilingual:** every text node is duplicated as paired `lang="en"` / `lang="es"` with the `.lx` class, matching surrounding slides exactly. No mixed-language nodes.
- **Reuse existing CSS only** — no new stylesheet rules. Components used: `two-col`, `vs-grid` / `vs-card` (`vs-is` / `vs-isnt` / `vs-tag`), `limit-grid` / `limit-card` / `limit-fix`, `callout`, `slide-exercise` / `ex-steps` / `ex-step` / `kicker-ex` / `h2-ex` / `note-ex`.
- **Each `<section class="slide" data-title="…">`** gets a unique `data-title` so the slide-nav/progress logic picks it up automatically (no JS changes needed).
- Plain language, CUNEF-instructor audience. No jargon dumps.

## Drafted content (ready to insert)

### Slide 2 — How an LLM works

- **Layout:** `two-col`. Left = kicker `01 · Concepts` / `01 · Conceptos`, h2, lead. Right = `vs-grid` > one `vs-card vs-is` with `vs-tag` "Why it matters" / "Por qué importa" and a 3-item `ul`.
- **h2:** EN "Underneath, it predicts the next word." / ES "Por debajo, predice la siguiente palabra."
- **lead:** EN "Claude doesn't _look things up_. Word by word, it predicts the most likely continuation given everything it read while training and everything you've written. Think of autocomplete — trained on an enormous amount of text and able to hold the whole conversation in mind." / ES "Claude no _consulta_ nada. Palabra a palabra, predice la continuación más probable según todo lo que leyó al entrenarse y todo lo que tú le escribes. Piensa en el autocompletar — entrenado con una cantidad enorme de texto y capaz de tener toda la conversación en la cabeza."
- **ul (3):**
  1. EN "That's why it's so fluent and flexible: it learned _patterns_ of language, not a fixed table of facts." / ES "Por eso es tan fluido y flexible: aprendió _patrones_ del lenguaje, no una tabla fija de datos."
  2. EN "That's why it sounds just as confident when it's wrong: it always writes the _most likely_ text, it doesn't check whether it's true." / ES "Por eso suena igual de seguro cuando se equivoca: siempre escribe el texto _más probable_, no comprueba si es verdad."
  3. EN "That's why _how_ you write changes what you get: your words steer the prediction." / ES "Por eso _cómo_ escribes cambia lo que obtienes: tus palabras guían la predicción."

### Slide 3 — Context window & memory

> **Revised 2026-06-05:** original copy claimed "It has no memory of yesterday's chat," which is now false. Claude.ai has a Memory feature (auto chat summaries across conversations, all plans; "search past chats" on paid plans; Projects kept separate; user-controllable in Settings → Capabilities). Corrected to distinguish the stateless model (context window) from the product Memory layered on top.

- **Layout:** `two-col`. Left = kicker `01 · Concepts` / `01 · Conceptos`, h2, lead. Right = `vs-grid` > one `vs-card vs-is` with `vs-tag` "Good habits" / "Buenos hábitos" and a 3-item `ul`.
- **h2:** EN "It can remember now —<br />but you're in control." / ES "Ahora sí recuerda —<br />pero tú mandas."
- **lead:** EN "Under the hood, Claude still only acts on what's in front of it — the current _context window_. But Claude.ai now adds a _Memory_: it automatically summarises your past chats and carries that synthesis into new ones, with citations to the original. It's available on every plan, you can switch it off or edit it in Settings, and chats inside a Project stay separate." / ES "Por debajo, Claude sigue actuando solo sobre lo que tiene delante — la _ventana de contexto_ actual. Pero Claude.ai añade ahora una _Memoria_: resume automáticamente tus chats anteriores y lleva esa síntesis a los nuevos, con citas al original. Está en todos los planes, puedes desactivarla o editarla en Ajustes, y los chats dentro de un Proyecto van aparte."
- **ul (3):**
  1. EN "Still paste or attach what's critical — Memory keeps a _summary_, not the exact text." / ES "Aun así, pega o adjunta lo crítico — la Memoria guarda un _resumen_, no el texto exacto."
  2. EN "Want a clean slate or a private topic? Turn Memory off in Settings → Capabilities." / ES "¿Quieres empezar de cero o un tema privado? Desactiva la Memoria en Ajustes → Capacidades."
  3. EN "In one very long chat, details still fade — ask for a summary and continue." / ES "En un mismo chat muy largo, los detalles aún se difuminan — pide un resumen y sigue."

### Slide 6 — Spot & verify a hallucination

- **Layout:** `slide-inner` with kicker `01 · In practice` / `01 · En la práctica`, h2, then `two-col` holding two `vs-card`s side by side.
  - Left: `vs-card vs-isnt`, `vs-tag` "Red flags" / "Señales de alarma", `ul`.
  - Right: `vs-card vs-is`, `vs-tag` "Verify in 3 steps" / "Verifica en 3 pasos", `ul`.
- **h2:** EN "When should a little alarm go off?" / ES "¿Cuándo debe saltarte una alarma?"
- **Red flags `ul` (4):**
  1. EN "Exact quotes, page numbers or references that look _too_ precise." / ES "Citas exactas, números de página o referencias que parecen _demasiado_ precisas."
  2. EN "A named author, study or law you can't place." / ES "Un autor, estudio o ley con nombre que no logras situar."
  3. EN "Anything about recent events or current figures." / ES "Cualquier cosa sobre hechos recientes o cifras actuales."
  4. EN "Suspiciously specific numbers with no source." / ES "Números sospechosamente concretos sin fuente."
- **Verify `ul` (3):**
  1. EN "Ask it to quote the _exact_ passage or name its source." / ES "Pídele que cite el fragmento _exacto_ o que nombre su fuente."
  2. EN "Check it against the original — your PDF, the official page." / ES "Contrástalo con el original — tu PDF, la página oficial."
  3. EN "Cross-check anything critical somewhere else before using it." / ES "Verifica lo crítico en otro sitio antes de usarlo."

### Slide 7 — Mini-exercise

- **Layout:** `slide slide-exercise` > `slide-inner` with `kicker kicker-ex`, `h2 h2-ex`, `ex-steps` (3 × `ex-step`), `note note-ex`.
- **kicker:** EN "Exercise · 5 minutes" / ES "Ejercicio · 5 minutos"
- **h2:** EN "See it for yourself." / ES "Compruébalo tú mismo."
- **Steps (3):**
  1. EN "Ask Claude something it _can't_ know: this week's news, a live price, a very recent result. Watch how confidently it answers anyway." / ES "Pregúntale a Claude algo que _no_ puede saber: la noticia de esta semana, un precio en directo, un resultado muy reciente. Fíjate en lo seguro que responde igualmente."
  2. EN "Now ask it something it _does_ do well: explain a concept, rewrite a paragraph, compare two ideas." / ES "Ahora pídele algo que _sí_ hace bien: explicar un concepto, reescribir un párrafo, comparar dos ideas."
  3. EN "Go back to the first question and fix it: paste the real data, or turn on web search. Same question — now reliable." / ES "Vuelve a la primera pregunta y arréglala: pega el dato real, o activa la búsqueda web. La misma pregunta — ahora fiable."
- **note:** EN "We'll compare what failed and what worked." / ES "Comparamos qué ha fallado y qué ha funcionado."

## Out of scope

- No agenda/timing edits.
- No CSS changes.
- No JS changes (slide nav reads `.slide` sections automatically).
- Other sessions (`sesion2.html`, `sesion3.html`) and quizzes untouched.

## Verification

- Open `sesion.html` locally, confirm 4 new slides render, both EN and ES toggle correctly, and the slide counter/progress reflects the new total.
- Visual check that reused components (`vs-card`, `two-col`, `ex-steps`) render without layout breakage.
