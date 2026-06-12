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

document.addEventListener("keydown", (e) => {
  // Ignorar si el foco está en un input
  if (e.target.matches("input, textarea")) return;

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
document.addEventListener(
  "touchstart",
  (e) => {
    touchStartX = e.touches[0].clientX;
  },
  { passive: true },
);

document.addEventListener(
  "touchend",
  (e) => {
    if (gridIsOpen()) return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 60) {
      if (dx < 0) next();
      else prev();
    }
  },
  { passive: true },
);

// Estado inicial desde hash
const initial = parseInt(location.hash.replace("#", ""), 10);
if (!Number.isNaN(initial) && initial >= 1 && initial <= total) {
  showSlide(initial - 1);
} else {
  showSlide(0);
}
