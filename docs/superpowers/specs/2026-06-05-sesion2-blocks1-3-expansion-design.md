# Session 2 — expand Blocks 1–3 (`sesion2.html`)

**Date:** 2026-06-05
**Goal:** Add depth to the first three blocks of the intermediate session, which currently feel thin for their time budgets. Add **12 new slides** (4 per block). **Agenda timings unchanged** (13′ / 15′ / 22′, total 2 h) — the extra slides are presenter buffer/material, per user decision.

## Scope & order (➕ = new)

### Block 1 · Prompting that works (13′)

1. Few-shot · 2. Role · 3. Structured thinking _(existing)_
2. ➕ **Constraints & "don'ts"**
3. ➕ **Control the output format**
4. ➕ **Let Claude ask YOU first**
5. Before/after _(existing — "Sin y con técnica")_
6. ➕ **All techniques in one prompt** (capstone)

- Insert 4–6 after "Pensar estructurado"; insert 8 after "Sin y con técnica".

### Block 2 · Projects in depth (15′)

1. Instructions · 2. Knowledge base _(existing)_
2. ➕ **One project per course: structure**
3. ➕ **Share & collaborate**
4. ➕ **Keep the knowledge base fresh**
5. New project? _(existing — "¿Proyecto nuevo?")_
6. ➕ **Worked example: a real course project**

- Insert 3–5 after "Base de conocimiento"; insert 7 after "¿Proyecto nuevo?".

### Block 3 · Artifacts (22′)

1. What is an Artifact _(existing)_
2. ➕ **Types of Artifacts for teaching**
3. Request the quiz _(existing — "Pedir un Artifact")_
4. ➕ **Anatomy of the generated quiz**
5. Iterate _(existing)_
6. ➕ **Share / publish / download it**
7. ➕ **A second worked example: flashcards**

- Insert 2 after "Qué es un Artifact"; insert 4 after "Pedir un Artifact"; insert 6 & 7 after "Iterar el Artifact".

## Consistency rules

- Every text node bilingual: paired `lang="en"` / `lang="es"` + `.lx` class. No monolingual leaks (verify with the EN-render audit script).
- Reuse existing components only — no new CSS/JS. Components per slide listed below.
- Unique `data-title` per `<section>` so slide nav/progress picks them up automatically.
- `file-ico` labels are bilingual pairs (avoid the `MÉTRICA`-type leak).

## Drafted content

### B1-4 · Constraints & "don'ts" — `two-col` + `prompt-box prompt-mini`/`prompt-text-mono`

- **kicker:** EN "01 · Technique D" / ES "01 · Técnica D"
- **h2:** EN "Tell it what <em>not</em> to do." / ES "Dile lo que <em>no</em> debe hacer."
- **lead:** EN "A good prompt also draws the lines. Constraints and a clear 'definition of done' stop the two classic failures: it pads with fluff, or it quietly changes the task. Say what to avoid and what 'finished' looks like." / ES "Un buen prompt también pone límites. Las restricciones y un 'qué es estar terminado' claro evitan los dos fallos típicos: que rellene con paja o que cambie la tarea por su cuenta. Di qué evitar y qué significa terminado."
- **tips (ul):**
  1. EN "Set boundaries: «no longer than one page», «no jargon»." / ES "Pon límites: «sin pasar de una página», «sin jerga»."
  2. EN "Forbid the usual slips: «don't invent data», «don't change the question»." / ES "Prohíbe los fallos típicos: «no inventes datos», «no cambies el enunciado»."
  3. EN "Give a 'definition of done': what must be present to count as finished." / ES "Da una 'definición de hecho': qué debe aparecer para darlo por terminado."
- **prompt-mini (Template/Plantilla):** EN "Rewrite this exam question. Constraints: keep the difficulty, max 60 words, no trick wording. Don't add new content. It's done when a student can answer it in 5 minutes." / ES "Reescribe esta pregunta de examen. Restricciones: mantén la dificultad, máximo 60 palabras, sin enunciados tramposos. No añadas contenido nuevo. Está terminada cuando un alumno pueda responderla en 5 minutos."

### B1-5 · Control the output format — `two-col` + `prompt-mini`

- **kicker:** EN "01 · Technique E" / ES "01 · Técnica E"
- **h2:** EN "Ask for the <em>shape</em>,<br />not just the content." / ES "Pide la <em>forma</em>,<br />no solo el contenido."
- **lead:** EN "If you'll reuse the output, fix its format up front: a template, a table, fixed sections. You get consistent results you can paste straight into your materials — and compare across topics." / ES "Si vas a reutilizar lo que salga, fija el formato de entrada: una plantilla, una tabla, secciones fijas. Obtienes resultados consistentes que pegas tal cual en tu material — y que puedes comparar entre temas."
- **tips:**
  1. EN "Tables for anything you'll scan: term · definition · example." / ES "Tablas para lo que vayas a ojear: término · definición · ejemplo."
  2. EN "Fixed sections so every output has the same shape." / ES "Secciones fijas para que cada salida tenga la misma forma."
  3. EN "Give a filled example once; it copies the layout." / ES "Da un ejemplo relleno una vez; copia el formato."
- **prompt-mini:** EN "For each key concept of the attached topic, give me a row with: concept | one-line definition | classroom example | common mistake. Return it as a markdown table, nothing else." / ES "Por cada concepto clave del tema adjunto, dame una fila con: concepto | definición en una línea | ejemplo de clase | error frecuente. Devuélvelo como tabla markdown, nada más."

### B1-6 · Let Claude ask YOU first — `two-col` + `prompt-mini`

- **kicker:** EN "01 · Technique F" / ES "01 · Técnica F"
- **h2:** EN "Make it <em>ask</em><br />before it answers." / ES "Haz que <em>pregunte</em><br />antes de responder."
- **lead:** EN "For anything fuzzy or high-stakes, don't let it guess. Tell it to ask you the questions it needs first. You answer three things, and the result lands far closer to what you wanted." / ES "En cualquier cosa difusa o importante, no dejes que adivine. Dile que primero te haga las preguntas que necesite. Respondes tres cosas y el resultado sale mucho más cerca de lo que querías."
- **tips:**
  1. EN "«Before writing, ask me anything you need to get it right.»" / ES "«Antes de escribir, pregúntame lo que necesites para acertar.»"
  2. EN "Great for designing exams, rubrics, course plans." / ES "Ideal para diseñar exámenes, rúbricas, planes de asignatura."
  3. EN "Turns one vague prompt into a short, useful interview." / ES "Convierte un prompt vago en una entrevista corta y útil."
- **prompt-mini:** EN "I want to design a mid-term for [subject]. Before proposing anything, ask me the 3–4 questions you need (level, topics, format, time). Wait for my answers, then draft it." / ES "Quiero diseñar un parcial de [asignatura]. Antes de proponer nada, hazme las 3–4 preguntas que necesites (nivel, temas, formato, tiempo). Espera mis respuestas y luego redáctalo."

### B1-8 · All techniques in one prompt — `prompt-box prompt-good` + `prompt-text` (4 spans) + `prompt-legend`

- **kicker:** EN "01 · Putting it together" / ES "01 · Todo junto"
- **h2:** EN "One prompt,<br />every technique." / ES "Un prompt,<br />todas las técnicas."
- **prompt-text spans** (reuse `pt-c`/`pt-t`/`pt-f`/`pt-tone` for colour):
  - pt-c (Role/Rol): EN "You are an assessment designer for my second-year Microeconomics course." / ES "Eres diseñador de evaluación de mi asignatura de Microeconomía de segundo."
  - pt-t (Example/Ejemplo): EN "Here's the style I want: «Q: … — model answer (2 sentences): …»." / ES "Este es el estilo que quiero: «P: … — respuesta modelo (2 frases): …»."
  - pt-f (Structure/Estructura): EN "First list the 6 key concepts and wait for my OK; then write one question per concept." / ES "Primero lista los 6 conceptos clave y espera mi OK; luego escribe una pregunta por concepto."
  - pt-tone (Limits/Límites): EN "Max 60 words each, no trick wording, return them as a numbered list." / ES "Máximo 60 palabras cada una, sin enunciados tramposos, devuélvelas en lista numerada."
- **prompt-legend** (relabel the 4 existing legend slots): lg-c EN "Role"/ES "Rol"; lg-t EN "Example"/ES "Ejemplo"; lg-f EN "Structure"/ES "Estructura"; lg-tone EN "Limits"/ES "Límites".
- **note:** EN "Each colour is one technique from this block. Stacked, they replace ten back-and-forth messages." / ES "Cada color es una técnica de este bloque. Juntas, sustituyen diez mensajes de ida y vuelta."

### B2-3 · One project per course: structure — `two-col` + `proj-diag`/`proj-box`

- **kicker:** EN "02 · Organise" / ES "02 · Organiza"
- **h2:** EN "One project<br />per course." / ES "Un proyecto<br />por asignatura."
- **lead:** EN "Resist the single mega-project. Give each course its own project: its files, its instructions, its tone. Switching course = switching project, and nothing bleeds across." / ES "Evita el mega-proyecto único. Dale a cada asignatura su propio proyecto: sus archivos, sus instrucciones, su tono. Cambiar de asignatura = cambiar de proyecto, y nada se cruza."
- **tips:**
  1. EN "Name it clearly: «Microeconomics 2 · 2025-26»." / ES "Nómbralo claro: «Microeconomía 2 · 2025-26»."
  2. EN "One project, many chats: one per task (exam, slides, feedback)." / ES "Un proyecto, muchos chats: uno por tarea (examen, slides, feedback)."
  3. EN "Keep a 'sandbox' project for quick throwaway tests." / ES "Ten un proyecto 'pruebas' para tests rápidos de usar y tirar."
- **proj-box** (`proj-box-h` EN "Your projects"/ES "Tus proyectos", a `ul` of project names, bilingual where they differ):
  - «Microeconomics 2 · 2025-26» / «Microeconomía 2 · 2025-26»
  - «Statistics I» / «Estadística I»
  - «TFG tutoring» / «Tutorías TFG»
  - «Sandbox» / «Pruebas»

### B2-4 · Share & collaborate — `two-col` + `tips` + `proj-box` (two sections)

- **kicker:** EN "02 · Together" / ES "02 · En equipo"
- **h2:** EN "Share the project,<br />not the prompts." / ES "Comparte el proyecto,<br />no los prompts."
- **lead:** EN "If two of you teach the same course, share the project. Both work from the same instructions and files, so feedback and materials stay consistent — no copy-pasting prompts over email." / ES "Si dais la misma asignatura entre dos, compartid el proyecto. Trabajáis con las mismas instrucciones y archivos, así el feedback y el material quedan coherentes — sin pasaros prompts por correo."
- **tips:**
  1. EN "Same rubric, same tone for every group." / ES "Misma rúbrica, mismo tono para todos los grupos."
  2. EN "A colleague improves the instructions; everyone benefits." / ES "Un compañero mejora las instrucciones; gana todo el equipo."
  3. EN "Onboard a new teacher in minutes, not a term." / ES "Incorpora a un profesor nuevo en minutos, no en un cuatrimestre."
- **proj-box** two `proj-box-section`s: label EN "Shared"/ES "Compartido" → "Instructions + knowledge base" / "Instrucciones + base de conocimiento"; label EN "Stays private"/ES "Sigue privado" → "Your own conversations" / "Tus propias conversaciones".

### B2-5 · Keep the knowledge base fresh — `two-col` + 3× `proj-step`

- **kicker:** EN "02 · Maintenance" / ES "02 · Mantenimiento"
- **h2:** EN "Five minutes<br />each term." / ES "Cinco minutos<br />por cuatrimestre."
- **lead:** EN "A project is only as good as its files. A short start-of-term routine keeps every answer current — and one update reaches all your chats at once." / ES "Un proyecto vale lo que valen sus archivos. Una rutina corta a principio de curso mantiene cada respuesta al día — y una actualización llega a todos tus chats de golpe."
- **proj-step (3):**
  1. EN "Swap last year's syllabus and dates for this year's." / ES "Cambia la guía y las fechas del año pasado por las de este."
  2. EN "Add what's new: a reading, a corrected rubric." / ES "Añade lo nuevo: una lectura, una rúbrica corregida."
  3. EN "Remove what's outdated so it won't be cited." / ES "Quita lo viejo para que no lo cite."
- **note:** EN "Ask «what's changed since the last version?» to double-check." / ES "Pregunta «¿qué ha cambiado respecto a la versión anterior?» para revisar."

### B2-7 · Worked example: a real course project — `proj-diag`/`proj-box` (3 sections)

- **kicker:** EN "02 · Walkthrough" / ES "02 · De principio a fin"
- **h2:** EN "What a finished<br />project looks like." / ES "Cómo se ve un<br />proyecto terminado."
- **proj-box** `proj-box-h` EN "Project · Statistics I" / ES "Proyecto · Estadística I", three `proj-box-section`s:
  - label "Instructions"/"Instrucciones": EN "«Role: lab instructor. Tone: practical, with worked examples. Rule: always show the formula before the result.»" / ES "«Rol: profesor de prácticas. Tono: práctico, con ejemplos resueltos. Regla: muestra siempre la fórmula antes del resultado.»"
  - label "Files"/"Archivos": EN "Syllabus.pdf · Problem sets.pdf · Rubric.docx" / ES "Guía.pdf · Problemas.pdf · Rúbrica.docx"
  - label "Typical chats"/"Chats típicos": EN "«Generate 5 exercises on hypothesis testing» · «Grade this answer with the rubric»" / ES "«Genera 5 ejercicios de contraste de hipótesis» · «Corrige esta respuesta con la rúbrica»"
- **note:** EN "Built once at the start of term; reused all semester." / ES "Montado una vez a principio de curso; reutilizado todo el cuatrimestre."

### B3-2 · Types of Artifacts for teaching — `files-grid` (6 `file-card`)

- **kicker:** EN "03 · The menu" / ES "03 · El menú"
- **h2:** EN "Not just quizzes." / ES "No solo cuestionarios."
- **lead:** EN "An Artifact is any self-contained interactive page. For teaching, the same recipe gives you very different tools." / ES "Un Artifact es cualquier página interactiva autónoma. Para docencia, la misma receta te da herramientas muy distintas."
- **file-card (6)** — `file-ico` bilingual / `h3` / `p`:
  1. ico EN "QUIZ"/ES "TEST" · h3 EN "Self-marking quiz"/ES "Cuestionario autocorregible" · p EN "MCQs with instant feedback."/ES "Test con feedback al instante."
  2. ico EN "CARDS"/ES "FICHAS" · h3 EN "Flashcards"/ES "Fichas" · p EN "Flip-card decks for key terms."/ES "Fichas para repasar términos."
  3. ico EN "CALC"/ES "CALC" · h3 EN "Calculator"/ES "Calculadora" · p EN "Plug in values, see the result."/ES "Mete valores y ve el resultado."
  4. ico EN "TIMELINE"/ES "CRONO" · h3 EN "Timeline"/ES "Cronología" · p EN "Interactive sequence of events."/ES "Secuencia de hechos interactiva."
  5. ico EN "DIAGRAM"/ES "DIAGRAMA" · h3 EN "Diagram"/ES "Diagrama" · p EN "Labelled, clickable schematic."/ES "Esquema etiquetado y clicable."
  6. ico EN "SIM"/ES "SIM" · h3 EN "Simulator"/ES "Simulador" · p EN "Move a slider, watch a curve shift."/ES "Mueve un control y mira cómo cambia la curva."

### B3-4 · Anatomy of the generated quiz — `limit-grid` (4 `limit-card`)

- **kicker:** EN "03 · Under the hood" / ES "03 · Por dentro"
- **h2:** EN "What Claude actually built." / ES "Qué construyó Claude en realidad."
- **lead:** EN "The quiz you just asked for is one self-contained HTML file. Four parts make it work — and each is something you can ask it to change." / ES "El cuestionario que acabas de pedir es un único archivo HTML autónomo. Cuatro partes lo hacen funcionar — y cada una se la puedes pedir distinta."
- **limit-card (4)** — `limit-num` ①②③④ / `h3` / `p` / `limit-fix`:
  1. ① EN "Questions & options"/ES "Preguntas y opciones" — p EN "The items and their answers, stored in the page."/ES "Los ítems y sus respuestas, dentro de la página." — fix EN "Ask for more, harder, or reworded ones."/ES "Pide más, más difíciles o reformuladas."
  2. ② EN "Instant feedback"/ES "Feedback al instante" — p EN "On each answer, why it's right or wrong."/ES "En cada respuesta, por qué acierta o falla." — fix EN "Make it more or less detailed."/ES "Hazlo más o menos detallado."
  3. ③ EN "Progress bar"/ES "Barra de progreso" — p EN "Shows how far through the student is."/ES "Indica cuánto lleva el alumno." — fix EN "Add a timer or a question counter."/ES "Añade cronómetro o contador."
  4. ④ EN "Final score"/ES "Nota final" — p EN "A mark at the end, out of 10."/ES "Una nota al final, sobre 10." — fix EN "Show which topics to review."/ES "Que diga qué temas repasar."

### B3-6 · Share / publish / download it — `slide-inner` + 3× `proj-step`

- **kicker:** EN "03 · Hand it over" / ES "03 · Entrégalo"
- **h2:** EN "Getting it<br />to your students." / ES "Cómo llega<br />a tus alumnos."
- **lead:** EN "An Artifact isn't trapped in the chat. Three ways to put it in front of students, depending on whether they should just use it or also tweak it." / ES "Un Artifact no se queda atrapado en el chat. Tres formas de ponerlo delante de los alumnos, según si solo deben usarlo o también tocarlo."
- **proj-step (3):**
  1. EN "<strong>Publish</strong>: get a link, share it in the virtual campus." / ES "<strong>Publica</strong>: consigue un enlace y compártelo en el campus virtual."
  2. EN "<strong>Download</strong> the HTML file: upload it anywhere, works offline." / ES "<strong>Descarga</strong> el HTML: súbelo donde quieras, funciona sin conexión."
  3. EN "<strong>Project</strong> it live in class straight from the chat." / ES "<strong>Proyéctalo</strong> en clase directamente desde el chat."
- **note:** EN "Published links update when you edit; downloaded files are frozen copies." / ES "Los enlaces publicados se actualizan al editar; los archivos descargados son copias congeladas."

### B3-7 · A second worked example: flashcards — `prompt-box prompt-good` + `prompt-text` (4 spans) + `prompt-legend`

- **kicker:** EN "03 · Another example" / ES "03 · Otro ejemplo"
- **h2:** EN "Same recipe,<br />different tool." / ES "Misma receta,<br />otra herramienta."
- **prompt-text spans** (`pt-c`/`pt-t`/`pt-f`/`pt-tone`):
  - pt-c (Context/Contexto): EN "I teach Contemporary History and want my students to drill key dates and figures." / ES "Doy Historia Contemporánea y quiero que mis alumnos repasen fechas y figuras clave."
  - pt-t (Task/Tarea): EN "Make a flashcard deck: front a term or date, back a 2-line explanation." / ES "Haz una baraja de fichas: delante un término o fecha, detrás una explicación de 2 líneas."
  - pt-f (Format/Formato): EN "A standalone HTML page: click a card to flip, arrows to move, a shuffle button." / ES "Una página HTML autónoma: clic en la ficha para girarla, flechas para avanzar, botón de barajar."
  - pt-tone (Tone/Tono): EN "Clean and distraction-free, in Spanish, usable on a phone." / ES "Limpio y sin distracciones, en español, usable en el móvil."
- **prompt-legend:** standard Context/Task/Format/Tone (as in "Pedir un Artifact").
- **note:** EN "Notice it's the basic-level recipe again — context, task, format, tone. The tool changes; the method doesn't." / ES "Fíjate: otra vez la receta del nivel básico — contexto, tarea, formato, tono. Cambia la herramienta, no el método."

## Out of scope

- No agenda/timing edits. No CSS/JS changes. No changes to Block 4, the close, or other files.

## Verification

- Run the EN-render audit script (simulating `html[data-lang="en"] .lx[lang="es"]{display:none}`) → expect **0 Spanish leaks** in EN mode (besides `<html lang="es">`).
- Section open/close tags balanced; new `data-title`s unique; both languages toggle; reused components render without layout breakage.
