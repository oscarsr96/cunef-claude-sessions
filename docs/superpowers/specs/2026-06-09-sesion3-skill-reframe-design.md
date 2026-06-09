# Session 3 — reframe skills around "build your own from scratch" (`sesion3.html`)

**Date:** 2026-06-09
**Goal:** Shift Block 1 (and the related exercise / pairing / caveat slides) from "install a skill we hand out, then adapt it" to "**create your own skill from scratch**." The running example becomes a **quiz-from-syllabus** skill that can output a text quiz or a self-marking interactive HTML Artifact (tying back to session 2). No new slides, no CSS/JS, agenda timings unchanged — content rewrite only.

## Decisions (from brainstorming)

- **Full reframe:** `quiz-from-syllabus` replaces `grade-by-rubric` as the flagship example across Block 1 (anatomy, demo, exercise) + the Block-3 pairing slide.
- **Mechanism = "mixto":** the instructor describes the procedure → Claude drafts the `SKILL.md` → instructor reads/edits it → packages `.zip` → installs → tests. (No-code, but with understanding.)
- **Output:** the quiz skill can return text (questions + answer key) OR an interactive self-marking HTML page, the instructor's choice.
- Grading does **not** disappear: it stays as one card in the "Menú de skills".
- Slug: EN `quiz-from-syllabus`, ES `quiz-desde-temario`.

## Changed slides + drafted copy

### Agenda (items 1 & 4 descriptions)

- Item 1 desc — EN "What a skill is, how to install it in Claude Desktop, and building a quiz-from-syllabus skill live, from scratch." / ES "Qué es una skill, cómo se instala en Claude Desktop y construir una skill de quizzes desde el temario, en vivo y desde cero."
- Item 4 desc — EN "Each instructor leaves with a skill they built from scratch for their course, and a designed quarterly flow." / ES "Cada profesor sale con una skill creada por él desde cero para su asignatura y un flujo trimestral diseñado."

### Menú de skills — retune card 2 (EXAM → QUIZ)

- ico EN "QUIZ" / ES "QUIZ" · h3 EN "Interactive quizzes" / ES "Quizzes interactivos" · p EN "Self-marking, straight from your syllabus." / ES "Autocorregibles, desde tu temario."
- (Card 1 RUBRIC / grading stays as-is.)

### Anatomía de una skill — swap the `SKILL.md` example to the quiz skill

Left column (concept, tips header/instructions/examples) unchanged. Right `proj-box`:

- Header `<p>`: EN `name:` quiz-from-syllabus / `description:` Creates a practice quiz from the attached course material: multiple-choice questions with answers, or a self-marking interactive HTML page. — ES `name:` quiz-desde-temario / `description:` Crea un cuestionario de repaso a partir del temario adjunto: preguntas tipo test con respuestas, o una página HTML autocorregible interactiva.
- Instructions `<p>`: EN "1. Read the attached material and pick the key points.<br />2. If level, length or format aren't given, ask before generating.<br />3. Write the questions with their answer and a one-line explanation each." — ES "1. Lee el material adjunto y localiza los puntos clave.<br />2. Si no te dan nivel, longitud o formato, pregunta antes de generar.<br />3. Escribe las preguntas con su respuesta y una explicación de una línea."
- Example `<p>`: EN "A resolved sample quiz at the end fixes the exact style and difficulty you expect." / ES "Un cuestionario de ejemplo resuelto al final fija el estilo y la dificultad que esperas."

### Demo — retitle "skill de la casa" → "skill desde cero", rewrite as build-from-scratch

- `data-title` "Demo · skill de la casa" → "Demo · skill desde cero".
- h2 — EN "We build one<br />from scratch." / ES "La construimos<br />desde cero."
- lead — EN "Live, with no code: we describe a procedure to Claude — «turn a syllabus into a quiz» — it drafts the SKILL.md, we read and tweak it together, package it, install it, and run it on a real topic." / ES "En directo y sin código: le describimos un procedimiento a Claude —«convierte un temario en un cuestionario»—, redacta el SKILL.md, lo leemos y ajustamos juntos, lo empaquetamos, lo instalamos y lo probamos con un tema real."
- vs-card "What you give it" / "Lo que le das":
  - EN "The topic or the syllabus as a file." / ES "El tema o el temario como archivo."
  - EN "«Make a quiz on this.»" / ES "«Hazme un cuestionario de esto.»"
  - EN "Optionally: level, number of questions, text or interactive." / ES "Opcional: nivel, nº de preguntas, texto o interactivo."
- vs-card "What it returns" / "Lo que devuelve":
  - EN "Questions with the correct answer and a short why." / ES "Preguntas con la respuesta correcta y un porqué breve."
  - EN "Or a self-marking HTML page (the session-2 Artifact)." / ES "O una página HTML autocorregible (el Artifact de la sesión 2)."
  - EN "The same format every time, without re-explaining." / ES "El mismo formato siempre, sin volver a explicar."
- note — EN "The point isn't this particular quiz: the procedure is now a reusable skill. You describe it once, Claude writes it, it's yours." / ES "Lo importante no es este cuestionario: el procedimiento ya es una skill reutilizable. Lo describes una vez, Claude la escribe, es tuya."

### Cómo se instala — reframe step 2 to "package your own"

- Step 1 (enable capability) unchanged. Step 3 (private/per-device) unchanged.
- Step 2 h3 — EN "Package and upload your skill" / ES "Empaqueta y sube tu skill".
- Step 2 `<p>` — EN "When Claude has drafted your SKILL.md, save it in a folder and compress it. Then Settings → Capabilities → Skills → Add — always the whole folder zipped, not a loose <code>.md</code>. Once uploaded, it's available in any conversation." / ES "Cuando Claude haya redactado tu SKILL.md, guárdalo en una carpeta y comprímela. Luego Ajustes → Capacidades → Skills → Añadir — siempre la carpeta entera en .zip, no el <code>.md</code> suelto. Una vez subida, ya está disponible en cualquier conversación."

### Ejercicio 1 (40′) — rewrite to "create from scratch"

h2 unchanged ("You leave with your own skill"). Three steps:

1. h3 EN "Describe your procedure · 15′" / ES "Describe tu procedimiento · 15′" — p EN "Pick something you do every term (e.g. turn a topic into a quiz). Describe the steps to Claude in plain language and let it draft the SKILL.md. Read it: does it capture what you'd do?" / ES "Elige algo que hagas cada trimestre (p. ej. convertir un tema en un cuestionario). Descríbele los pasos a Claude en lenguaje natural y deja que redacte el SKILL.md. Léelo: ¿recoge lo que tú harías?"
2. h3 EN "Package and install it · 10′" / ES "Empaqueta e instálala · 10′" — p EN "Tweak the draft where it's off, save the folder, zip it, and upload it in Settings → Capabilities → Skills. Check it shows up activated in a new chat." / ES "Ajusta el borrador donde chirríe, guarda la carpeta, comprímela y súbela en Ajustes → Capacidades → Skills. Comprueba que aparece activada en un chat nuevo."
3. h3 EN "Test it with real material · 15′" / ES "Pruébala con material real · 15′" — p EN "Give it a real topic or file and run it. Did it do what you wanted? Refine the SKILL.md, repackage, and test again until it's yours." / ES "Dale un tema o archivo real y ejecútala. ¿Hizo lo que querías? Afina el SKILL.md, reempaqueta y vuelve a probar hasta que sea tuya."

- note — EN "By the end of this block you have a skill you built yourself, running on your Desktop and doing one of your recurring tasks." / ES "Al acabar este bloque tienes una skill que has creado tú, funcionando en tu Desktop y haciendo una de tus tareas recurrentes."

### Proyecto + skill (Block 3) — switch active skill to the quiz one

- Active skill `<p>` — EN "<code>quiz-from-syllabus</code>: reads the project's syllabus and returns a practice quiz — text or an interactive page — in the course's style." / ES "<code>quiz-desde-temario</code>: lee el temario del proyecto y devuelve un cuestionario de repaso —texto o página interactiva— con el estilo de la asignatura."
- Today's case `<p>` — EN "«Make a self-study quiz on elasticity.» It comes out in the same format every time, ready to share with students." / ES "«Hazme un cuestionario de repaso de elasticidad.» Sale en el mismo formato siempre, listo para compartir con los alumnos."
- (Project section + left column unchanged.)

### Cautelas — generalise caveat ①

- h3 — EN "The skill drafts; you check" / ES "La skill redacta; tú revisas".
- p — EN "A skill proposes — questions, a correction, a summary; you validate. Especially if it touches real assessment, review the first batch by hand: are the questions correct, the answers right, the level fair?" / ES "Una skill propone —preguntas, una corrección, un resumen; tú validas. Sobre todo si toca evaluación real, revisa la primera tanda a mano: ¿son correctas las preguntas, bien las respuestas, justo el nivel?"
- limit-fix — EN "<strong>Rule:</strong> the skill speeds up the mechanics; what reaches the student is signed by you." / ES "<strong>Regla:</strong> la skill agiliza la mecánica; lo que llega al alumno lo firmas tú."

## Out of scope

- No new slides, no agenda timing changes, no CSS/JS. Caveat ② (sensitive data) and all of Block 2 unchanged. "Skill vs project vs prompt", "Cuando tu skill falla", "Qué es una skill" unchanged (already generic / reframe-compatible).

## Verification

- EN-render audit → 0 Spanish leaks. Section count unchanged (25). Both languages toggle. No residual `grade-by-rubric`/`corregir-por-rubrica` as the _flagship_ (it remains only as a menu card + a valid mention).
