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
