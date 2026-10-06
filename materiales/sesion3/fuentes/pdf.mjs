// Convierte cada fuentes/*.html en ../<mismo nombre>.pdf (A4) con el Chromium de Playwright.
// Uso: node materiales/sesion3/fuentes/pdf.mjs
import { chromium } from "playwright";
import { readdirSync } from "node:fs";
import { dirname, join, basename } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const salida = dirname(aqui);
const fuentes = readdirSync(aqui).filter((f) => f.endsWith(".html"));

const browser = await chromium.launch();
const page = await browser.newPage();
for (const f of fuentes) {
  await page.goto(pathToFileURL(join(aqui, f)).href);
  await page.evaluate(() => document.fonts.ready);
  const pdf = join(salida, basename(f, ".html") + ".pdf");
  await page.pdf({ path: pdf, format: "A4", printBackground: true, preferCSSPageSize: true });
  console.log(f, "->", basename(pdf));
}
await browser.close();
