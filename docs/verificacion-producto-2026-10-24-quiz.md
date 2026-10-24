# Verificación de producto · Leer apuntes con Claude Code en VS Code (2026-10-24)

Para las demos «construye tu quiz» de la sesión 4. Leído el 24-10-2026 en code.claude.com por un subagente `claude-code-guide`; complementa a `verificacion-producto-2026-10-21-vscode.md`. Lo INFERIDO o NO CONCLUYENTE no entra en el HTML.

**Avisos que cambian el diseño del taller**
- Un PDF de más de 10 páginas se lee por rangos y eso exige poppler (`pdftoppm`) en el PATH; en Windows no viene instalado. Sin él: "a page-range read fails with `pdftoppm is not installed`". Consecuencia: pedir a cada profe un PDF de **10 páginas como máximo** (un apartado de un tema), que se lee entero sin instalar nada.
- Word y PowerPoint no constan como formatos nativos de Read (INFERIDO): Claude recurriría a un script, y en Manual eso es un aviso de permiso. Pedir PDF o texto.
- Local (portátil de Javier, 24-10): poppler 25.07.0 instalado con winget (`oschwartz10612.Poppler`), `pdftoppm` en el PATH. La demo con el PDF entero funcionaría aquí y no en el portátil de un asistente.

| # | Afirmación | Estado | Cita literal | Fuente |
|---|---|---|---|---|
| 1 | Los PDF cortos se leen enteros | VERIFICADO | "Claude reads short `.pdf` files whole." | code.claude.com/docs/en/tools-reference |
| 2 | Más de 10 páginas: por rangos, 20 como máximo por petición | VERIFICADO | "For PDFs longer than 10 pages, it reads in ranges with a `pages` parameter, such as "1-5", up to 20 pages at a time." | code.claude.com/docs/en/tools-reference |
| 3 | Leer por rangos exige poppler; en Windows hay que instalarlo | VERIFICADO | "Without it, a page-range read fails with `pdftoppm is not installed`." / "On Windows and other platforms, install a poppler build that puts `pdftoppm` on your `PATH`." | code.claude.com/docs/en/tools-reference |
| 4 | En VS Code se pueden pedir páginas concretas; requiere poppler-utils | VERIFICADO | "Reading specific pages requires poppler-utils on the machine where Claude Code runs." | code.claude.com/docs/en/vs-code |
| 5 | Tamaño máximo de un PDF en MB o páginas | NO CONCLUYENTE | "Images, PDFs, and notebooks keep their limits." (sin cifra) | code.claude.com/docs/en/tools-reference |
| 6 | Si ve páginas escaneadas como imagen | NO CONCLUYENTE | Solo confirma visión para PNG, JPEG, GIF y WebP | code.claude.com/docs/en/tools-reference |
| 7 | .docx y .pptx no son nativos; Read rechaza binarios y propone skill o script | INFERIDO | "Read refuses a file whose extension it treats as binary, such as `.xlsx`, `.parquet`, `.heic`, or `.zip`." | code.claude.com/docs/en/tools-reference |
| 8 | En Manual, leer no pide permiso | VERIFICADO | `default` · "Reads only" | code.claude.com/docs/en/permission-modes |
| 9 | Adjuntar: arrastrar con Shift; imágenes pegando del portapapeles | VERIFICADO | "To attach files, hold `Shift` while dragging them into the prompt box." / "To attach an image, paste it from your clipboard into the prompt box." | code.claude.com/docs/en/vs-code |
| 10 | Texto: 25.000 tokens por llamada; más de 256 KB se lee por trozos; un @-mention de más de 256 KB no se incluye | VERIFICADO | "By default one call returns at most 25,000 tokens... and refuses a whole file over 256 KB" / "A text file larger than 256KB isn't included." | code.claude.com/docs/en/tools-reference ; /common-workflows |

**Apuntes de la demo (BD Relacionales, Tema 1)**: `2026-2027-IACD-BASES DE DATOS RELACIONALES/temario/TEMA 1/`, PDF ES de 107 páginas (6,5 MB, todas con texto extraíble) y su versión EN. Para respetar el límite de 10 páginas hay que extraer un apartado.
