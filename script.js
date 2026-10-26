// =========================================================
// Sesión 1 — Navegación de slides
// =========================================================

const slides = Array.from(document.querySelectorAll(".slide"));
const total = slides.length;
const slideNumEl = document.getElementById("slideNum");
const slideTotalEl = document.getElementById("slideTotal");
const progressFill = document.getElementById("progressFill");
const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const helpEl = document.getElementById("help");
const helpCloseBtn = document.getElementById("helpClose");
const pdfBtn = document.getElementById("pdfBtn");

let current = 0;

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

// ---- Fragmentos (revelado progresivo) ----
const HEADER_SEL = ".kicker, h2, .h2, .lead, .diag-h";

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

// Grupos de hijos que son contenido (no encabezados fijos).
function contentChildGroups(el) {
  return groupChildren(el).filter(function (g) {
    return !g[0].matches(HEADER_SEL);
  });
}

function isBlockContainer(el) {
  return (
    el.tagName === "DIV" || el.tagName === "SECTION" || el.tagName === "ARTICLE"
  );
}

// Un contenedor de maquetación es un div/section cuyos hijos de contenido son
// TODOS bloques (una rejilla o fila de tarjetas/columnas), no un bloque de
// contenido en sí (que mezcla etiquetas, listas y texto). Se recorre para
// fragmentar cada hijo por separado.
function isLayoutContainer(el) {
  if (!isBlockContainer(el)) return false;
  const groups = contentChildGroups(el);
  if (groups.length < 2) return false;
  return groups.every(function (g) {
    return isBlockContainer(g[0]);
  });
}

function expandInto(group, out, depth) {
  const el = group[0];
  const bareWrapper = el.tagName === "DIV" && el.classList.length === 0;
  if ((bareWrapper || isLayoutContainer(el)) && depth < 3) {
    contentChildGroups(el).forEach(function (sub) {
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

// Un fragmento debe revelar algo visible. Los separadores decorativos vacíos
// (p. ej. .compare-divider) no deben ocupar un paso de revelado.
function hasContent(group) {
  return group.some(function (el) {
    return (
      (el.textContent || "").trim() !== "" ||
      el.querySelector("img, svg, canvas, iframe")
    );
  });
}

function computeFragments(slide) {
  if (slide.matches(".slide-cover, .slide-divider")) return [];
  const inner = slide.querySelector(".slide-inner");
  if (!inner) return [];
  const out = [];
  contentChildGroups(inner).forEach(function (g) {
    expandInto(g, out, 0);
  });
  const real = out.filter(hasContent);
  if (real.length >= 2) return real;
  // Un solo bloque de contenido (p. ej. una caja con una lista dentro): baja
  // un nivel para revelar sus elementos uno a uno en vez de no animar nada.
  if (real.length === 1) {
    const deep = [];
    contentChildGroups(real[0][0]).forEach(function (g) {
      expandInto(g, deep, 1);
    });
    const realDeep = deep.filter(hasContent);
    if (realDeep.length >= 2) return realDeep;
  }
  return [];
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

slideTotalEl.textContent = String(total);

// Escala el contenido del slide para que quepa en la pantalla sin scroll
function fitSlide(slide) {
  if (!slide) return;
  const box = slide.querySelector(".slide-inner, .divider-inner, .cover-grid");
  if (!box) return;
  box.style.transform = "none";
  if (mobileMql.matches) return; // móvil: sin escalado, scroll natural
  const cs = getComputedStyle(slide);
  const avail =
    slide.clientHeight -
    parseFloat(cs.paddingTop) -
    parseFloat(cs.paddingBottom);
  const need = box.scrollHeight;
  if (need > avail && avail > 0) {
    box.style.transform = "scale(" + (avail / need).toFixed(4) + ")";
  }
}

function showSlide(idx, fragMode) {
  current = Math.max(0, Math.min(total - 1, idx));
  slides.forEach((s, i) => {
    s.classList.toggle("active", i === current);
    // Un vídeo no sigue sonando al cambiar de slide
    if (i !== current) s.querySelectorAll("video").forEach((v) => v.pause());
  });
  slideNumEl.textContent = String(current + 1);
  const pct = ((current + 1) / total) * 100;
  progressFill.style.width = pct + "%";
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === total - 1;

  // Actualiza el hash sin saltar
  history.replaceState(null, "", "#" + (current + 1));

  revealed = fragMode === "start" ? 0 : slideFrags[current].length;
  applyFrags();

  fitSlide(slides[current]);
}

// Al cambiar de idioma, el vídeo que se oculta no sigue sonando
document.addEventListener("langchange", () => {
  document.querySelectorAll("video").forEach((v) => v.pause());
});

// Reajustar al cambiar el tamaño de la ventana
let resizeRaf;
window.addEventListener("resize", () => {
  cancelAnimationFrame(resizeRaf);
  resizeRaf = requestAnimationFrame(() => fitSlide(slides[current]));
});

// Reajustar cuando terminen de cargar las fuentes (cambia la altura del texto)
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(() => fitSlide(slides[current]));
}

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

nextBtn.addEventListener("click", next);
prevBtn.addEventListener("click", prev);

// Tras un clic de ratón el botón se queda con el foco y Espacio activaría ese
// botón en vez de avanzar (guard del keydown). Se suelta el foco solo en clics
// de puntero (detail > 0); la activación por teclado (detail 0) lo conserva.
function blurAfterPointerClick(e) {
  if (e.detail > 0) e.currentTarget.blur();
}
document
  .querySelectorAll("#langToggle button, #prevBtn, #nextBtn, #pdfBtn, .copy-btn, .dl-btn")
  .forEach(function (btn) {
    btn.addEventListener("click", blurAfterPointerClick);
  });

// ---------- Copiar el prompt de una caja de ejemplo ----------
// El prompt vive duplicado en dos <p class="mini-ex-text lx"> (en/es): se copia
// el del idioma activo. navigator.clipboard puede no existir (contexto no
// seguro) o denegarse: por eso queda detras el camino del textarea.
function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    // Si el navegador deniega el permiso, queda el camino del textarea.
    return navigator.clipboard.writeText(text).catch(function () {
      return legacyCopy(text);
    });
  }
  return legacyCopy(text);
}

function legacyCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.top = "-1000px";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (e) {
    ok = false; // algun navegador lanza en vez de devolver false
  } finally {
    document.body.removeChild(ta);
  }
  return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
}

document.querySelectorAll(".copy-btn").forEach(function (btn) {
  let resetTimer = null;
  btn.addEventListener("click", function () {
    const box = btn.closest(".mini-ex");
    const lang = document.documentElement.getAttribute("data-lang") || "en";
    const source = box && box.querySelector('.mini-ex-text[lang="' + lang + '"]');
    if (!source) return;
    // El HTML parte el prompt en varias lineas: se normaliza antes de copiar.
    const text = source.textContent.replace(/\s+/g, " ").trim();
    copyToClipboard(text).then(
      function () {
        btn.classList.add("is-copied");
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.classList.remove("is-copied");
        }, 1800);
      },
      function () {
        // Sin portapapeles no se miente al ponente: se limpia el "Copiado" que
        // pudiera quedar de un clic anterior y se selecciona el prompt para que
        // pueda copiarlo a mano.
        clearTimeout(resetTimer);
        btn.classList.remove("is-copied");
        const sel = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(source);
        sel.removeAllRanges();
        sel.addRange(range);
      },
    );
  });
});

document.addEventListener("keydown", (e) => {
  // Ignorar si el evento no viene de un elemento o si el foco está en un input
  if (!(e.target instanceof Element)) return;
  if (e.target.matches("input, textarea")) return;
  // Espacio sobre un botón o enlace enfocado: que actúe su clic nativo
  if (e.key === " " && e.target.closest("button, a")) return;

  // Con la rejilla abierta es un diálogo modal: solo Escape/G (cerrar) y
  // Tab (trampa de foco). Bloqueamos la navegación de la presentación de fondo.
  if (
    gridIsOpen() &&
    e.key !== "Escape" &&
    e.key !== "g" &&
    e.key !== "G" &&
    e.key !== "Tab"
  ) {
    return;
  }

  if (
    e.key === "ArrowRight" ||
    e.key === "ArrowDown" ||
    e.key === " " ||
    e.key === "PageDown"
  ) {
    e.preventDefault();
    next();
  } else if (
    e.key === "ArrowLeft" ||
    e.key === "ArrowUp" ||
    e.key === "PageUp"
  ) {
    e.preventDefault();
    prev();
  } else if (e.key === "Home") {
    e.preventDefault();
    showSlide(0);
  } else if (e.key === "End") {
    e.preventDefault();
    showSlide(total - 1);
  } else if (e.key === "?" || e.key === "h" || e.key === "H") {
    e.preventDefault();
    helpEl.hidden = !helpEl.hidden;
  } else if (e.key === "p" || e.key === "P") {
    e.preventDefault();
    window.print();
  } else if (e.key === "b" || e.key === "B") {
    e.preventDefault();
    toggleBlackout();
  } else if (e.key === "g" || e.key === "G") {
    e.preventDefault();
    if (gridIsOpen()) closeGrid();
    else openGrid();
  } else if (e.key === "Escape") {
    if (gridIsOpen()) closeGrid();
    else if (blackout.classList.contains("is-on")) blackout.classList.remove("is-on");
    else helpEl.hidden = true;
  }
});

if (pdfBtn) {
  pdfBtn.addEventListener("click", () => window.print());
}

// Recalcula la escala de cada slide para que quepa en su hoja A4.
// Usa matchMedia('print') porque beforeprint se dispara ANTES de
// que el CSS de impresión se aplique, así que sus medidas vendrían
// del layout de pantalla (mucho más ancho).
function fitForPrint(slide) {
  const box = slide.querySelector(".slide-inner, .divider-inner, .cover-grid");
  if (!box) return;
  box.style.transform = "none";
  void slide.offsetHeight;
  const cs = getComputedStyle(slide);
  const avail =
    slide.clientHeight -
    parseFloat(cs.paddingTop) -
    parseFloat(cs.paddingBottom);
  const need = box.scrollHeight;
  if (need > avail && avail > 0) {
    box.style.transform = "scale(" + (avail / need).toFixed(4) + ")";
  }
}

function restoreFromPrint() {
  slides.forEach((s, i) => {
    if (i === current) return;
    const box = s.querySelector(".slide-inner, .divider-inner, .cover-grid");
    if (box) box.style.transform = "";
  });
  fitSlide(slides[current]);
}

const mobileMql = window.matchMedia("(max-width: 720px)");
const printMql = window.matchMedia("print");
function onPrintChange(e) {
  if (e.matches) {
    slides.forEach(fitForPrint);
  } else {
    restoreFromPrint();
  }
}
if (typeof printMql.addEventListener === "function") {
  printMql.addEventListener("change", onPrintChange);
} else if (typeof printMql.addListener === "function") {
  printMql.addListener(onPrintChange); // Safari < 14
}

function onMobileChange() {
  fitSlide(slides[current]);
}
if (typeof mobileMql.addEventListener === "function") {
  mobileMql.addEventListener("change", onMobileChange);
} else if (typeof mobileMql.addListener === "function") {
  mobileMql.addListener(onMobileChange); // Safari < 14
}

// Fallback adicional: algunos navegadores (Safari) no disparan el
// change de matchMedia para print, pero sí beforeprint/afterprint.
// Usamos requestAnimationFrame para esperar a que el CSS de print esté aplicado.
window.addEventListener("beforeprint", () => {
  // Doble rAF: tras el primer frame el browser ya ha aplicado print media
  requestAnimationFrame(() =>
    requestAnimationFrame(() => slides.forEach(fitForPrint)),
  );
});
window.addEventListener("afterprint", () => {
  requestAnimationFrame(() => restoreFromPrint());
});

helpCloseBtn.addEventListener("click", () => {
  helpEl.hidden = true;
});

// ---- Vista rejilla (G) ----
let gridEl = null;

function buildGrid() {
  gridEl = document.createElement("div");
  gridEl.className = "grid-view";
  gridEl.hidden = true;
  gridEl.setAttribute("role", "dialog");
  gridEl.setAttribute("aria-modal", "true");
  gridEl.setAttribute("data-en-aria-label", "Slide overview");
  gridEl.setAttribute("data-es-aria-label", "Vista general de diapositivas");
  gridEl.setAttribute(
    "aria-label",
    document.documentElement.getAttribute("data-lang") === "es"
      ? "Vista general de diapositivas"
      : "Slide overview",
  );
  const inner = document.createElement("div");
  inner.className = "grid-view-inner";
  slides.forEach(function (s, i) {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "grid-item";
    const thumb = document.createElement("div");
    thumb.className = "grid-thumb";
    const clone = s.cloneNode(true);
    clone.classList.remove("active");
    clone.classList.add("grid-thumb-slide");
    clone.setAttribute("aria-hidden", "true");
    clone.removeAttribute("id");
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
  // Cerrar al clicar el fondo (fuera de las miniaturas), como el panel de ayuda
  gridEl.addEventListener("click", function (e) {
    if (e.target === gridEl) closeGrid();
  });
  // Trampa de foco: Tab cicla entre las miniaturas sin salir del diálogo
  gridEl.addEventListener("keydown", function (e) {
    if (e.key !== "Tab") return;
    const items = gridEl.querySelectorAll(".grid-item");
    if (!items.length) return;
    const firstItem = items[0];
    const lastItem = items[items.length - 1];
    if (e.shiftKey && document.activeElement === firstItem) {
      e.preventDefault();
      lastItem.focus();
    } else if (!e.shiftKey && document.activeElement === lastItem) {
      e.preventDefault();
      firstItem.focus();
    }
  });
  document.body.appendChild(gridEl);
}

function fitThumbs() {
  if (!gridEl) return;
  gridEl.querySelectorAll(".grid-thumb").forEach(function (t) {
    t.style.setProperty("--thumb-scale", (t.clientWidth / 1280).toFixed(4));
  });
}

let gridReturnFocus = null;

function openGrid() {
  if (!gridEl) buildGrid();
  gridReturnFocus = document.activeElement;
  gridEl.hidden = false;
  fitThumbs();
  const first = gridEl.querySelector(".grid-item");
  if (first) first.focus();
}

function closeGrid() {
  if (gridEl) gridEl.hidden = true;
  if (gridReturnFocus && typeof gridReturnFocus.focus === "function") {
    gridReturnFocus.focus();
  }
  gridReturnFocus = null;
}

function gridIsOpen() {
  return gridEl && !gridEl.hidden;
}

window.addEventListener("resize", fitThumbs);

// Reajustar la slide visible al cambiar de idioma (el texto cambia de altura)
document.addEventListener("langchange", () => fitSlide(slides[current]));

helpEl.addEventListener("click", (e) => {
  if (e.target === helpEl) helpEl.hidden = true;
});

// Swipe en móvil
let touchStartX = 0;
let touchStartY = 0;
document.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  },
  { passive: true },
);

document.addEventListener(
  "touchend",
  (e) => {
    if (gridIsOpen()) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    const dy = e.changedTouches[0].clientY - touchStartY;
    // Gesto corto o más vertical que horizontal: es scroll, no swipe
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (dx < 0) next();
    else prev();
  },
  { passive: true },
);

// Estado inicial desde hash: por id de slide (#privacidad) o por número (#5)
const byId = slides.findIndex((s) => s.id && "#" + s.id === location.hash);
const initial = parseInt(location.hash.replace("#", ""), 10);
if (byId >= 0) {
  showSlide(byId);
} else if (!Number.isNaN(initial) && initial >= 1 && initial <= total) {
  showSlide(initial - 1);
} else {
  showSlide(0);
}
