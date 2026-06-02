# Diseño — Sitio bilingüe (inglés por defecto + español)

Fecha: 2026-06-02
Estado: aprobado el enfoque general; pendiente revisión del spec

## Objetivo

Hacer que **todo** el contenido del sitio de formación CUNEF × Claude esté
disponible en **inglés y español**, con **inglés por defecto** y un **selector
que cambia el idioma en la misma página** (sin recargar ni perder la posición
en la slide actual).

Alcance: los 7 archivos HTML.

| Archivo         | Tipo                      | Barra superior | CSS / JS                      |
| --------------- | ------------------------- | -------------- | ----------------------------- |
| `index.html`    | Portal                    | `.bar`         | `<style>` inline              |
| `sesion.html`   | Deck slides (básico)      | `.topbar`      | `styles.css` + `script.js`    |
| `sesion2.html`  | Deck slides (intermedio)  | `.topbar`      | `styles.css` + `script.js`    |
| `sesion3.html`  | Deck slides (avanzado)    | `.topbar`      | `styles.css` + `script.js`    |
| `repaso.html`   | Cuestionario (básico)     | `.bar`         | `<style>` + `<script>` inline |
| `repaso2.html`  | Cuestionario (intermedio) | `.bar`         | `<style>` + `<script>` inline |
| `practica.html` | Práctica guiada (básico)  | `.bar`         | `<style>` inline              |

## Decisiones tomadas

1. **Mecanismo**: doble contenido inline + CSS (no diccionario JS).
2. **Selector**: toggle segmentado `[ EN | ES ]` en la barra superior de cada página.
3. **Idioma por defecto**: inglés (`en`).
4. **Persistencia**: `localStorage`, clave `cunef-lang`, compartida entre páginas.
5. **Inglés**: profesional/neutro. Se mantienen sin traducir los términos propios
   de Claude y técnicos de uso común (`prompt`, nombres de funciones, "Claude",
   "Projects", etc.).

## Arquitectura

### Convención de markup

Cada texto traducible se duplica, marcado con el atributo nativo `lang` y la
clase `lx`:

```html
<!-- Bloque completo (título, párrafo, <li>, <td>…) -->
<h1 class="lx" lang="en">Personalize and think with Claude</h1>
<h1 class="lx" lang="es">Personalizar y pensar con Claude</h1>

<!-- Inline dentro de una frase, conservando markup interno (em, code, br) -->
<span class="lx" lang="en">Write a prompt <em>like this</em></span>
<span class="lx" lang="es">Escribe un prompt <em>así</em></span>
```

Regla:

- Texto a nivel de bloque → se duplica el elemento de bloque entero.
- Texto inline mezclado con markup → se envuelve en `<span class="lx" lang="…">`.
- Atributos con texto visible (`title`, `alt`, `data-title`, `placeholder`,
  `<meta name="description">`, `<title>`): ver "Casos especiales".

### CSS (regla compartida)

```css
html[data-lang="en"] .lx[lang="es"] {
  display: none;
}
html[data-lang="es"] .lx[lang="en"] {
  display: none;
}
```

Se añade a:

- `styles.css` (cubre los tres `sesion*.html`).
- El `<style>` inline de `index.html`, `repaso.html`, `repaso2.html`, `practica.html`.

Como el idioma inactivo se oculta con `display:none`, **no** afecta a:

- el "fit" de slides de `script.js` (mide `scrollHeight`, que ignora `display:none`),
- la impresión/exportación a PDF (solo se imprime el idioma visible).

### JS compartido — `i18n.js` (nuevo)

Script pequeño incluido en los 7 archivos. Responsabilidades:

1. Al cargar: leer `localStorage["cunef-lang"]`; si no existe, usar `"en"`.
2. Aplicar el idioma: `document.documentElement.dataset.lang = lang` y
   `document.documentElement.lang = lang`.
3. Cablear el toggle `#langToggle` (botones `[data-lang="en"]` / `[data-lang="es"]`):
   marcar el activo (`aria-pressed`), y al pulsar: guardar en `localStorage`,
   reaplicar el idioma, actualizar atributos traducibles, y **emitir** un
   `CustomEvent("langchange", { detail: { lang } })` en `document`.
4. Aplicar traducción de atributos (`title`, `alt`, `data-title`, etc.) leyendo
   `data-en-*` / `data-es-*` del propio elemento (ver Casos especiales).

`i18n.js` debe ejecutarse **antes** de la lógica específica de cada página para
que el idioma esté fijado antes del primer render/fit. Se incluye con `defer` y
se aplica el `data-lang` lo antes posible (un mini-script inline en `<head>`
puede fijar `data-lang` para evitar flash; ver más abajo).

### Anti-flash (FOUC de idioma)

Para evitar un parpadeo ES→EN en la primera pintura, un snippet mínimo inline en
`<head>` de cada archivo fija el atributo antes de pintar el body:

```html
<script>
  document.documentElement.dataset.lang =
    localStorage.getItem("cunef-lang") || "en";
</script>
```

El `i18n.js` completo (toggle, atributos, evento) se carga con `defer`.

### Integración con `script.js` (solo decks)

`script.js` añade un listener:

```js
document.addEventListener("langchange", () => fitSlide(slides[current]));
```

Así, al cambiar de idioma, se recalcula el escalado de la slide visible (su
altura cambia con el texto del nuevo idioma).

### Cuestionarios (`repaso*.html`)

Se duplica únicamente el **texto visible**: enunciados, opciones de respuesta y
mensajes de feedback. La lógica de corrección (inline `<script>`) usa índices y
`data-*`, no el texto literal, por lo que el scoring **no cambia**. Si algún
feedback se construye por concatenación de strings en JS, esos strings se
moverán a pares `data-en` / `data-es` o se duplicarán los nodos de feedback.

## Casos especiales

- `<title>` y `<meta name="description">`: se traducen vía `i18n.js`, que les
  asigna el texto según el idioma (atributos `data-en` / `data-es` en una etiqueta
  marcadora, o un pequeño mapa por página).
- `alt`, `title`, `data-title`, `placeholder`: si el texto es visible/relevante,
  se traduce con atributos `data-en-<attr>` / `data-es-<attr>` que `i18n.js`
  copia al atributo real al cambiar de idioma. Los `alt="CUNEF"` de logos y
  similares neutrales no necesitan traducción.
- `lang` del `<html>`: lo gestiona `i18n.js` / el snippet anti-flash.

## Plan de trabajo (alto nivel)

1. **Mecanismo (una vez)**: crear `i18n.js`; añadir la regla CSS `.lx` a
   `styles.css` y a los `<style>` inline; añadir el snippet anti-flash y el
   `<script src="./i18n.js" defer>` a los 7 archivos; añadir el toggle
   `#langToggle` a cada barra superior con su CSS; añadir el listener
   `langchange` a `script.js`.
2. **Traducción por archivo** (el grueso): para cada uno de los 7 archivos,
   traducir todo el contenido ES→EN y duplicarlo con el patrón `lx`/`lang`.
   Orden sugerido: `index.html` → `sesion.html` → `sesion2.html` →
   `sesion3.html` → `repaso.html` → `repaso2.html` → `practica.html`.
3. **Verificación**: por archivo, comprobar que (a) EN se ve por defecto, (b) el
   toggle cambia sin recargar, (c) la elección persiste al navegar, (d) el fit de
   slides y la impresión PDF funcionan en ambos idiomas, (e) los cuestionarios
   puntúan igual.

## Fuera de alcance (YAGNI)

- No se añade detección automática de idioma del navegador (siempre EN por
  defecto, decisión explícita).
- No se añaden más idiomas que EN/ES.
- No se traduce el contenido de los `.docx` (excluidos del deploy).
- No se reestructura el contenido ni el diseño existente.

## Criterios de éxito

- En primera visita, todo el sitio aparece en inglés.
- El toggle `[ EN | ES ]` cambia el idioma al instante en cualquier página, sin
  recargar y sin perder la slide/posición actual.
- La elección de idioma se mantiene al navegar entre páginas.
- Exportar a PDF produce el documento en el idioma activo.
- Los cuestionarios funcionan y puntúan igual en ambos idiomas.
- No queda texto en español visible cuando el idioma es inglés (ni al revés).
