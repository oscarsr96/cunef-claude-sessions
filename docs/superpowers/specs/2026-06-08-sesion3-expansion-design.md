# Session 3 — content expansion + i18n fix (`sesion3.html`)

**Date:** 2026-06-08
**Goal:** Add 5 content-expansion slides to the advanced session (Blocks 1–3, currently thin for their time budgets) and fix one Spanish-only i18n leak. **Agenda timings unchanged** (18′/15′/17′, 2 h) — extra slides are presenter buffer, consistent with sessions 1 & 2.

## Scope & placement (➕ = new)

### Block 1 · Custom skills (18′)

1. Qué es una skill _(existing)_
2. ➕ **Skill vs Project vs Prompt** (mental model) — `files-grid` (3) + `callout`
3. ➕ **Skills worth building** (menu) — `files-grid` (6)
4. Cómo se instala · 5. Anatomía · 6. Demo _(existing)_
5. ➕ **When your skill misbehaves** (debug/iterate) — `limit-grid` (4 + `limit-fix`)

- Insert 2 & 3 before comment "04 — INSTALACIÓN Y REQUISITOS"; insert 7 before "07 — DIVIDER BLOQUE 2".

### Block 2 · Critical interlocutor (15′)

1. Abogado del diablo _(existing)_
2. ➕ **Make it disagree with you** (anti-sycophancy / steelman) — `two-col` + `tips` + `prompt-mini`
3. Tribunal simulado · 4. Contrastar argumentos _(existing)_

- Insert before comment "09 — TRIBUNAL DE TESIS SIMULADO".

### Block 3 · Flow with ethics (17′)

1. Proyecto + skill · 2. Tareas resistentes a IA _(existing)_
2. ➕ **AI-resistant assessment: checklist** — `tips` (5) + `callout` (syllabus policy)
3. Tu flujo del trimestre _(existing)_

- Insert before comment "14 — TU FLUJO DEL TRIMESTRE".

### i18n fix

- Slide "Anatomía de una skill": the `proj-box` panel `SKILL.md` is Spanish-only (`proj-box-h` + the Header/Instructions `<p>`). Make bilingual (`lx`+`lang`). EN slug `grade-by-rubric`, ES slug `corregir-por-rubrica`.

## Consistency

- Bilingual `lx`+`lang` throughout; reuse existing components (no CSS/JS); unique `data-title` per slide; `file-ico` labels bilingual pairs.

## Drafted content

### #2 · Skill vs Project vs Prompt — `slide-inner` + `files-grid` (3) + `callout`

- kicker EN "01 · Mental model" / ES "01 · Modelo mental"
- h2 EN "Prompt, skill or project?" / ES "¿Prompt, skill o proyecto?"
- lead EN "Three tools, three jobs. They overlap, so the question isn't which is best — it's which fits what you're doing right now." / ES "Tres herramientas, tres trabajos. Se solapan, así que la pregunta no es cuál es mejor, sino cuál encaja con lo que haces ahora."
- cards (ico EN/ES · h3 EN/ES · p EN/ES):
  1. PROMPT/PROMPT · "One-off"/"Puntual" · "A single message for a task you won't repeat."/"Un único mensaje para algo que no repetirás."
  2. SKILL/SKILL · "Reusable steps"/"Pasos reutilizables" · "A procedure you run again and again, the same way."/"Un procedimiento que repites una y otra vez, igual."
  3. PROJECT/PROYECTO · "Stable context"/"Contexto estable" · "Files and instructions that persist across chats."/"Archivos e instrucciones que persisten entre chats."
- callout EN "Best together: a project holds the files, a skill does the work, a prompt kicks it off." / ES "Mejor juntos: el proyecto guarda los archivos, la skill hace el trabajo, el prompt lo arranca."

### #3 · Skills worth building — `slide-inner` + `files-grid` (6)

- kicker EN "01 · Worth building" / ES "01 · Vale la pena"
- h2 EN "Skills worth building." / ES "Skills que vale la pena montar."
- lead EN "The same recipe — when to use it, the steps, an example — gives you a different assistant each time. Six that pay off across most courses." / ES "La misma receta — cuándo usarla, los pasos, un ejemplo — te da un asistente distinto cada vez. Seis que rinden en casi cualquier asignatura."
- cards:
  1. RUBRIC/RÚBRICA · "Grade by rubric"/"Corrige por rúbrica" · "Level per criterion, mark, feedback."/"Nivel por criterio, nota, feedback."
  2. EXAM/EXAMEN · "Exam generator"/"Generador de exámenes" · "Questions by topic and difficulty."/"Preguntas por tema y dificultad."
  3. FEEDBACK/FEEDBACK · "Structured feedback"/"Feedback estructurado" · "Same tone and format every time."/"Mismo tono y formato siempre."
  4. DIGEST/DIGEST · "Reading digest"/"Digest de lecturas" · "Summary + questions for a paper."/"Resumen + preguntas de un paper."
  5. STYLE/ESTILO · "Clarity checker"/"Revisor de claridad" · "Flags dense or unclear writing."/"Marca lo denso o confuso."
  6. LAB/LAB · "Lab-report check"/"Revisa informes" · "Checks structure against your template."/"Comprueba la estructura con tu plantilla."

### #7 · When your skill misbehaves — `slide-inner` + `limit-grid` (4)

- kicker EN "01 · Debug & iterate" / ES "01 · Depurar e iterar"
- h2 EN "When your skill misbehaves." / ES "Cuando tu skill no va fina."
- lead EN "A skill rarely lands perfect on the first try. Four common failures — and the one change that fixes each." / ES "Una skill rara vez sale perfecta a la primera. Cuatro fallos típicos — y el cambio que arregla cada uno."
- cards (①②③④ · h3 · p · limit-fix):
  1. "It doesn't trigger"/"No se activa" · "Claude ignores it when it should help."/"Claude la ignora cuando debería ayudar." · fix "Sharpen the description: name the exact situation."/"Afina la description: nombra la situación exacta."
  2. "Inconsistent format"/"Formato inconsistente" · "Each run looks different."/"Cada ejecución sale distinta." · fix "Add one fully worked example at the end."/"Añade un ejemplo resuelto al final."
  3. "It skips a step"/"Se salta un paso" · "Parts of the procedure go missing."/"Se deja partes del procedimiento." · fix "Number the steps and keep them short."/"Numera los pasos y hazlos cortos."
  4. "It over-triggers"/"Se dispara de más" · "Fires on tasks it shouldn't touch."/"Salta en tareas que no le tocan." · fix "Narrow the 'when' in the header."/"Estrecha el 'cuándo' en la cabecera."

### #4 · Make it disagree with you — `two-col` + `tips` + `prompt-mini`

- kicker EN "02 · Technique D" / ES "02 · Técnica D"
- h2 EN "Make it <em>disagree</em><br />with you." / ES "Haz que te <em>lleve<br />la contraria</em>."
- lead EN "Claude leans towards agreeing with you — that's its biggest blind spot as a thinking partner. To get real pushback you have to demand it, on purpose, with stakes." / ES "Claude tiende a darte la razón — su mayor punto ciego como compañero de pensamiento. Para que te rebata de verdad hay que pedírselo a propósito, con criterio."
- tips:
  1. EN "Ask for the <em>steelman</em> first: the strongest case against your position." / ES "Pide primero el <em>steelman</em>: el mejor argumento en contra de tu postura."
  2. EN "Forbid hedging: «no 'it depends'; commit and justify»." / ES "Prohíbe las medias tintas: «nada de 'depende'; mójate y justifica»."
  3. EN "Give the critic stakes: «you're the reviewer who rejects weak work»." / ES "Dale criterio al crítico: «eres el revisor que rechaza lo flojo»."
- prompt-mini EN "Before agreeing, give me the three strongest objections to this exam design, ranked. Assume a demanding colleague who wants it rejected. Don't soften them; then tell me which is fatal." / ES "Antes de darme la razón, dame las tres objeciones más fuertes a este diseño de examen, ordenadas. Imagina a un colega exigente que quiere tumbarlo. No las suavices; luego dime cuál es letal."

### #5 · AI-resistant assessment: checklist — `slide-inner` + `tips` (5) + `callout`

- kicker EN "03 · Assessment design" / ES "03 · Diseño de evaluación"
- h2 EN "Make the task<br />AI can't finish alone." / ES "Que la tarea no la<br />termine la IA sola."
- lead EN "You won't win by detecting AI; you win by designing around it. Five patterns that keep the student's own work in the loop." / ES "No ganas detectando IA; ganas diseñando para ella. Cinco patrones que mantienen dentro el trabajo propio del alumno."
- tips (5):
  1. EN "<strong>Process evidence:</strong> ask for drafts, notes, the prompt history." / ES "<strong>Evidencia de proceso:</strong> pide borradores, notas, el historial de prompts."
  2. EN "<strong>Oral defence:</strong> a five-minute viva on what they handed in." / ES "<strong>Defensa oral:</strong> cinco minutos sobre lo que entregaron."
  3. EN "<strong>Local data:</strong> this week's class, your own dataset, a field visit." / ES "<strong>Datos locales:</strong> la clase de esta semana, tus datos, una salida de campo."
  4. EN "<strong>In-class checkpoints:</strong> a step produced live, not at home." / ES "<strong>Hitos en clase:</strong> un paso hecho en directo, no en casa."
  5. EN "<strong>Critique the AI:</strong> have them mark and improve an AI answer." / ES "<strong>Criticar a la IA:</strong> que corrijan y mejoren una respuesta de IA."
- callout EN "Put it in the syllabus: «AI use is allowed if disclosed; you are responsible for every claim you submit.»" / ES "Ponlo en la guía: «el uso de IA se permite si se declara; eres responsable de cada afirmación que entregues.»"

## Verification

- EN-render audit → 0 Spanish leaks (besides `<html lang="es">`), including the fixed Anatomía panel.
- Section tags balanced (was 20 → expect 25), unique `data-title`s, both languages toggle.
