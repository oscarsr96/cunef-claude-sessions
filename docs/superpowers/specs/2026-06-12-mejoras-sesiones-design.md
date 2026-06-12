# Mejoras de las sesiones: revelado progresivo, responsive, chuleta de presentador y limpieza editorial

**Fecha:** 2026-06-12
**Rama:** `mejoras-sesiones`
**Estado:** Aprobado por el usuario en sesión de brainstorming

## Contexto

El sitio contiene tres decks de slides HTML (`sesion.html`, `sesion2.html`, `sesion3.html`) para talleres de Claude en CUNEF Universidad, más páginas de repaso, práctica e index. Los tres decks comparten la navegación en `script.js` (teclado, swipe táctil, barra de progreso, impresión a PDF con `fitForPrint`). Todo el contenido es bilingüe EN/ES mediante atributos `data-en`/`data-es` gestionados por `i18n.js`, con duplicación de nodos `.lx[lang]` para texto visible.

El profesor impartirá las charlas en inglés (2 horas cada una) sin experiencia previa presentando en ese idioma. Los alumnos seguirán las charlas desde ordenador, tablet o móvil.

## Objetivos

1. Revelado progresivo del contenido estilo PowerPoint, porque hay slides muy cargadas que conviene mostrar por partes.
2. Eliminar rasgos de escritura IA (em dashes y otros patrones) en todas las páginas.
3. Responsive real para móvil y tablet, no solo escalado.
4. Mini-ejemplos en cada concepto teórico, anclados al público CUNEF.
5. Chuleta de presentador imprimible por sesión, con guion en inglés.
6. Extras de presentación en directo: pantalla en negro (B), vista rejilla (G/Esc), QR en portada.

## No-objetivos (YAGNI)

- Vista de presentador sincronizada en segunda ventana (descartada: se eligió documento imprimible).
- Cronómetro o presupuesto de tiempo por sección (descartado explícitamente).
- Sincronización de slides entre dispositivos profesor-alumnos.
- Marcado manual `data-step` del orden de revelado (se eligió automático por reglas; si en el futuro algún slide necesita orden a medida, se añadiría como mejora aparte).

## Diseño

### 1. Revelado progresivo (en `script.js`, compartido)

**Detección automática por reglas.** Al cargar, para cada `.slide` se calculan sus fragmentos: los bloques naturales de contenido detectados por selectores (elementos `li` de listas de contenido, tarjetas hijas de grids, columnas, cajas de código/prompt). El título del slide, los `kicker`/encabezados y el primer párrafo introductorio quedan siempre visibles. Los selectores concretos se fijarán en la implementación tras inventariar las clases reales de los tres decks; la regla general es: hijos directos repetidos de un contenedor de contenido son fragmentos, elementos únicos de cabecera no lo son.

**Comportamiento:**

- Espacio / flecha derecha / flecha abajo / PageDown / tap-swipe adelante: revela el siguiente fragmento oculto; si no queda ninguno, avanza al siguiente slide (que arranca con sus fragmentos ocultos).
- Flecha izquierda / arriba / PageUp / swipe atrás: oculta el último fragmento revelado; si no hay ninguno revelado, retrocede al slide anterior mostrado completo (comportamiento PowerPoint).
- Portada (`slide-cover`) y separadores (`slide-divider` o equivalente) no fragmentan: se muestran completos.
- Slides con 1 solo bloque de contenido no fragmentan.
- Los fragmentos ocultos usan opacidad y `visibility` con transición CSS suave (~200-300 ms), sin desplazar el layout (el espacio queda reservado para que el slide no salte al revelar).
- Navegación directa (hash `#n`, rejilla, Home/End): el slide de destino se muestra completo, salvo que se llegue avanzando desde el slide anterior.

**Impresión/PDF:** en media print todos los fragmentos son visibles (regla CSS), sin cambios respecto al comportamiento actual.

**Interacción con `fitSlide`:** el escalado se calcula con todos los fragmentos ocupando su espacio (de ahí la reserva de layout), así la escala no cambia durante el revelado.

### 2. Limpieza de rasgos IA

Alcance: las 8 páginas HTML (`index`, `sesion`, `sesion2`, `sesion3`, `repaso`, `repaso2`, `repaso3`, `practica`), en ambos idiomas. El texto vive en tres sitios: contenido visible, nodos duplicados `.lx[lang]` y atributos `data-en`/`data-es`/`data-*-title`; la limpieza cubre los tres.

- Sustituir los ~195 em dashes (—) por coma, paréntesis o dos puntos según contexto. No tocar apariciones dentro de bloques de código o prompts de ejemplo si el em dash es parte literal del ejemplo (revisar caso a caso).
- Revisar y corregir otros patrones IA usando el skill `humanizer` como catálogo: tríadas enumerativas, construcciones "no es X, es Y", exceso de negritas, paralelismos repetidos, cierres grandilocuentes.
- Restricción: la limpieza es editorial, no de contenido. El significado, los datos y la estructura de cada slide no cambian.

### 3. Responsive real (en `styles.css` + ajustes en `script.js`)

- **Escritorio (>768px):** comportamiento actual sin cambios (`fitSlide` escala el contenido para encajar sin scroll).
- **Móvil/tablet vertical (≤768px):**
  - `fitSlide` se desactiva (no escalar): el slide pasa a scroll vertical interno.
  - Grids y columnas colapsan a una columna.
  - Tipografía fluida con `clamp()` en títulos y cuerpo.
  - Botones táctiles visibles de anterior/siguiente (los actuales `prevBtn`/`nextBtn` ya existen; se garantiza tamaño táctil ≥44px y visibilidad).
  - El swipe horizontal existente se conserva y convive con el scroll vertical.
  - La topbar se compacta (logo reducido, contador y toggle de idioma siempre accesibles).
- El revelado progresivo funciona igual en móvil (tap en "siguiente" o swipe revela fragmentos).
- Verificación en tres viewports de referencia: 375px (móvil), 768px (tablet), 1280px+ (escritorio).

### 4. Mini-ejemplos en la teoría

- Auditoría slide a slide de las 3 sesiones: identificar conceptos teóricos sin ejemplo concreto.
- Cada uno gana un mini-ejemplo dentro de su slide existente (sin slides nuevas): un prompt real, un caso de uso o un antes/después breve.
- Anclados al público: profesores e investigadores de CUNEF (finanzas, economía, derecho, docencia, investigación académica). Nada de ejemplos genéricos de developer.
- Bilingües EN/ES como el resto del contenido.
- Cada mini-ejemplo se revela como fragmento final de su slide (encaja con el diseño del punto 1).
- Formato visual consistente: un estilo de caja "ejemplo" reutilizable definido en `styles.css`, coherente con la estética actual del deck.

### 5. Chuleta de presentador imprimible

- Tres ficheros nuevos: `notas.html`, `notas2.html`, `notas3.html`. No se enlazan desde `index.html` ni desde los decks (son material del profesor; quien tenga la URL las ve, no hay contenido sensible).
- Formato A4 apaisado optimizado para imprimir (CSS print) y legible en tablet.
- Por cada slide del deck correspondiente, una ficha con:
  - **Miniatura real del slide:** iframe del deck con hash `#n`, escalado con `transform: scale()` y `pointer-events: none`. Si la impresión de iframes da problemas en el navegador del profesor, fallback documentado: imprimir desde el navegador con los iframes cargados o usar la versión en tablet.
  - **Guion en inglés:** lo que se dice en voz alta, 3-6 frases por slide, lenguaje hablado natural.
  - **Acotaciones en español:** qué enfatizar, ritmo, cuándo pausar, avisos ("aquí cambia a la demo", "pregunta a la sala").
  - **Frase de transición en inglés** hacia el siguiente slide.
  - **Pronunciación** de términos delicados (notación simple tipo "agentic /ei-YEN-tik/"), solo donde haga falta.
  - **1-2 preguntas probables del público** con respuesta modelo en inglés, en los slides que lo merezcan.
- El contenido del guion se redacta a partir del contenido real de cada slide y las acotaciones de contexto que ya existan en los decks.

### 6. Extras de presentación

- **Tecla B (blackout):** overlay negro a pantalla completa con fundido (~300 ms). B o clic lo quita. Estado no persistente. Igual que PowerPoint/Keynote.
- **Vista rejilla (G o Esc):** overlay con miniaturas de todas las slides (clones escalados del DOM, no iframes) con número y título (`data-title` ya existe). Clic en una miniatura salta a ese slide (mostrado completo) y cierra la rejilla. Esc también cierra. Se actualiza la ayuda (`?`/H) con los atajos nuevos (B, G).
- **QR en portada:** SVG estático embebido en la portada de cada sesión, apuntando a la URL de producción de esa página. La URL exacta de Vercel se confirmará con el usuario al implementar. Tamaño discreto, en una esquina de la portada, con etiqueta breve bilingüe ("Follow along on your phone" / "Síguelo en tu móvil").

## Plan de trabajo y commits

Un commit por funcionalidad, en este orden (las dependencias mandan):

1. Revelado progresivo en `script.js` + CSS de fragmentos.
2. Tecla B + vista rejilla + actualización de la ayuda.
3. Responsive (`styles.css` + desactivación de `fitSlide` en móvil).
4. QR en portada (×3 sesiones).
5. Limpieza editorial (puede trocearse por página).
6. Mini-ejemplos (un commit por sesión).
7. Chuletas `notas*.html` (un commit por sesión).

## Verificación

- **E2E con Playwright** (skill `test-html-interactivo` disponible): navegación con fragmentos (avance revela, retroceso oculta, cambio de slide), tecla B, rejilla (abre, salta, cierra), deep-link por hash muestra slide completo.
- **Visual:** revisión en viewports 375/768/1280 de slides representativas (cargadas, con grid, con código).
- **Impresión:** PDF de un deck completo muestra todos los fragmentos; chuleta imprime una ficha por slide legible.
- **i18n:** el toggle EN/ES sigue funcionando tras los cambios (el revelado no rompe los nodos `.lx`).
- **Editorial:** `grep` final de em dashes en los 8 HTML debe dar 0 fuera de bloques de código justificados.

## Riesgos

- **Detección automática de fragmentos:** alguna slide puede fragmentar con un orden subóptimo. Mitigación: las reglas excluyen cabeceras y slides simples; si tras probarlo algún slide concreto queda mal, se ajustan las reglas (no se introduce marcado manual en este alcance).
- **Iframes en impresión de chuletas:** los navegadores imprimen iframes de forma desigual. Mitigación: fallback documentado (uso en tablet) y miniaturas como mejora, no como requisito de la ficha (el guion es lo esencial).
- **Volumen editorial:** limpieza + ejemplos + guiones sobre ~100 slides bilingües es trabajo de contenido extenso. Mitigación: commits troceados por página/sesión para poder revisar incrementalmente.
