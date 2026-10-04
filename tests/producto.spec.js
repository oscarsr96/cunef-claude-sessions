const { test, expect } = require("@playwright/test");

// Cadenas que fueron ciertas y ya no lo son; ver docs/verificacion-producto-2026-10-04.md.
// Si alguna reaparece en el HTML (EN o ES), un dato de producto ha caducado otra vez.
const CADUCADAS = [
  "settings &gt; Skills",
  "organización &gt; Habilidades",
  "Organization settings, Skills",
  "Settings, Capabilities, Skills",
  "under Capabilities",
  "both code execution",
  "No EU servers",
  "Sin servidores UE",
  "templates/",
  "referencias/",
  "plantillas/",
  "Four exercises",
  "costs nothing in context",
  "no gasta contexto",
  "stay in Chat",
  "sigue en Chat",
  "isolated VM",
  "VM aislada",
  "per-device",
  "por dispositivo",
];

const FICHEROS = [
  "sesion3.html",
  "notas3.html",
  "practica3.html",
  "repaso3.html",
  "guia.html",
  "index.html",
];

test.describe("producto: cadenas caducadas", () => {
  for (const fichero of FICHEROS) {
    test(`${fichero} no contiene ninguna cadena de producto caducada`, async ({
      request,
    }) => {
      const res = await request.get(`/${fichero}`);
      expect(res.ok()).toBeTruthy();
      const html = await res.text();
      const halladas = CADUCADAS.filter((s) => html.includes(s));
      expect(halladas).toEqual([]);
    });
  }
});
